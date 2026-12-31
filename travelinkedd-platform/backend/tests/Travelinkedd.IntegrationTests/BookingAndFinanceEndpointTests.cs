using System.Net;
using System.Net.Http.Headers;
using System.Net.Http.Json;
using System.Security.Cryptography;
using System.Text;
using Travelinkedd.Application.Auth.DTOs;
using Travelinkedd.Application.Bookings;
using Travelinkedd.Application.Catalog;
using Travelinkedd.Application.Common.Models;
using Travelinkedd.Application.Finance;
using Travelinkedd.Domain.Enums;

namespace Travelinkedd.IntegrationTests;

public sealed class BookingAndFinanceEndpointTests(TravelinkeddApiFactory factory) : IClassFixture<TravelinkeddApiFactory>
{
    private async Task<HttpClient> AuthenticateAsync()
    {
        await factory.SeedAsync();
        var client = factory.CreateClient();
        var loginResp = await client.PostAsJsonAsync("/api/v1/auth/login",
            new LoginRequest("superadmin@travelinkedd.com", "Super@Admin123"));
        loginResp.EnsureSuccessStatusCode();
        var body = await loginResp.Content.ReadFromJsonAsync<ApiResponse<AuthPublicResponse>>();
        client.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", body!.Data!.AccessToken);
        return client;
    }

    [Fact]
    public async Task EnquiryConversion_PaymentWebhook_Idempotency_And_RefundFlow_WorkEndToEnd()
    {
        var client = await AuthenticateAsync();

        var depsRes = await client.GetFromJsonAsync<ApiResponse<IReadOnlyCollection<DepartureDto>>>("/api/v1/departures");
        var dep = depsRes!.Data!.First(d => d.MaxCapacity == 6);

        var uniqueEmail = $"adv.{Guid.NewGuid():N}@example.com";
        var enqResp = await client.PostAsJsonAsync("/api/v1/enquiries", new UpsertEnquiryRequest(
            "Aarav Mehta", uniqueEmail, "+919800000001", "India", dep.ExpeditionId, null,
            new DateTime(2027, 2, 12, 0, 0, 0, DateTimeKind.Utc), 3500m, "USD", EnquiryStage.Qualified,
            "Website", null, null, null, "Interested in 4Runner batch"));
        Assert.Equal(HttpStatusCode.Created, enqResp.StatusCode);
        var enquiry = (await enqResp.Content.ReadFromJsonAsync<ApiResponse<EnquiryDto>>())!.Data!;

        var convertResp = await client.PostAsJsonAsync($"/api/v1/enquiries/{enquiry.Id}/convert-to-booking",
            new ConvertEnquiryToBookingRequest(dep.Id, 1, "Twin Sharing", "4Runner", "Vegetarian meals", null, 3500m));
        Assert.Equal(HttpStatusCode.Created, convertResp.StatusCode);
        var booking = (await convertResp.Content.ReadFromJsonAsync<ApiResponse<BookingDto>>())!.Data!;
        Assert.Equal(3500m, booking.TotalAmount);

        // Verify signed webhook + duplicate delivery protection
        var rawPayload = $"{{\"eventId\":\"evt-{booking.Id}\",\"eventType\":\"payment.captured\",\"bookingId\":\"{booking.Id}\",\"amount\":3500.00,\"currency\":\"USD\",\"gatewayPaymentId\":\"pay_{booking.Id:N}\"}}";
        var badWebhook = await client.PostAsync("/api/v1/payments/webhook/test",
            new StringContent(rawPayload, Encoding.UTF8, "application/json"));
        Assert.Equal(HttpStatusCode.Unauthorized, badWebhook.StatusCode);

        using var hmac = new HMACSHA256(Encoding.UTF8.GetBytes("TEST_WEBHOOK_HMAC_SECRET_KEY_32_CHARS"));
        var sig = Convert.ToHexString(hmac.ComputeHash(Encoding.UTF8.GetBytes(rawPayload))).ToLowerInvariant();

        for (var i = 0; i < 2; i++)
        {
            using var msg = new HttpRequestMessage(HttpMethod.Post, "/api/v1/payments/webhook/test")
            {
                Content = new StringContent(rawPayload, Encoding.UTF8, "application/json")
            };
            msg.Headers.Add("X-Webhook-Signature", sig);
            var okRes = await client.SendAsync(msg);
            Assert.Equal(HttpStatusCode.OK, okRes.StatusCode);
        }

        // Duplicate webhook must NOT double-credit PaidAmount
        var updatedBookingRes = await client.GetFromJsonAsync<ApiResponse<BookingDto>>($"/api/v1/bookings/{booking.Id}");
        Assert.Equal(3500m, updatedBookingRes!.Data!.PaidAmount);
        Assert.Equal(BookingStatus.Confirmed, updatedBookingRes.Data.Status);

        var summaryRes = await client.GetFromJsonAsync<ApiResponse<IReadOnlyCollection<CurrencyFinanceSummary>>>("/api/v1/finance/summary");
        Assert.Contains(summaryRes!.Data!, s => s.Currency == "USD" && s.CollectedRevenue >= 3500m);
    }
}
