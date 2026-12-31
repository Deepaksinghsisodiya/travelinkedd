using System.Text;
using FluentValidation;
using Microsoft.AspNetCore.Mvc;
using Travelinkedd.API.Security;
using Travelinkedd.Application.Bookings;
using Travelinkedd.Application.Common.Models;
using Travelinkedd.Application.Common.Security;

namespace Travelinkedd.API.Controllers.V1;

[ApiController]
[Route("api/v1/customers")]
[RequirePermission(PermissionCodes.CustomersView)]
public sealed class CustomersController(ICustomerAndCrmService service) : ControllerBase
{
    [HttpGet]
    public async Task<ActionResult<ApiResponse<IReadOnlyCollection<CustomerDto>>>> List(
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 20,
        [FromQuery] string? search = null,
        [FromQuery] string? source = null,
        CancellationToken ct = default)
    {
        var (items, meta) = await service.GetCustomersAsync(page, pageSize, search, source, ct);
        return Ok(ApiResponse<IReadOnlyCollection<CustomerDto>>.Ok(items, meta: meta));
    }

    [HttpGet("{id:guid}")]
    public async Task<ActionResult<ApiResponse<CustomerDto>>> GetById(Guid id, CancellationToken ct = default)
    {
        var item = await service.GetCustomerAsync(id, ct);
        return Ok(ApiResponse<CustomerDto>.Ok(item));
    }

    [HttpPost]
    [RequirePermission(PermissionCodes.BookingsCreate)]
    public async Task<ActionResult<ApiResponse<CustomerDto>>> Create(
        [FromBody] UpsertCustomerRequest request,
        [FromServices] IValidator<UpsertCustomerRequest> validator,
        CancellationToken ct = default)
    {
        await validator.ValidateAndThrowAsync(request, ct);
        var created = await service.CreateOrUpdateCustomerAsync(request, ct);
        return Created($"/api/v1/customers/{created.Id}", ApiResponse<CustomerDto>.Ok(created, "Customer created."));
    }

    [HttpPut("{id:guid}")]
    [RequirePermission(PermissionCodes.BookingsUpdate)]
    public async Task<ActionResult<ApiResponse<CustomerDto>>> Update(
        Guid id,
        [FromBody] UpsertCustomerRequest request,
        [FromServices] IValidator<UpsertCustomerRequest> validator,
        CancellationToken ct = default)
    {
        await validator.ValidateAndThrowAsync(request, ct);
        var updated = await service.UpdateCustomerAsync(id, request, ct);
        return Ok(ApiResponse<CustomerDto>.Ok(updated, "Customer updated."));
    }

    [HttpGet("export")]
    [RequirePermission(PermissionCodes.CustomersExport)]
    public async Task<IActionResult> ExportCsv([FromQuery] string? source = null, CancellationToken ct = default)
    {
        var csv = await service.ExportCustomersCsvAsync(source, ct);
        var fileName = string.IsNullOrWhiteSpace(source)
            ? "travelinkedd-customers.csv"
            : $"travelinkedd-{source.Trim().ToLowerInvariant()}.csv";
        return File(Encoding.UTF8.GetBytes(csv), "text/csv", fileName);
    }
}
