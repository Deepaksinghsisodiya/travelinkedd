using System.Net;
using System.Net.Http.Headers;
using System.Net.Http.Json;
using Travelinkedd.Application.Auth.DTOs;
using Travelinkedd.Application.Catalog;
using Travelinkedd.Application.Common.Models;
using Travelinkedd.Application.Users;
using Travelinkedd.Domain.Enums;

namespace Travelinkedd.IntegrationTests;

public sealed class CatalogAndUsersEndpointTests(TravelinkeddApiFactory factory) : IClassFixture<TravelinkeddApiFactory>
{
    private async Task<HttpClient> AuthenticateAsSuperAdminAsync()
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
    public async Task SeededCatalog_ReturnsVerifiedExpeditionsAndDepartures()
    {
        var client = await AuthenticateAsSuperAdminAsync();

        var expResp = await client.GetAsync("/api/v1/expeditions");
        Assert.Equal(HttpStatusCode.OK, expResp.StatusCode);
        var expBody = await expResp.Content.ReadFromJsonAsync<ApiResponse<IReadOnlyCollection<ExpeditionDto>>>();
        Assert.NotNull(expBody?.Data);
        Assert.True(expBody!.Data!.Count >= 12);

        var depResp = await client.GetAsync("/api/v1/departures");
        Assert.Equal(HttpStatusCode.OK, depResp.StatusCode);
        var depBody = await depResp.Content.ReadFromJsonAsync<ApiResponse<IReadOnlyCollection<DepartureDto>>>();
        Assert.NotNull(depBody?.Data);
        Assert.Contains(depBody!.Data!, d => d.MaxCapacity == 6);
    }

    [Fact]
    public async Task SalesExecutive_CannotAccessUsersOrMutateDestinations_ReturnsForbidden()
    {
        var adminClient = await AuthenticateAsSuperAdminAsync();

        var rolesResp = await adminClient.GetFromJsonAsync<ApiResponse<IReadOnlyCollection<RoleDto>>>("/api/v1/roles");
        var salesRole = rolesResp!.Data!.First(r => r.Name == "Sales Executive");

        var email = $"sales.{Guid.NewGuid():N}@travelinkedd.com";
        var createUserResp = await adminClient.PostAsJsonAsync("/api/v1/users",
            new CreateUserRequest("Sales Agent", email, null, "Sales@Pass1234", [salesRole.Id]));
        Assert.Equal(HttpStatusCode.Created, createUserResp.StatusCode);

        var salesClient = factory.CreateClient();
        var loginResp = await salesClient.PostAsJsonAsync("/api/v1/auth/login", new LoginRequest(email, "Sales@Pass1234"));
        loginResp.EnsureSuccessStatusCode();
        var loginBody = await loginResp.Content.ReadFromJsonAsync<ApiResponse<AuthPublicResponse>>();
        salesClient.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", loginBody!.Data!.AccessToken);

        var forbiddenUsers = await salesClient.GetAsync("/api/v1/users");
        Assert.Equal(HttpStatusCode.Forbidden, forbiddenUsers.StatusCode);

        var forbiddenCreateDest = await salesClient.PostAsJsonAsync("/api/v1/destinations",
            new UpsertDestinationRequest("Forbidden", $"forb-{Guid.NewGuid():N}", "India", null, null, null, null, null, DifficultyLevel.Easy, null, null, null, null, null, PublicationStatus.Draft, false));
        Assert.Equal(HttpStatusCode.Forbidden, forbiddenCreateDest.StatusCode);
    }

    [Fact]
    public async Task SuperAdmin_CanCreateDestinationExpeditionItineraryAndDeparture()
    {
        var client = await AuthenticateAsSuperAdminAsync();

        var slugSuffix = Guid.NewGuid().ToString("N")[..6];
        var destResp = await client.PostAsJsonAsync("/api/v1/destinations",
            new UpsertDestinationRequest(
                $"Kinnaur {slugSuffix}", $"kinnaur-{slugSuffix}", "India", "Himachal",
                "High Himalayan borderlands", null, null, "Autumn",
                DifficultyLevel.Challenging, null, "6 Days", null, null, null, PublicationStatus.Published, false));
        Assert.Equal(HttpStatusCode.Created, destResp.StatusCode);
        var dest = (await destResp.Content.ReadFromJsonAsync<ApiResponse<DestinationDto>>())!.Data!;

        var catsResp = await client.GetFromJsonAsync<ApiResponse<IReadOnlyCollection<CategoryDto>>>("/api/v1/expedition-categories");
        var catId = catsResp!.Data!.First().Id;

        var expResp = await client.PostAsJsonAsync("/api/v1/expeditions",
            new UpsertExpeditionRequest(
                $"Kinnaur Loop {slugSuffix}", $"kinnaur-loop-{slugSuffix}", catId, dest.Id,
                "Test expedition", null, null, 6, 5, 700, DifficultyLevel.Challenging,
                "Shimla", "Shimla", "October", 2, 10, null, "INR", true, null, null, null, null, PublicationStatus.Draft));
        Assert.Equal(HttpStatusCode.Created, expResp.StatusCode);
        var exp = (await expResp.Content.ReadFromJsonAsync<ApiResponse<ExpeditionDto>>())!.Data!;

        var dayResp = await client.PostAsJsonAsync($"/api/v1/expeditions/{exp.Id}/itineraries",
            new UpsertItineraryDayRequest(1, "Shimla to Sarahan", "Mountain ridge ride", "Shimla", "Sarahan", 170, "6h", null, null, null, null));
        Assert.Equal(HttpStatusCode.Created, dayResp.StatusCode);

        var depResp = await client.PostAsJsonAsync("/api/v1/departures",
            new UpsertDepartureRequest(
                exp.Id, $"Oct {slugSuffix}",
                new DateTime(2027, 10, 10, 0, 0, 0, DateTimeKind.Utc),
                new DateTime(2027, 10, 16, 0, 0, 0, DateTimeKind.Utc),
                null, 8, 2, null, "INR", DepartureStatus.Scheduled, "Test departure"));
        Assert.Equal(HttpStatusCode.Created, depResp.StatusCode);
    }
}
