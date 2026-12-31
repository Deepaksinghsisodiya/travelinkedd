using Microsoft.EntityFrameworkCore;
using Travelinkedd.Application.Cms;
using Travelinkedd.Application.Common.Interfaces;
using Travelinkedd.Domain.Entities.Bookings;
using Travelinkedd.Domain.Entities.Catalog;
using Travelinkedd.Domain.Entities.Operations;
using Travelinkedd.Domain.Enums;
using Travelinkedd.Domain.Exceptions;

namespace Travelinkedd.Application.Operations;

public sealed record EmployeeDto(Guid Id, string FullName, string Email, string? Phone, string Department, string RoleTitle, bool IsExpeditionLeader, bool IsActive, string? Notes, string? ImageUrl = null);
public sealed record UpsertEmployeeRequest(string FullName, string Email, string? Phone, string Department, string RoleTitle, bool IsExpeditionLeader, bool IsActive, string? Notes, string? ImageUrl = null);

public sealed record OperationAssignmentDto(Guid Id, Guid DepartureId, Guid EmployeeId, string EmployeeName, string RoleOnExpedition, string? VehicleInfo, string? AccommodationInfo, string? SupplierInfo, string? EmergencyNotes);
public sealed record AssignOperationRequest(Guid EmployeeId, string RoleOnExpedition, string? VehicleInfo, string? AccommodationInfo, string? SupplierInfo, string? EmergencyNotes);

public sealed record ChecklistItemDto(Guid Id, Guid DepartureId, string Title, string Category, bool IsCompleted, DateTime? CompletedAtUtc);
public sealed record CreateChecklistItemRequest(string Title, string Category);

public sealed record ManifestParticipantRow(string BookingReference, BookingStatus BookingStatus, string CustomerName, string CustomerEmail, int Seats, string? SpecialRequirements);
public sealed record DepartureManifestDto(
    Guid DepartureId,
    string DepartureName,
    string ExpeditionName,
    DateTime StartDateUtc,
    IReadOnlyCollection<ManifestParticipantRow> Bookings,
    IReadOnlyCollection<OperationAssignmentDto> Assignments,
    IReadOnlyCollection<ChecklistItemDto> Checklists);

public sealed record BookingDocumentDto(
    Guid Id,
    Guid BookingId,
    string DocumentType,
    Guid MediaFileId,
    string FileName,
    DateTime? ExpiryDateUtc,
    DocumentVerificationStatus VerificationStatus,
    string? AdminRemarks,
    DateTime CreatedAtUtc);

public sealed record VerifyDocumentRequest(DocumentVerificationStatus VerificationStatus, string? AdminRemarks);

public interface IOperationsAndDocumentsService
{
    Task<IReadOnlyCollection<EmployeeDto>> GetEmployeesAsync(CancellationToken ct);
    Task<EmployeeDto> CreateEmployeeAsync(UpsertEmployeeRequest req, CancellationToken ct);
    Task<EmployeeDto> UpdateEmployeeAsync(Guid id, UpsertEmployeeRequest req, CancellationToken ct);
    Task DeleteEmployeeAsync(Guid id, CancellationToken ct);

    Task<DepartureManifestDto> GetDepartureManifestAsync(Guid departureId, CancellationToken ct);
    Task<OperationAssignmentDto> AssignToDepartureAsync(Guid departureId, AssignOperationRequest req, CancellationToken ct);
    Task<ChecklistItemDto> AddChecklistItemAsync(Guid departureId, CreateChecklistItemRequest req, CancellationToken ct);
    Task<ChecklistItemDto> ToggleChecklistItemAsync(Guid checklistId, CancellationToken ct);

    Task<IReadOnlyCollection<BookingDocumentDto>> GetBookingDocumentsAsync(Guid bookingId, CancellationToken ct);
    Task<BookingDocumentDto> UploadBookingDocumentAsync(Guid bookingId, string documentType, string fileName, string contentType, Stream content, DateTime? expiryDateUtc, CancellationToken ct);
    Task<BookingDocumentDto> VerifyDocumentAsync(Guid documentId, VerifyDocumentRequest req, CancellationToken ct);
    Task<(string SignedUrl, DateTime ExpiresAtUtc)> GetDocumentSignedUrlAsync(Guid documentId, CancellationToken ct);
}

