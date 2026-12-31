using FluentValidation;
using Microsoft.EntityFrameworkCore;
using Travelinkedd.Application.Common.Interfaces;
using Travelinkedd.Application.Common.Models;
using Travelinkedd.Application.Common.Security;
using Travelinkedd.Domain.Entities.Identity;
using Travelinkedd.Domain.Exceptions;

namespace Travelinkedd.Application.Users;

public sealed record UserDto(
    Guid Id,
    string FullName,
    string Email,
    string? Phone,
    bool IsActive,
    bool MustChangePassword,
    DateTime? LastLoginAtUtc,
    IReadOnlyCollection<string> Roles);

public sealed record CreateUserRequest(
    string FullName,
    string Email,
    string? Phone,
    string TemporaryPassword,
    IReadOnlyCollection<Guid> RoleIds);

public sealed record UpdateUserRequest(
    string FullName,
    string? Phone,
    bool IsActive,
    IReadOnlyCollection<Guid> RoleIds);

public sealed record RoleDto(
    Guid Id,
    string Name,
    string? Description,
    bool IsSystemRole,
    IReadOnlyCollection<string> PermissionCodes);

public sealed record PermissionDto(Guid Id, string Code, string Module, string? Description);

public sealed record UpsertRoleRequest(string Name, string? Description, IReadOnlyCollection<Guid> PermissionIds);

public sealed class CreateUserRequestValidator : AbstractValidator<CreateUserRequest>
{
    public CreateUserRequestValidator()
    {
        RuleFor(x => x.FullName).NotEmpty().MaximumLength(160);
        RuleFor(x => x.Email).NotEmpty().EmailAddress().MaximumLength(256);
        RuleFor(x => x.TemporaryPassword).NotEmpty().MinimumLength(10);
        RuleFor(x => x.RoleIds).NotEmpty();
    }
}

public sealed class UpdateUserRequestValidator : AbstractValidator<UpdateUserRequest>
{
    public UpdateUserRequestValidator()
    {
        RuleFor(x => x.FullName).NotEmpty().MaximumLength(160);
        RuleFor(x => x.RoleIds).NotEmpty();
    }
}

public sealed class UpsertRoleRequestValidator : AbstractValidator<UpsertRoleRequest>
{
    public UpsertRoleRequestValidator()
    {
        RuleFor(x => x.Name).NotEmpty().MaximumLength(100);
        RuleFor(x => x.PermissionIds).NotEmpty();
    }
}

public interface IUsersAndRolesService
{
    Task<(IReadOnlyCollection<UserDto> Items, PaginationMeta Meta)> GetUsersAsync(int page, int pageSize, string? search, CancellationToken ct);
    Task<UserDto> CreateUserAsync(CreateUserRequest req, CancellationToken ct);
    Task<UserDto> UpdateUserAsync(Guid id, UpdateUserRequest req, CancellationToken ct);
    Task DeleteUserAsync(Guid id, CancellationToken ct);

    Task<IReadOnlyCollection<RoleDto>> GetRolesAsync(CancellationToken ct);
    Task<IReadOnlyCollection<PermissionDto>> GetPermissionsAsync(CancellationToken ct);
    Task<RoleDto> CreateRoleAsync(UpsertRoleRequest req, CancellationToken ct);
    Task<RoleDto> UpdateRoleAsync(Guid id, UpsertRoleRequest req, CancellationToken ct);
    Task DeleteRoleAsync(Guid id, CancellationToken ct);
}

