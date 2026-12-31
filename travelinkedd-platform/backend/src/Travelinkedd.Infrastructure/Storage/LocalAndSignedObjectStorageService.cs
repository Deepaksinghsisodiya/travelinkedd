using System.Security.Cryptography;
using System.Text;
using Microsoft.Extensions.Configuration;
using Travelinkedd.Application.Common.Interfaces;

namespace Travelinkedd.Infrastructure.Storage;

public sealed class LocalAndSignedObjectStorageService(
    IConfiguration configuration,
    IDateTimeProvider clock) : IObjectStorageService
{
    private string RootDir
    {
        get
        {
            var configured = configuration["Storage:LocalRootPath"];
            return string.IsNullOrWhiteSpace(configured)
                ? Path.Combine(AppContext.BaseDirectory, "storage-objects")
                : configured;
        }
    }

    private string SigningSecret =>
        configuration["Storage:SigningSecret"]
        ?? configuration["Jwt:SecretKey"]
        ?? "FALLBACK_DEV_SIGNING_SECRET_32_CHARS";

    public async Task SaveObjectAsync(string storageKey, Stream content, CancellationToken ct)
    {
        var safePath = ResolveSafePath(storageKey);
        Directory.CreateDirectory(Path.GetDirectoryName(safePath)!);
        await using var fs = new FileStream(safePath, FileMode.Create, FileAccess.Write, FileShare.None);
        await content.CopyToAsync(fs, ct);
    }

    public Task<Stream?> OpenObjectAsync(string storageKey, CancellationToken ct)
    {
        var safePath = ResolveSafePath(storageKey);
        if (!File.Exists(safePath)) return Task.FromResult<Stream?>(null);
        Stream fs = new FileStream(safePath, FileMode.Open, FileAccess.Read, FileShare.Read);
        return Task.FromResult<Stream?>(fs);
    }

    public Task DeleteObjectAsync(string storageKey, CancellationToken ct)
    {
        var safePath = ResolveSafePath(storageKey);
        if (File.Exists(safePath)) File.Delete(safePath);
        return Task.CompletedTask;
    }

    public (string Url, DateTime ExpiresAtUtc) GenerateSignedUrl(Guid fileId, TimeSpan ttl)
    {
        var expiresAt = clock.UtcNow.Add(ttl);
        var unix = new DateTimeOffset(expiresAt).ToUnixTimeSeconds();
        var sig = ComputeHmac($"{fileId}:{unix}");
        return ($"/api/v1/media/{fileId}/download?expires={unix}&sig={sig}", expiresAt);
    }

    public bool ValidateSignedToken(Guid fileId, long expiresUnix, string sig)
    {
        if (string.IsNullOrWhiteSpace(sig)) return false;
        var nowUnix = new DateTimeOffset(clock.UtcNow).ToUnixTimeSeconds();
        if (expiresUnix < nowUnix) return false;
        var expected = ComputeHmac($"{fileId}:{expiresUnix}");
        return CryptographicOperations.FixedTimeEquals(
            Encoding.UTF8.GetBytes(expected),
            Encoding.UTF8.GetBytes(sig.Trim().ToLowerInvariant()));
    }

    private string ResolveSafePath(string storageKey)
    {
        var rootFull = Path.GetFullPath(RootDir);
        var combined = Path.GetFullPath(Path.Combine(rootFull, storageKey.Replace('/', Path.DirectorySeparatorChar)));
        if (!combined.StartsWith(rootFull, StringComparison.OrdinalIgnoreCase))
            throw new InvalidOperationException("Invalid storage key path traversal attempt.");
        return combined;
    }

    private string ComputeHmac(string payload)
    {
        using var hmac = new HMACSHA256(Encoding.UTF8.GetBytes(SigningSecret));
        return Convert.ToHexString(hmac.ComputeHash(Encoding.UTF8.GetBytes(payload))).ToLowerInvariant();
    }
}
