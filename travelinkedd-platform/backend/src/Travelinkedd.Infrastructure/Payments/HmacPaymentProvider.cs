using System.Security.Cryptography;
using System.Text;
using Microsoft.Extensions.Configuration;
using Travelinkedd.Application.Common.Interfaces;

namespace Travelinkedd.Infrastructure.Payments;

public sealed class HmacPaymentProvider(IConfiguration configuration) : IPaymentProvider
{
    public string ProviderName => configuration["Payments:ProviderName"] ?? "ConfigurableGateway";

    public Task<GatewayOrderResult> InitiatePaymentAsync(
        Guid bookingId, decimal amount, string currency, string idempotencyKey, CancellationToken ct)
    {
        var orderId = $"ord_{Guid.NewGuid().ToString("N")[..14]}";
        var baseUrl = configuration["Payments:CheckoutBaseUrl"];
        var checkoutUrl = string.IsNullOrWhiteSpace(baseUrl) ? null : $"{baseUrl.TrimEnd('/')}/{orderId}";
        return Task.FromResult(new GatewayOrderResult(orderId, checkoutUrl));
    }

    public bool VerifyWebhookSignature(string rawPayload, string signatureHeader)
    {
        var secret = configuration["Payments:WebhookSecret"];
        if (string.IsNullOrWhiteSpace(secret) || string.IsNullOrWhiteSpace(signatureHeader))
        {
            return false;
        }

        var keyBytes = Encoding.UTF8.GetBytes(secret);
        var payloadBytes = Encoding.UTF8.GetBytes(rawPayload);
        using var hmac = new HMACSHA256(keyBytes);
        var computedHex = Convert.ToHexString(hmac.ComputeHash(payloadBytes)).ToLowerInvariant();
        var supplied = signatureHeader.Trim().ToLowerInvariant();
        return CryptographicOperations.FixedTimeEquals(
            Encoding.UTF8.GetBytes(computedHex),
            Encoding.UTF8.GetBytes(supplied));
    }

    public Task<GatewayRefundResult> InitiateRefundAsync(
        string gatewayPaymentId, decimal amount, string currency, string idempotencyKey, CancellationToken ct)
    {
        var refundId = $"rfnd_{Guid.NewGuid().ToString("N")[..14]}";
        return Task.FromResult(new GatewayRefundResult(refundId, ImmediateConfirmed: false));
    }
}
