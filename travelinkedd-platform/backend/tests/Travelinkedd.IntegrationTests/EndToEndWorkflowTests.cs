using System.Net;
using System.Net.Http.Headers;
using System.Net.Http.Json;
using System.Security.Cryptography;
using System.Text;
using Travelinkedd.Application.Auth.DTOs;
using Travelinkedd.Application.Bookings;
using Travelinkedd.Application.Catalog;
using Travelinkedd.Application.Cms;
using Travelinkedd.Application.Common.Models;
using Travelinkedd.Application.Finance;
using Travelinkedd.Application.Operations;
using Travelinkedd.Application.System;
using Travelinkedd.Application.Users;
using Travelinkedd.Domain.Enums;

namespace Travelinkedd.IntegrationTests;

public sealed class EndToEndWorkflowTests(TravelinkeddApiFactory factory) : IClassFixture<TravelinkeddApiFactory>
{
    [Fact]
    public async Task Complete20Scenario_EndToEnd_PlatformLifecycle_Passes()
    {
        await factory.SeedAsync();
        var client = factory.CreateClient();

        // 1. Super Admin logs in
        var loginResp = await client.PostAsJsonAsync("/api/v1/auth/login",
            new LoginRequest("superadmin@travelinkedd.com", "Super@Admin123"));
        Assert.Equal(HttpStatusCode.OK, loginResp.StatusCode);
        var auth = (await loginResp.Content.ReadFromJsonAsync<ApiResponse<AuthPublicResponse>>())!.Data!;
        client.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", auth.AccessToken);

        // 2 & 3. Admin creates role & user with permissions
        var perms = (await client.GetFromJsonAsync<ApiResponse<IReadOnlyCollection<PermissionDto>>>("/api/v1/permissions"))!.Data!;
        var roleResp = await client.PostAsJsonAsync("/api/v1/roles",
            new UpsertRoleRequest($"OpsLead-{Guid.NewGuid():N}", "Custom ops role", perms.Take(4).Select(p => p.Id).ToList()));
        Assert.Equal(HttpStatusCode.Created, roleResp.StatusCode);
        var customRole = (await roleResp.Content.ReadFromJsonAsync<ApiResponse<RoleDto>>())!.Data!;

        var staffResp = await client.PostAsJsonAsync("/api/v1/users",
            new CreateUserRequest("Ops Coordinator", $"ops.{Guid.NewGuid():N}@travelinkedd.com", null, "Ops@Pass1234", [customRole.Id]));
        Assert.Equal(HttpStatusCode.Created, staffResp.StatusCode);

        // 4, 5, 6, 7. Destination, Expedition, Itinerary days, Departure
        var sfx = Guid.NewGuid().ToString("N")[..6];
        var dest = (await (await client.PostAsJsonAsync("/api/v1/destinations",
            new UpsertDestinationRequest($"Tawang {sfx}", $"tawang-{sfx}", "India", "Arunachal Pradesh", null, null, null, "April", DifficultyLevel.Challenging, null, "7D", null, null, null, PublicationStatus.Published, true)))
            .Content.ReadFromJsonAsync<ApiResponse<DestinationDto>>())!.Data!;

        var cats = (await client.GetFromJsonAsync<ApiResponse<IReadOnlyCollection<CategoryDto>>>("/api/v1/expedition-categories"))!.Data!;
        var exp = (await (await client.PostAsJsonAsync("/api/v1/expeditions",
            new UpsertExpeditionRequest($"Tawang Loop {sfx}", $"tawang-{sfx}", cats.First().Id, dest.Id, null, null, null, 7, 6, 950, DifficultyLevel.Challenging, "Guwahati", "Guwahati", "Oct", 2, 8, 50000m, "INR", false, null, null, null, null, PublicationStatus.Published)))
            .Content.ReadFromJsonAsync<ApiResponse<ExpeditionDto>>())!.Data!;

        var dayResp = await client.PostAsJsonAsync($"/api/v1/expeditions/{exp.Id}/itineraries",
            new UpsertItineraryDayRequest(1, "Guwahati to Dirang", "Mountain climb", "Guwahati", "Dirang", 320, "8h", null, null, null, null));
        Assert.Equal(HttpStatusCode.Created, dayResp.StatusCode);

        var dep = (await (await client.PostAsJsonAsync("/api/v1/departures",
            new UpsertDepartureRequest(exp.Id, $"Oct {sfx}", new DateTime(2027, 10, 5, 0, 0, 0, DateTimeKind.Utc), new DateTime(2027, 10, 11, 0, 0, 0, DateTimeKind.Utc), null, 6, 2, null, "INR", DepartureStatus.Scheduled, null)))
            .Content.ReadFromJsonAsync<ApiResponse<DepartureDto>>())!.Data!;

        // 8 & 9 & 10. Enquiry -> Convert to booking + add participants
        var enq = (await (await client.PostAsJsonAsync("/api/v1/enquiries",
            new UpsertEnquiryRequest("Rohan Kapoor", $"rohan.{sfx}@example.com", "+919876543210", "India", exp.Id, dest.Id, null, 100000m, "INR", EnquiryStage.Qualified, "Website", null, null, null, null)))
            .Content.ReadFromJsonAsync<ApiResponse<EnquiryDto>>())!.Data!;

        var booking = (await (await client.PostAsJsonAsync($"/api/v1/enquiries/{enq.Id}/convert-to-booking",
            new ConvertEnquiryToBookingRequest(dep.Id, 2, "Twin", "Himalayan 450", null, null, null)))
            .Content.ReadFromJsonAsync<ApiResponse<BookingDto>>())!.Data!;

        var partHttp = await client.PostAsJsonAsync($"/api/v1/bookings/{booking.Id}/participants",
            new UpsertParticipantRequest("Meera Kapoor", null, "+919811112222", "Adult", "Indian", "P-XXXX12", null, null, null));
        Assert.Equal(HttpStatusCode.OK, partHttp.StatusCode);
        var withParticipant = (await partHttp.Content.ReadFromJsonAsync<ApiResponse<BookingDto>>())!.Data!;
        Assert.Single(withParticipant.Participants);

        // 11, 12, 13. Initiate payment -> Verified webhook -> Confirmed
        var initResp = await client.PostAsJsonAsync("/api/v1/payments/initiate",
            new InitiatePaymentRequest(booking.Id, booking.TotalAmount, "INR", $"init-{booking.Id}"));
        Assert.Equal(HttpStatusCode.OK, initResp.StatusCode);

        var rawWebhook = $"{{\"eventId\":\"e2e-{booking.Id}\",\"eventType\":\"payment.captured\",\"bookingId\":\"{booking.Id}\",\"amount\":{booking.TotalAmount},\"currency\":\"INR\",\"gatewayPaymentId\":\"gw_{sfx}\"}}";
        using var hmac = new HMACSHA256(Encoding.UTF8.GetBytes("TEST_WEBHOOK_HMAC_SECRET_KEY_32_CHARS"));
        var sig = Convert.ToHexString(hmac.ComputeHash(Encoding.UTF8.GetBytes(rawWebhook))).ToLowerInvariant();
        using var whReq = new HttpRequestMessage(HttpMethod.Post, "/api/v1/payments/webhook/razorpay")
        {
            Content = new StringContent(rawWebhook, Encoding.UTF8, "application/json")
        };
        whReq.Headers.Add("X-Webhook-Signature", sig);
        Assert.Equal(HttpStatusCode.OK, (await client.SendAsync(whReq)).StatusCode);

        var confirmedBooking = (await client.GetFromJsonAsync<ApiResponse<BookingDto>>($"/api/v1/bookings/{booking.Id}"))!.Data!;
        Assert.Equal(BookingStatus.Confirmed, confirmedBooking.Status);

        // 14 & 15. Upload private document -> signed URL -> verify document
        using var docContent = new MultipartFormDataContent();
        docContent.Add(new StringContent(booking.Id.ToString()), "bookingId");
        docContent.Add(new StringContent("DrivingLicence"), "documentType");
        var fileBytes = new ByteArrayContent(Encoding.UTF8.GetBytes("SAMPLE_DL_DOCUMENT_CONTENT"));
        fileBytes.Headers.ContentType = MediaTypeHeaderValue.Parse("application/pdf");
        docContent.Add(fileBytes, "file", "dl-rohan.pdf");

        var docUploadRes = await client.PostAsync("/api/v1/documents/upload", docContent);
        Assert.Equal(HttpStatusCode.Created, docUploadRes.StatusCode);
        var doc = (await docUploadRes.Content.ReadFromJsonAsync<ApiResponse<BookingDocumentDto>>())!.Data!;

        var signedRes = await client.GetFromJsonAsync<ApiResponse<Dictionary<string, object>>>($"/api/v1/documents/{doc.Id}/signed-url");
        var signedUrl = signedRes!.Data!["signedUrl"].ToString()!;
        Assert.Equal(HttpStatusCode.OK, (await client.GetAsync(signedUrl)).StatusCode);

        var verifiedDoc = (await (await client.PatchAsJsonAsync($"/api/v1/documents/{doc.Id}/verify",
            new VerifyDocumentRequest(DocumentVerificationStatus.Verified, "Valid licence")))
            .Content.ReadFromJsonAsync<ApiResponse<BookingDocumentDto>>())!.Data!;
        Assert.Equal(DocumentVerificationStatus.Verified, verifiedDoc.VerificationStatus);

        // 16. Notification test send
        var tpls = (await client.GetFromJsonAsync<ApiResponse<IReadOnlyCollection<NotificationTemplateDto>>>("/api/v1/notifications/templates"))!.Data!;
        var testNotif = await client.PostAsJsonAsync($"/api/v1/notifications/templates/{tpls.First().Id}/test",
            new TestNotificationRequest(confirmedBooking.CustomerEmail));
        Assert.Equal(HttpStatusCode.OK, testNotif.StatusCode);

        // 17, 18, 19. Cancel / Refund Request -> Approve -> Initiate -> Reconcile -> Booking Refunded
        var refundReq = (await (await client.PostAsJsonAsync("/api/v1/refunds/request",
            new CreateRefundRequest(booking.Id, null, 0m, booking.TotalAmount, "Rider schedule change", $"ref-{booking.Id}")))
            .Content.ReadFromJsonAsync<ApiResponse<RefundRequestDto>>())!.Data!;

        Assert.Equal(HttpStatusCode.OK, (await client.PostAsync($"/api/v1/refunds/{refundReq.Id}/approve", null)).StatusCode);
        Assert.Equal(HttpStatusCode.OK, (await client.PostAsync($"/api/v1/refunds/{refundReq.Id}/initiate", null)).StatusCode);
        var reconciled = await client.PostAsJsonAsync($"/api/v1/refunds/{refundReq.Id}/reconcile",
            new ConfirmRefundSettlementRequest($"UTR-REF-{sfx}"));
        Assert.Equal(HttpStatusCode.OK, reconciled.StatusCode);

        var afterRefund = (await client.GetFromJsonAsync<ApiResponse<BookingDto>>($"/api/v1/bookings/{booking.Id}"))!.Data!;
        Assert.Equal(BookingStatus.Refunded, afterRefund.Status);

        // 20. Verify Operations, Invoices PDF, Global Search, Reports CSV/XLS/PDF, Settings secret masking, & Audit Logs
        var invoices = (await client.GetFromJsonAsync<ApiResponse<IReadOnlyCollection<InvoiceDto>>>($"/api/v1/invoices?bookingId={booking.Id}"))!.Data!;
        Assert.Single(invoices);
        var invPdfRes = await client.GetAsync($"/api/v1/invoices/{invoices.First().Id}/pdf");
        Assert.Equal(HttpStatusCode.OK, invPdfRes.StatusCode);
        Assert.Equal("application/pdf", invPdfRes.Content.Headers.ContentType?.MediaType);

        var searchHits = (await client.GetFromJsonAsync<ApiResponse<IReadOnlyCollection<GlobalSearchHitDto>>>("/api/v1/dashboard/search?q=Rohan"))!.Data!;
        Assert.Contains(searchHits, h => h.Module == "Customer");

        var dash = await client.GetFromJsonAsync<ApiResponse<DashboardSummaryDto>>("/api/v1/dashboard/summary");
        Assert.True(dash!.Data!.TotalBookings >= 1);

        Assert.Equal(HttpStatusCode.OK, (await client.GetAsync("/api/v1/reports/booking-performance/export?format=csv")).StatusCode);
        Assert.Equal(HttpStatusCode.OK, (await client.GetAsync("/api/v1/reports/departure-occupancy/export?format=xls")).StatusCode);
        Assert.Equal(HttpStatusCode.OK, (await client.GetAsync("/api/v1/reports/refunds/export?format=pdf")).StatusCode);

        await client.PutAsJsonAsync("/api/v1/settings", new UpsertSettingRequest("Communication", "SmtpPassword", "SuperSecret123", true, "SMTP secret"));
        var settings = (await client.GetFromJsonAsync<ApiResponse<IReadOnlyCollection<SystemSettingDto>>>("/api/v1/settings?section=Communication"))!.Data!;
        Assert.DoesNotContain(settings, s => s.Value == "SuperSecret123");

        var audit = (await client.GetFromJsonAsync<ApiResponse<IReadOnlyCollection<AuditLogDto>>>("/api/v1/audit-logs?pageSize=20"))!.Data!;
        Assert.Contains(audit, a => a.Action == "RefundReconciled");
        Assert.Contains(audit, a => a.Action == "DocumentVerified");
    }
}
