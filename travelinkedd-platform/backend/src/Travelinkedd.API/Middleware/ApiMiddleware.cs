using System.Net;
using FluentValidation;
using Microsoft.AspNetCore.Mvc;
using Travelinkedd.Domain.Exceptions;

namespace Travelinkedd.API.Middleware;

public sealed class CorrelationIdMiddleware(RequestDelegate next)
{
    private const string HeaderName = "X-Correlation-Id";

    public async Task InvokeAsync(HttpContext context)
    {
        var correlationId = context.Request.Headers[HeaderName].FirstOrDefault();
        if (string.IsNullOrWhiteSpace(correlationId))
        {
            correlationId = Guid.NewGuid().ToString("N");
        }

        context.Items["CorrelationId"] = correlationId;
        context.Response.Headers[HeaderName] = correlationId;
        await next(context);
    }
}

public sealed class SecurityHeadersMiddleware(RequestDelegate next)
{
    public async Task InvokeAsync(HttpContext context)
    {
        context.Response.Headers["X-Content-Type-Options"] = "nosniff";
        context.Response.Headers["X-Frame-Options"] = "DENY";
        context.Response.Headers["Referrer-Policy"] = "strict-origin-when-cross-origin";
        await next(context);
    }
}

public sealed class GlobalExceptionMiddleware(
    RequestDelegate next,
    ILogger<GlobalExceptionMiddleware> logger,
    IHostEnvironment environment)
{
    public async Task InvokeAsync(HttpContext context)
    {
        try
        {
            await next(context);
        }
        catch (Exception ex)
        {
            await HandleExceptionAsync(context, ex);
        }
    }

    private async Task HandleExceptionAsync(HttpContext context, Exception exception)
    {
        var correlationId = context.Items["CorrelationId"]?.ToString();
        var (status, title, errors) = exception switch
        {
            ValidationException vex => (
                (int)HttpStatusCode.BadRequest,
                "Validation Failed",
                vex.Errors
                    .GroupBy(e => e.PropertyName)
                    .ToDictionary(g => g.Key, g => g.Select(e => e.ErrorMessage).ToArray())),
            NotFoundException => ((int)HttpStatusCode.NotFound, "Resource Not Found", null),
            ConflictException => ((int)HttpStatusCode.Conflict, "Conflict", null),
            ForbiddenException => ((int)HttpStatusCode.Forbidden, "Forbidden", null),
            UnauthorizedDomainException => ((int)HttpStatusCode.Unauthorized, "Unauthorized", null),
            DomainException => ((int)HttpStatusCode.BadRequest, "Business Rule Violation", null),
            _ => ((int)HttpStatusCode.InternalServerError, "An unexpected error occurred", null)
        };

        if (status >= 500)
        {
            logger.LogError(exception, "Unhandled exception (CorrelationId: {CorrelationId})", correlationId);
        }

        var detail = status >= 500
            ? (environment.IsDevelopment()
                ? $"{exception.GetType().Name}: {(exception.InnerException?.Message ?? exception.Message)}"
                : "Internal server error. Please contact support.")
            : exception.Message;

        var problem = new ProblemDetails
        {
            Status = status,
            Title = title,
            Detail = detail,
            Instance = context.Request.Path
        };
        problem.Extensions["correlationId"] = correlationId;
        if (errors is not null)
        {
            problem.Extensions["errors"] = errors;
        }

        context.Response.StatusCode = status;
        context.Response.ContentType = "application/problem+json";
        await context.Response.WriteAsJsonAsync(problem);
    }
}
