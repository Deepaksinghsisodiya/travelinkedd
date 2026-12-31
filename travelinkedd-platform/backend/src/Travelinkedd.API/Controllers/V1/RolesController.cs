using FluentValidation;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Travelinkedd.API.Security;
using Travelinkedd.Application.Common.Interfaces;
using Travelinkedd.Application.Common.Models;
using Travelinkedd.Application.Common.Security;
using Travelinkedd.Application.Users;
using Travelinkedd.Domain.Exceptions;

namespace Travelinkedd.API.Controllers.V1;

[ApiController]
[Route("api/v1/roles")]
[Authorize]
public sealed class RolesController(
    IUsersAndRolesService service,
    ICurrentUserService currentUser) : ControllerBase
{
    [HttpGet]
    public async Task<ActionResult<ApiResponse<IReadOnlyCollection<RoleDto>>>> ListRoles(CancellationToken ct = default)
    {
        if (!currentUser.Permissions.Contains(PermissionCodes.RolesManage) &&
            !currentUser.Permissions.Contains(PermissionCodes.UsersManage))
        {
            throw new ForbiddenException("Permission 'roles.manage' or 'users.manage' is required.");
        }

        var items = await service.GetRolesAsync(ct);
        return Ok(ApiResponse<IReadOnlyCollection<RoleDto>>.Ok(items));
    }

    [HttpGet("/api/v1/permissions")]
    [RequirePermission(PermissionCodes.RolesManage)]
    public async Task<ActionResult<ApiResponse<IReadOnlyCollection<PermissionDto>>>> ListPermissions(CancellationToken ct = default)
    {
        var items = await service.GetPermissionsAsync(ct);
        return Ok(ApiResponse<IReadOnlyCollection<PermissionDto>>.Ok(items));
    }

    [HttpPost]
    [RequirePermission(PermissionCodes.RolesManage)]
    public async Task<ActionResult<ApiResponse<RoleDto>>> CreateRole(
        [FromBody] UpsertRoleRequest request,
        [FromServices] IValidator<UpsertRoleRequest> validator,
        CancellationToken ct = default)
    {
        await validator.ValidateAndThrowAsync(request, ct);
        var created = await service.CreateRoleAsync(request, ct);
        return Created($"/api/v1/roles/{created.Id}", ApiResponse<RoleDto>.Ok(created, "Role created."));
    }

    [HttpPut("{id:guid}")]
    [RequirePermission(PermissionCodes.RolesManage)]
    public async Task<ActionResult<ApiResponse<RoleDto>>> UpdateRole(
        Guid id,
        [FromBody] UpsertRoleRequest request,
        [FromServices] IValidator<UpsertRoleRequest> validator,
        CancellationToken ct = default)
    {
        await validator.ValidateAndThrowAsync(request, ct);
        var updated = await service.UpdateRoleAsync(id, request, ct);
        return Ok(ApiResponse<RoleDto>.Ok(updated, "Role updated."));
    }

    [HttpDelete("{id:guid}")]
    [RequirePermission(PermissionCodes.RolesManage)]
    public async Task<ActionResult<ApiResponse<object>>> DeleteRole(Guid id, CancellationToken ct = default)
    {
        await service.DeleteRoleAsync(id, ct);
        return Ok(ApiResponse<object>.Ok(new { deleted = true }, "Role deleted."));
    }
}
