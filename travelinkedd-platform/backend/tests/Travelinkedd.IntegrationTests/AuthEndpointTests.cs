using System.Net;
using System.Net.Http.Headers;
using System.Net.Http.Json;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.DependencyInjection.Extensions;
using Travelinkedd.Application.Auth.DTOs;
using Travelinkedd.Application.Common.Interfaces;
using Travelinkedd.Application.Common.Models;
using Travelinkedd.Persistence;
using Travelinkedd.Persistence.Seed;

namespace Travelinkedd.IntegrationTests;

public sealed class TravelinkeddApiFactory : WebApplicationFactory<Program>
{
    private readonly string _dbName = $"tlk-int-{Guid.NewGuid()}";

    protected override void ConfigureWebHost(IWebHostBuilder builder)
    {
        builder.UseEnvironment("Development");
        builder.ConfigureAppConfiguration((_, config) =>
        {
            config.AddInMemoryCollection(new Dictionary<string, string?>
            {
                ["Database:AutoMigrateAndSeed"] = "false",
                ["Database:CheckNpgSqlHealth"] = "false",
                ["Hangfire:Enabled"] = "false",
                ["Jwt:SecretKey"] = "INTEGRATION_TEST_SECRET_KEY_32_CHARS_MIN",
                ["Payments:WebhookSecret"] = "TEST_WEBHOOK_HMAC_SECRET_KEY_32_CHARS",
                ["SeedAdmin:FullName"] = "Integration Super Admin",
                ["SeedAdmin:Email"] = "superadmin@travelinkedd.com",
                ["SeedAdmin:Password"] = "Super@Admin123"
            });
        });

        builder.ConfigureServices(services =>
        {
            services.RemoveAll<IDbContextOptionsConfiguration<AppDbContext>>();
            services.RemoveAll<DbContextOptions<AppDbContext>>();
            services.RemoveAll<AppDbContext>();
            services.AddDbContext<AppDbContext>(options => options.UseInMemoryDatabase(_dbName));
            services.AddScoped<IApplicationDbContext>(sp => sp.GetRequiredService<AppDbContext>());
        });
    }

    public async Task SeedAsync()
    {
        using var scope = Services.CreateScope();
        var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
        var hasher = scope.ServiceProvider.GetRequiredService<IPasswordHasher>();
        var config = scope.ServiceProvider.GetRequiredService<IConfiguration>();
        await DatabaseSeeder.SeedAsync(db, hasher, config);
    }
}

public sealed class AuthEndpointTests(TravelinkeddApiFactory factory) : IClassFixture<TravelinkeddApiFactory>
{
    [Fact]
    public async Task HealthEndpoint_ReturnsOk()
    {
        var client = factory.CreateClient();
        var resp = await client.GetAsync("/health");
        Assert.Equal(HttpStatusCode.OK, resp.StatusCode);
    }

    [Fact]
    public async Task SwaggerEndpoint_ReturnsOkInDevelopment()
    {
        var client = factory.CreateClient(new WebApplicationFactoryClientOptions { AllowAutoRedirect = false });

        var rootResp = await client.GetAsync("/");
        Assert.Equal(HttpStatusCode.Redirect, rootResp.StatusCode);
        Assert.Equal("/swagger", rootResp.Headers.Location?.ToString());

        var uiResp = await client.GetAsync("/swagger/index.html");
        Assert.Equal(HttpStatusCode.OK, uiResp.StatusCode);

        var jsonResp = await client.GetAsync("/swagger/v1/swagger.json");
        Assert.Equal(HttpStatusCode.OK, jsonResp.StatusCode);
        var spec = await jsonResp.Content.ReadAsStringAsync();
        Assert.Contains("Travelinkedd Platform API", spec);
        Assert.Contains("Bearer", spec);
    }

    [Fact]
    public async Task MeEndpoint_WithoutToken_ReturnsUnauthorized()
    {
        var client = factory.CreateClient();
        var resp = await client.GetAsync("/api/v1/auth/me");
        Assert.Equal(HttpStatusCode.Unauthorized, resp.StatusCode);
    }

    [Fact]
    public async Task Login_WithInvalidEmail_ReturnsProblemDetailsValidation()
    {
        var client = factory.CreateClient();
        var resp = await client.PostAsJsonAsync("/api/v1/auth/login", new LoginRequest("not-an-email", "123"));
        Assert.Equal(HttpStatusCode.BadRequest, resp.StatusCode);
    }