public sealed class UsersAndRolesService(
    IApplicationDbContext db,
    IPasswordHasher passwordHasher,
    IDateTimeProvider clock,
    IAuditLogger audit) : IUsersAndRolesService
{
    public async Task<(IReadOnlyCollection<UserDto> Items, PaginationMeta Meta)> GetUsersAsync(
        int page, int pageSize, string? search, CancellationToken ct)
    {
        page = Math.Max(1, page);
        pageSize = Math.Clamp(pageSize, 1, 100);

        var query = db.Users.AsNoTracking()
            .Include(u => u.UserRoles).ThenInclude(ur => ur.Role)
            .AsQueryable();

        if (!string.IsNullOrWhiteSpace(search))
        {
            var q = search.Trim().ToLowerInvariant();
            query = query.Where(u => u.FullName.ToLower().Contains(q) || u.Email.ToLower().Contains(q));
        }

        var total = await query.CountAsync(ct);
        var items = await query
            .OrderBy(u => u.FullName)
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .Select(u => new UserDto(
                u.Id,
                u.FullName,
                u.Email,
                u.Phone,
                u.IsActive,
                u.MustChangePassword,
                u.LastLoginAtUtc,
                u.UserRoles.Select(ur => ur.Role.Name).ToList()))
            .ToListAsync(ct);

        var totalPages = Math.Max(1, (int)Math.Ceiling(total / (double)pageSize));
        return (items, new PaginationMeta(page, pageSize, total, totalPages));
    }

    public async Task<UserDto> CreateUserAsync(CreateUserRequest req, CancellationToken ct)
    {
        var email = req.Email.Trim().ToLowerInvariant();
        if (await db.Users.AnyAsync(u => u.Email == email, ct))
        {
            throw new ConflictException($"A user with email '{email}' already exists.");
        }

        var roles = await db.Roles.Where(r => req.RoleIds.Contains(r.Id)).ToListAsync(ct);
        if (roles.Count == 0)
        {
            throw new DomainException("At least one valid role must be assigned.");
        }

        var user = new User
        {
            FullName = req.FullName.Trim(),
            Email = email,
            Phone = req.Phone?.Trim(),
            PasswordHash = passwordHasher.HashPassword(req.TemporaryPassword),
            IsActive = true,
            MustChangePassword = true
        };
        foreach (var role in roles)
        {
            user.UserRoles.Add(new UserRole { User = user, Role = role });
        }

        db.Users.Add(user);
        await db.SaveChangesAsync(ct);
        await audit.LogAsync("UserCreated", "Users", nameof(User), user.Id.ToString(), after: new { user.Email, Roles = roles.Select(r => r.Name) }, cancellationToken: ct);

        return new UserDto(user.Id, user.FullName, user.Email, user.Phone, user.IsActive, user.MustChangePassword, user.LastLoginAtUtc, roles.Select(r => r.Name).ToList());
    }

    public async Task<UserDto> UpdateUserAsync(Guid id, UpdateUserRequest req, CancellationToken ct)
    {
        var user = await db.Users
            .Include(u => u.UserRoles).ThenInclude(ur => ur.Role)
            .FirstOrDefaultAsync(u => u.Id == id, ct)
            ?? throw new NotFoundException(nameof(User), id);

        var newRoles = await db.Roles.Where(r => req.RoleIds.Contains(r.Id)).ToListAsync(ct);
        if (newRoles.Count == 0)
        {
            throw new DomainException("At least one valid role must be assigned.");
        }

        var wasSuperAdmin = user.UserRoles.Any(ur => ur.Role.Name == RoleNames.SuperAdmin);
        var willBeSuperAdmin = newRoles.Any(r => r.Name == RoleNames.SuperAdmin);

        if (wasSuperAdmin && (!req.IsActive || !willBeSuperAdmin))
        {
            await EnsureAnotherActiveSuperAdminExistsAsync(user.Id, ct);
        }

        user.FullName = req.FullName.Trim();
        user.Phone = req.Phone?.Trim();
        user.IsActive = req.IsActive;
        user.UserRoles.Clear();
        foreach (var role in newRoles)
        {
            user.UserRoles.Add(new UserRole { UserId = user.Id, RoleId = role.Id });
        }

        await db.SaveChangesAsync(ct);
        await audit.LogAsync("UserUpdated", "Users", nameof(User), user.Id.ToString(), after: new { user.IsActive, Roles = newRoles.Select(r => r.Name) }, cancellationToken: ct);

        return new UserDto(user.Id, user.FullName, user.Email, user.Phone, user.IsActive, user.MustChangePassword, user.LastLoginAtUtc, newRoles.Select(r => r.Name).ToList());
    }

    public async Task DeleteUserAsync(Guid id, CancellationToken ct)
    {
        var user = await db.Users
            .Include(u => u.UserRoles).ThenInclude(ur => ur.Role)
            .FirstOrDefaultAsync(u => u.Id == id, ct)
            ?? throw new NotFoundException(nameof(User), id);

        if (user.UserRoles.Any(ur => ur.Role.Name == RoleNames.SuperAdmin))
        {
            await EnsureAnotherActiveSuperAdminExistsAsync(user.Id, ct);
        }

        user.IsDeleted = true;
        user.IsActive = false;
        user.DeletedAtUtc = clock.UtcNow;
        await db.SaveChangesAsync(ct);
        await audit.LogAsync("UserDeleted", "Users", nameof(User), user.Id.ToString(), cancellationToken: ct);
    }

    public async Task<IReadOnlyCollection<RoleDto>> GetRolesAsync(CancellationToken ct)
    {
        return await db.Roles.AsNoTracking()
            .Include(r => r.RolePermissions).ThenInclude(rp => rp.Permission)
            .OrderBy(r => r.Name)
            .Select(r => new RoleDto(
                r.Id,
                r.Name,
                r.Description,
                r.IsSystemRole,
                r.RolePermissions.Select(rp => rp.Permission.Code).OrderBy(c => c).ToList()))
            .ToListAsync(ct);
    }

    public async Task<IReadOnlyCollection<PermissionDto>> GetPermissionsAsync(CancellationToken ct)
    {
        return await db.Permissions.AsNoTracking()
            .OrderBy(p => p.Module).ThenBy(p => p.Code)
            .Select(p => new PermissionDto(p.Id, p.Code, p.Module, p.Description))
            .ToListAsync(ct);
    }

    public async Task<RoleDto> CreateRoleAsync(UpsertRoleRequest req, CancellationToken ct)
    {
        var name = req.Name.Trim();
        if (await db.Roles.AnyAsync(r => r.Name.ToLower() == name.ToLower(), ct))
        {
            throw new ConflictException($"Role '{name}' already exists.");
        }

        var perms = await db.Permissions.Where(p => req.PermissionIds.Contains(p.Id)).ToListAsync(ct);
        var role = new Role { Name = name, Description = req.Description?.Trim(), IsSystemRole = false };
        foreach (var p in perms)
        {
            role.RolePermissions.Add(new RolePermission { Role = role, Permission = p });
        }

        db.Roles.Add(role);
        await db.SaveChangesAsync(ct);
        await audit.LogAsync("RoleCreated", "Roles", nameof(Role), role.Id.ToString(), after: new { role.Name }, cancellationToken: ct);

        return new RoleDto(role.Id, role.Name, role.Description, role.IsSystemRole, perms.Select(p => p.Code).ToList());
    }

    public async Task<RoleDto> UpdateRoleAsync(Guid id, UpsertRoleRequest req, CancellationToken ct)
    {
        var role = await db.Roles
            .Include(r => r.RolePermissions)
            .FirstOrDefaultAsync(r => r.Id == id, ct)
            ?? throw new NotFoundException(nameof(Role), id);

        if (role.Name == RoleNames.SuperAdmin)
        {
            throw new DomainException("Super Admin role permissions cannot be restricted.");
        }

        var perms = await db.Permissions.Where(p => req.PermissionIds.Contains(p.Id)).ToListAsync(ct);
        if (!role.IsSystemRole)
        {
            role.Name = req.Name.Trim();
        }
        role.Description = req.Description?.Trim();
        role.RolePermissions.Clear();
        foreach (var p in perms)
        {
            role.RolePermissions.Add(new RolePermission { RoleId = role.Id, PermissionId = p.Id });
        }

        await db.SaveChangesAsync(ct);
        await audit.LogAsync("RoleUpdated", "Roles", nameof(Role), role.Id.ToString(), after: new { role.Name, Count = perms.Count }, cancellationToken: ct);

        return new RoleDto(role.Id, role.Name, role.Description, role.IsSystemRole, perms.Select(p => p.Code).ToList());
    }

    public async Task DeleteRoleAsync(Guid id, CancellationToken ct)
    {
        var role = await db.Roles.Include(r => r.UserRoles).FirstOrDefaultAsync(r => r.Id == id, ct)
            ?? throw new NotFoundException(nameof(Role), id);

        if (role.IsSystemRole)
        {
            throw new DomainException("System roles cannot be deleted.");
        }
        if (role.UserRoles.Count > 0)
        {
            throw new ConflictException("Reassign users before deleting this role.");
        }

        role.IsDeleted = true;
        role.DeletedAtUtc = clock.UtcNow;
        await db.SaveChangesAsync(ct);
        await audit.LogAsync("RoleDeleted", "Roles", nameof(Role), role.Id.ToString(), cancellationToken: ct);
    }

    private async Task EnsureAnotherActiveSuperAdminExistsAsync(Guid excludingUserId, CancellationToken ct)
    {
        var hasOther = await db.Users
            .AnyAsync(u =>
                u.Id != excludingUserId &&
                u.IsActive &&
                u.UserRoles.Any(ur => ur.Role.Name == RoleNames.SuperAdmin), ct);

        if (!hasOther)
        {
            throw new DomainException("Cannot deactivate, demote, or delete the last active Super Admin.");
        }
    }
}