public sealed class OperationsAndDocumentsService(
    IApplicationDbContext db,
    ICurrentUserService currentUser,
    IDateTimeProvider clock,
    IAuditLogger audit,
    ICmsAndNotificationService cmsMedia) : IOperationsAndDocumentsService
{
    public async Task<IReadOnlyCollection<EmployeeDto>> GetEmployeesAsync(CancellationToken ct)
    {
        var list = await db.Employees.AsNoTracking().OrderBy(e => e.FullName).ToListAsync(ct);
        return list.Select(MapEmployee).ToList();
    }

    public async Task<EmployeeDto> CreateEmployeeAsync(UpsertEmployeeRequest req, CancellationToken ct)
    {
        var email = req.Email.Trim().ToLowerInvariant();
        if (await db.Employees.AnyAsync(e => e.Email == email, ct))
            throw new ConflictException($"Team member '{email}' already exists.");

        var emp = new Employee
        {
            FullName = req.FullName.Trim(),
            Email = email,
            Phone = req.Phone?.Trim(),
            Department = req.Department.Trim(),
            RoleTitle = req.RoleTitle.Trim(),
            IsExpeditionLeader = req.IsExpeditionLeader,
            IsActive = req.IsActive,
            ImageUrl = req.ImageUrl?.Trim(),
            Notes = req.Notes?.Trim()
        };
        db.Employees.Add(emp);
        await db.SaveChangesAsync(ct);
        return MapEmployee(emp);
    }

    public async Task<EmployeeDto> UpdateEmployeeAsync(Guid id, UpsertEmployeeRequest req, CancellationToken ct)
    {
        var emp = await db.Employees.FirstOrDefaultAsync(e => e.Id == id, ct)
            ?? throw new NotFoundException(nameof(Employee), id);
        emp.FullName = req.FullName.Trim();
        emp.Email = req.Email.Trim().ToLowerInvariant();
        emp.Phone = req.Phone?.Trim();
        emp.Department = req.Department.Trim();
        emp.RoleTitle = req.RoleTitle.Trim();
        emp.IsExpeditionLeader = req.IsExpeditionLeader;
        emp.IsActive = req.IsActive;
        emp.ImageUrl = req.ImageUrl?.Trim() ?? emp.ImageUrl;
        emp.Notes = req.Notes?.Trim();
        await db.SaveChangesAsync(ct);
        return MapEmployee(emp);
    }

    private static EmployeeDto MapEmployee(Employee e)
    {
        var resolvedImg = !string.IsNullOrWhiteSpace(e.ImageUrl)
            ? e.ImageUrl
            : (!string.IsNullOrWhiteSpace(e.Notes) && (e.Notes.StartsWith('/') || e.Notes.StartsWith("http", StringComparison.OrdinalIgnoreCase)) ? e.Notes : null);
        return new EmployeeDto(e.Id, e.FullName, e.Email, e.Phone, e.Department, e.RoleTitle, e.IsExpeditionLeader, e.IsActive, e.Notes, resolvedImg);
    }

    public async Task DeleteEmployeeAsync(Guid id, CancellationToken ct)
    {
        var emp = await db.Employees.FirstOrDefaultAsync(e => e.Id == id, ct)
            ?? throw new NotFoundException(nameof(Employee), id);
        emp.IsDeleted = true;
        emp.DeletedAtUtc = clock.UtcNow;
        await db.SaveChangesAsync(ct);
    }

    public async Task<DepartureManifestDto> GetDepartureManifestAsync(Guid departureId, CancellationToken ct)
    {
        var dep = await db.DepartureSchedules.AsNoTracking().Include(d => d.Expedition)
            .FirstOrDefaultAsync(d => d.Id == departureId, ct)
            ?? throw new NotFoundException(nameof(DepartureSchedule), departureId);

        var bookings = await db.Bookings.AsNoTracking().Include(b => b.Customer)
            .Where(b => b.DepartureId == departureId && b.Status != BookingStatus.Cancelled && b.Status != BookingStatus.Failed)
            .Select(b => new ManifestParticipantRow(b.BookingReference, b.Status, b.Customer.FullName, b.Customer.Email, b.ParticipantCount, b.SpecialRequirements))
            .ToListAsync(ct);

        var assignments = await db.DepartureOperationAssignments.AsNoTracking().Include(a => a.Employee)
            .Where(a => a.DepartureId == departureId)
            .Select(a => new OperationAssignmentDto(a.Id, a.DepartureId, a.EmployeeId, a.Employee.FullName, a.RoleOnExpedition, a.VehicleInfo, a.AccommodationInfo, a.SupplierInfo, a.EmergencyNotes))
            .ToListAsync(ct);

        var checklists = await db.OperationalChecklistItems.AsNoTracking()
            .Where(c => c.DepartureId == departureId)
            .OrderBy(c => c.CreatedAtUtc)
            .Select(c => new ChecklistItemDto(c.Id, c.DepartureId, c.Title, c.Category, c.IsCompleted, c.CompletedAtUtc))
            .ToListAsync(ct);

        return new DepartureManifestDto(dep.Id, dep.DepartureName, dep.Expedition.Name, dep.StartDateUtc, bookings, assignments, checklists);
    }

    public async Task<OperationAssignmentDto> AssignToDepartureAsync(Guid departureId, AssignOperationRequest req, CancellationToken ct)
    {
        if (!await db.DepartureSchedules.AnyAsync(d => d.Id == departureId, ct))
            throw new NotFoundException(nameof(DepartureSchedule), departureId);
        var emp = await db.Employees.FirstOrDefaultAsync(e => e.Id == req.EmployeeId, ct)
            ?? throw new NotFoundException(nameof(Employee), req.EmployeeId);

        var assign = new DepartureOperationAssignment
        {
            DepartureId = departureId,
            EmployeeId = emp.Id,
            RoleOnExpedition = req.RoleOnExpedition.Trim(),
            VehicleInfo = req.VehicleInfo?.Trim(),
            AccommodationInfo = req.AccommodationInfo?.Trim(),
            SupplierInfo = req.SupplierInfo?.Trim(),
            EmergencyNotes = req.EmergencyNotes?.Trim()
        };
        db.DepartureOperationAssignments.Add(assign);
        await db.SaveChangesAsync(ct);
        return new OperationAssignmentDto(assign.Id, assign.DepartureId, assign.EmployeeId, emp.FullName, assign.RoleOnExpedition, assign.VehicleInfo, assign.AccommodationInfo, assign.SupplierInfo, assign.EmergencyNotes);
    }

    public async Task<ChecklistItemDto> AddChecklistItemAsync(Guid departureId, CreateChecklistItemRequest req, CancellationToken ct)
    {
        if (!await db.DepartureSchedules.AnyAsync(d => d.Id == departureId, ct))
            throw new NotFoundException(nameof(DepartureSchedule), departureId);
        var item = new OperationalChecklistItem
        {
            DepartureId = departureId,
            Title = req.Title.Trim(),
            Category = req.Category.Trim()
        };
        db.OperationalChecklistItems.Add(item);
        await db.SaveChangesAsync(ct);
        return new ChecklistItemDto(item.Id, item.DepartureId, item.Title, item.Category, item.IsCompleted, item.CompletedAtUtc);
    }

    public async Task<ChecklistItemDto> ToggleChecklistItemAsync(Guid checklistId, CancellationToken ct)
    {
        var item = await db.OperationalChecklistItems.FirstOrDefaultAsync(c => c.Id == checklistId, ct)
            ?? throw new NotFoundException(nameof(OperationalChecklistItem), checklistId);
        item.IsCompleted = !item.IsCompleted;
        item.CompletedByUserId = item.IsCompleted ? currentUser.UserId : null;
        item.CompletedAtUtc = item.IsCompleted ? clock.UtcNow : null;
        await db.SaveChangesAsync(ct);
        return new ChecklistItemDto(item.Id, item.DepartureId, item.Title, item.Category, item.IsCompleted, item.CompletedAtUtc);
    }

    public async Task<IReadOnlyCollection<BookingDocumentDto>> GetBookingDocumentsAsync(Guid bookingId, CancellationToken ct)
    {
        return await db.BookingDocuments.AsNoTracking().Include(d => d.MediaFile)
            .Where(d => d.BookingId == bookingId)
            .OrderByDescending(d => d.CreatedAtUtc)
            .Select(d => new BookingDocumentDto(d.Id, d.BookingId, d.DocumentType, d.MediaFileId, d.MediaFile.FileName, d.ExpiryDateUtc, d.VerificationStatus, d.AdminRemarks, d.CreatedAtUtc))
            .ToListAsync(ct);
    }

    public async Task<BookingDocumentDto> UploadBookingDocumentAsync(
        Guid bookingId, string documentType, string fileName, string contentType, Stream content, DateTime? expiryDateUtc, CancellationToken ct)
    {
        if (!await db.Bookings.AnyAsync(b => b.Id == bookingId, ct))
            throw new NotFoundException(nameof(Booking), bookingId);

        var (file, _) = await cmsMedia.UploadMediaAsync(fileName, contentType, content, "booking-document", documentType, isPrivate: true, ct);
        var doc = new BookingDocument
        {
            BookingId = bookingId,
            DocumentType = documentType.Trim(),
            MediaFileId = file.Id,
            ExpiryDateUtc = expiryDateUtc,
            VerificationStatus = DocumentVerificationStatus.Pending
        };
        db.BookingDocuments.Add(doc);
        await db.SaveChangesAsync(ct);
        await audit.LogAsync("DocumentUploaded", "Documents", nameof(BookingDocument), doc.Id.ToString(), cancellationToken: ct);
        return new BookingDocumentDto(doc.Id, doc.BookingId, doc.DocumentType, doc.MediaFileId, file.FileName, doc.ExpiryDateUtc, doc.VerificationStatus, doc.AdminRemarks, doc.CreatedAtUtc);
    }

    public async Task<BookingDocumentDto> VerifyDocumentAsync(Guid documentId, VerifyDocumentRequest req, CancellationToken ct)
    {
        var doc = await db.BookingDocuments.Include(d => d.MediaFile).FirstOrDefaultAsync(d => d.Id == documentId, ct)
            ?? throw new NotFoundException(nameof(BookingDocument), documentId);
        doc.VerificationStatus = req.VerificationStatus;
        doc.VerifiedByUserId = currentUser.UserId;
        doc.AdminRemarks = req.AdminRemarks?.Trim();
        await db.SaveChangesAsync(ct);
        await audit.LogAsync("DocumentVerified", "Documents", nameof(BookingDocument), doc.Id.ToString(), after: new { req.VerificationStatus }, cancellationToken: ct);
        return new BookingDocumentDto(doc.Id, doc.BookingId, doc.DocumentType, doc.MediaFileId, doc.MediaFile.FileName, doc.ExpiryDateUtc, doc.VerificationStatus, doc.AdminRemarks, doc.CreatedAtUtc);
    }

    public async Task<(string SignedUrl, DateTime ExpiresAtUtc)> GetDocumentSignedUrlAsync(Guid documentId, CancellationToken ct)
    {
        var doc = await db.BookingDocuments.FirstOrDefaultAsync(d => d.Id == documentId, ct)
            ?? throw new NotFoundException(nameof(BookingDocument), documentId);
        await audit.LogAsync("PrivateDocumentAccessed", "Documents", nameof(BookingDocument), doc.Id.ToString(), cancellationToken: ct);
        return await cmsMedia.GetSignedUrlAsync(doc.MediaFileId, ct);
    }
}