    [Fact]
    public async Task Login_Me_Refresh_Logout_Flow_Succeeds()
    {
        await factory.SeedAsync();
        var client = factory.CreateClient(new WebApplicationFactoryClientOptions { HandleCookies = true });

        var loginResp = await client.PostAsJsonAsync("/api/v1/auth/login",
            new LoginRequest("superadmin@travelinkedd.com", "Super@Admin123"));
        Assert.Equal(HttpStatusCode.OK, loginResp.StatusCode);

        var loginBody = await loginResp.Content.ReadFromJsonAsync<ApiResponse<AuthPublicResponse>>();
        Assert.NotNull(loginBody?.Data);
        Assert.Contains("Super Admin", loginBody!.Data!.User.Roles);

        client.DefaultRequestHeaders.Authorization =
            new AuthenticationHeaderValue("Bearer", loginBody.Data.AccessToken);

        var meResp = await client.GetAsync("/api/v1/auth/me");
        Assert.Equal(HttpStatusCode.OK, meResp.StatusCode);

        var refreshResp = await client.PostAsync("/api/v1/auth/refresh", null);
        Assert.Equal(HttpStatusCode.OK, refreshResp.StatusCode);

        var logoutResp = await client.PostAsync("/api/v1/auth/logout", null);
        Assert.Equal(HttpStatusCode.OK, logoutResp.StatusCode);

        // Calling refresh without a cookie clears hint cookie and returns 401 cleanly
        var unauthRefresh = await factory.CreateClient().PostAsync("/api/v1/auth/refresh", null);
        Assert.Equal(HttpStatusCode.Unauthorized, unauthRefresh.StatusCode);
    }

    [Fact]
    public async Task AllAdminAndPublicGetEndpoints_ReturnOk_WithSeededData()
    {
        await factory.SeedAsync();
        var client = factory.CreateClient(new WebApplicationFactoryClientOptions { HandleCookies = true });

        var loginResp = await client.PostAsJsonAsync("/api/v1/auth/login",
            new LoginRequest("superadmin@travelinkedd.com", "Super@Admin123"));
        Assert.Equal(HttpStatusCode.OK, loginResp.StatusCode);
        var loginBody = (await loginResp.Content.ReadFromJsonAsync<ApiResponse<AuthPublicResponse>>())!.Data!;
        client.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", loginBody.AccessToken);

        var endpoints = new[]
        {
            "/api/v1/auth/me",
            "/api/v1/auth/sessions",
            "/api/v1/dashboard/summary",
            "/api/v1/dashboard/search?q=ladakh",
            "/api/v1/users",
            "/api/v1/roles",
            "/api/v1/permissions",
            "/api/v1/destinations",
            "/api/v1/expedition-categories",
            "/api/v1/expeditions",
            "/api/v1/departures",
            "/api/v1/customers",
            "/api/v1/enquiries",
            "/api/v1/bookings",
            "/api/v1/pricing/rules",
            "/api/v1/coupons",
            "/api/v1/payments",
            "/api/v1/refunds",
            "/api/v1/invoices",
            "/api/v1/finance/summary",
            "/api/v1/cms",
            "/api/v1/media",
            "/api/v1/notifications/templates",
            "/api/v1/notifications/history",
            "/api/v1/team",
            "/api/v1/reports/booking-performance",
            "/api/v1/reports/departure-occupancy",
            "/api/v1/reports/enquiry-conversion",
            "/api/v1/reports/refunds",
            "/api/v1/audit-logs",
            "/api/v1/settings",
            "/api/v1/public/destinations",
            "/api/v1/public/expeditions",
            "/api/v1/public/upcoming-tours",
            "/api/v1/public/cms/Faq",
            "/api/v1/public/cms/Testimonial",
            "/api/v1/public/cms/Blog",
            "/api/v1/public/site-config"
        };

        foreach (var path in endpoints)
        {
            var resp = await client.GetAsync(path);
            Assert.True(resp.StatusCode == HttpStatusCode.OK, $"Expected 200 OK for '{path}', got {(int)resp.StatusCode} ({resp.StatusCode}): {await resp.Content.ReadAsStringAsync()}");
        }
    }
}
