namespace Travelinkedd.Application.Common.Models;

public sealed record PaginationMeta(int Page, int PageSize, int TotalCount, int TotalPages);

public sealed class ApiResponse<T>
{
    public bool Success { get; init; } = true;
    public T? Data { get; init; }
    public string? Message { get; init; }
    public PaginationMeta? Meta { get; init; }
    public string? CorrelationId { get; init; }

    public static ApiResponse<T> Ok(T data, string? message = null, PaginationMeta? meta = null, string? correlationId = null) =>
        new() { Success = true, Data = data, Message = message, Meta = meta, CorrelationId = correlationId };
}
