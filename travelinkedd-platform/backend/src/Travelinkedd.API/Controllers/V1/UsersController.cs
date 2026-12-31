using FluentValidation;
using Microsoft.AspNetCore.Mvc;
using Travelinkedd.API.Security;
using Travelinkedd.Application.Common.Models;
using Travelinkedd.Application.Common.Security;
using Travelinkedd.Application.Users;

namespace Travelinkedd.API.Controllers.V1;

[ApiController]
[Route("api/v1/users")]
[RequirePermission(PermissionCodes.UsersManage)]
public sealed class UsersController(IUsersAndRolesService service) : ControllerBase
{
    [HttpGet]
    public async Task<ActionResult<ApiResponse<IReadOnlyCollection<UserDto>>>> List(
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 20,
        [FromQuery] string? search = null,
        CancellationToken ct = default)
    {
        var (items, meta) = await service.GetUsersAsync(page, pageSize, search, ct);
        return Ok(ApiResponse<IReadOnlyCollection<UserDto>>.Ok(items, meta: meta));
    }

    [HttpPost]
    public async Task<ActionResult<ApiResponse<UserDto>>> Create(
        [FromBody] CreateUserRequest request,
        [FromServices] IValidator<CreateUserRequest> validator,
        CancellationToken ct = default)
    {
        await validator.ValidateAndThrowAsync(request, ct);
        var created = await service.CreateUserAsync(request, ct);
        return Created($"/api/v1/users/{created.Id}", ApiResponse<UserDto>.Ok(created, "User created."));
    }

    [HttpPut("{id:guid}")]
    public async Task<ActionResult<ApiResponse<UserDto>>> Update(
        Guid id,
        [FromBody] UpdateUserRequest request,
        [FromServices] IValidator<UpdateUserRequest> validator,
        CancellationToken ct = default)
    {
        await validator.ValidateAndThrowAsync(request, ct);
        var updated = await service.UpdateUserAsync(id, request, ct);
        return Ok(ApiResponse<UserDto>.Ok(updated, "User updated."));
    }

    [HttpDelete("{id:guid}")]
    public async Task<ActionResult<ApiResponse<object>>> Delete(Guid id, CancellationToken ct = default)
    {
        await service.DeleteUserAsync(id, ct);
        return Ok(ApiResponse<object>.Ok(new { deleted = true }, "User deleted."));
    }
}
