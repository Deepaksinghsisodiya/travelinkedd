using FluentValidation;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Travelinkedd.API.Security;
using Travelinkedd.Application.Catalog;
using Travelinkedd.Application.Common.Models;
using Travelinkedd.Application.Common.Security;

namespace Travelinkedd.API.Controllers.V1;

[ApiController]
[Route("api/v1/expedition-categories")]
[Authorize]
public sealed class ExpeditionCategoriesController(ICatalogService service) : ControllerBase
{
    [HttpGet]
    public async Task<ActionResult<ApiResponse<IReadOnlyCollection<CategoryDto>>>> List(CancellationToken ct = default)
    {
        var items = await service.GetCategoriesAsync(ct);
        return Ok(ApiResponse<IReadOnlyCollection<CategoryDto>>.Ok(items));
    }

    [HttpPost]
    [RequirePermission(PermissionCodes.DestinationsManage)]
    public async Task<ActionResult<ApiResponse<CategoryDto>>> Create(
        [FromBody] UpsertCategoryRequest request,
        [FromServices] IValidator<UpsertCategoryRequest> validator,
        CancellationToken ct = default)
    {
        await validator.ValidateAndThrowAsync(request, ct);
        var created = await service.CreateCategoryAsync(request, ct);
        return Created($"/api/v1/expedition-categories/{created.Id}", ApiResponse<CategoryDto>.Ok(created, "Category created."));
    }

    [HttpPut("{id:guid}")]
    [RequirePermission(PermissionCodes.DestinationsManage)]
    public async Task<ActionResult<ApiResponse<CategoryDto>>> Update(
        Guid id,
        [FromBody] UpsertCategoryRequest request,
        [FromServices] IValidator<UpsertCategoryRequest> validator,
        CancellationToken ct = default)
    {
        await validator.ValidateAndThrowAsync(request, ct);
        var updated = await service.UpdateCategoryAsync(id, request, ct);
        return Ok(ApiResponse<CategoryDto>.Ok(updated, "Category updated."));
    }

    [HttpDelete("{id:guid}")]
    [RequirePermission(PermissionCodes.DestinationsManage)]
    public async Task<ActionResult<ApiResponse<object>>> Delete(Guid id, CancellationToken ct = default)
    {
        await service.DeleteCategoryAsync(id, ct);
        return Ok(ApiResponse<object>.Ok(new { deleted = true }, "Category deleted."));
    }
}
