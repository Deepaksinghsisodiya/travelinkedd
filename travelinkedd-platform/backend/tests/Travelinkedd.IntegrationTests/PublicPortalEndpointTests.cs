using System.Net;
using System.Net.Http.Json;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using Travelinkedd.Application.Common.Models;
using Travelinkedd.Application.Public;
using Travelinkedd.Persistence;

namespace Travelinkedd.IntegrationTests;

public sealed class PublicPortalEndpointTests(TravelinkeddApiFactory factory) : IClassFixture<TravelinkeddApiFactory>
{
    [Fact]
    public async Task PublicCatalog_ReturnsOnlyPublishedItems_AndSupportsNextJsAliases()
    {
        await factory.SeedAsync();
        var client = factory.CreateClient();

        var expsRes = await client.GetFromJsonAsync<ApiResponse<IReadOnlyCollection<PublicExpeditionSummaryDto>>>("/api/v1/public/expeditions");
        Assert.NotNull(expsRes?.Data);
        // Draft expedition (North Thailand) must NOT be exposed publicly
        Assert.DoesNotContain(expsRes!.Data!, e => e.Slug == "north-thailand-motorcycle-expedition");
        Assert.Contains(expsRes.Data, e => e.Slug == "kyrgyzstan-self-drive-expedition");

        // Next.js canonical slug alias resolves seamlessly with rich highlights/inclusions/exclusions & terrain/weather/meals
        var kyrgyz = await client.GetFromJsonAsync<ApiResponse<PublicExpeditionDetailDto>>("/api/v1/public/expeditions/kyrgyzstan-winter-4x4-expedition");
        Assert.NotNull(kyrgyz?.Data);
        Assert.Equal(9, kyrgyz!.Data!.Itinerary.Count);
        Assert.NotEmpty(kyrgyz.Data.Highlights ?? []);
        Assert.NotEmpty(kyrgyz.Data.Inclusions ?? []);
        Assert.False(string.IsNullOrWhiteSpace(kyrgyz.Data.Terrain));
        Assert.False(string.IsNullOrWhiteSpace(kyrgyz.Data.MealsInfo));
        Assert.Contains(kyrgyz.Data.Departures, d => d.AvailableSeats >= 1);

        // Multi-category filtering returns dual Moto/4WD expeditions (Spiti shows up under Motorcycle as well as 4WD)
        var motoExps = await client.GetFromJsonAsync<ApiResponse<IReadOnlyCollection<PublicExpeditionSummaryDto>>>("/api/v1/public/expeditions?category=motorcycle");
        Assert.Contains(motoExps!.Data!, e => e.Slug == "spiti-valley-motorcycle-expedition");

        // Categories endpoint
        var cats = await client.GetFromJsonAsync<ApiResponse<IReadOnlyCollection<PublicCategoryDto>>>("/api/v1/public/categories");
        Assert.NotEmpty(cats!.Data!);

        // Published Destinations (including Rajasthan & Kerala), FAQs, Testimonials, Blogs & SiteConfig exposed cleanly
        var dests = await client.GetFromJsonAsync<ApiResponse<IReadOnlyCollection<PublicDestinationDto>>>("/api/v1/public/destinations");
        Assert.Contains(dests!.Data!, d => d.Slug == "kyrgyzstan");
        Assert.Contains(dests.Data!, d => d.Slug == "rajasthan");
        Assert.Contains(dests.Data!, d => d.Slug == "kerala");

        var faqs = await client.GetFromJsonAsync<ApiResponse<IReadOnlyCollection<PublicCmsEntryDto>>>("/api/v1/public/cms/Faq");
        Assert.Equal(10, faqs!.Data!.Count);

        var testimonials = await client.GetFromJsonAsync<ApiResponse<IReadOnlyCollection<PublicCmsEntryDto>>>("/api/v1/public/cms/Testimonial");
        Assert.Equal(7, testimonials!.Data!.Count);

        var blogs = await client.GetFromJsonAsync<ApiResponse<IReadOnlyCollection<PublicCmsEntryDto>>>("/api/v1/public/cms/Blog");
        Assert.Equal(4, blogs!.Data!.Count);

        var siteConfig = await client.GetFromJsonAsync<ApiResponse<PublicSiteConfigDto>>("/api/v1/public/site-config");
        Assert.NotNull(siteConfig?.Data);
        Assert.Equal("Travelinkedd", siteConfig!.Data!.Settings["BrandName"]);
        Assert.Equal(7, siteConfig.Data.Associates.Count);
        Assert.Contains(siteConfig.Data.Sections, s => s.Slug == "home-story-strip");
        Assert.Contains(siteConfig.Data.Sections, s => s.Slug == "home-inbound-tours");
        Assert.Contains(siteConfig.Data.Sections, s => s.Slug == "home-glimpse-deck");
        Assert.Contains(siteConfig.Data.Sections, s => s.Slug == "home-travel-memories");
        Assert.True(siteConfig.Data.Legal.Count >= 3);
    }

    [Fact]
    public async Task PublicEnquiry_BookingSeatHold_And_Newsletter_PersistCorrectly()
    {
        await factory.SeedAsync();
        var client = factory.CreateClient();

        // 1. Public Enquiry
        var enqEmail = $"pub.{Guid.NewGuid():N}@example.com";
        var enqRes = await client.PostAsJsonAsync("/api/v1/public/enquiries", new PublicEnquiryRequest(
            "Kabir Sen", enqEmail, "+919800001122", "India",
            "ladakh-expedition", "Ladakh Expedition", 2, 0, "Planning July batch with twin rooms."));
        Assert.Equal(HttpStatusCode.Created, enqRes.StatusCode);
        var enqBody = (await enqRes.Content.ReadFromJsonAsync<ApiResponse<PublicSubmissionResponse>>())!.Data!;
        Assert.Equal("enquiry_received", enqBody.Kind);
        Assert.StartsWith("ENQ-", enqBody.Reference);

        // 2. Public Booking Request WITH selected live departure -> reserves seats atomically as AwaitingPayment
        var upcoming = await client.GetFromJsonAsync<ApiResponse<IReadOnlyCollection<PublicUpcomingTourDto>>>("/api/v1/public/upcoming-tours");
        var kyrgyzDep = upcoming!.Data!.First(u => u.ExpeditionSlug == "kyrgyzstan-self-drive-expedition");
        var initialAvail = kyrgyzDep.AvailableSeats;

        var bookRes = await client.PostAsJsonAsync("/api/v1/public/bookings/request", new PublicBookingRequest(
            "kyrgyzstan-winter-4x4-expedition", kyrgyzDep.DepartureId, null, 2, 0,
            "Twin Sharing", "Rental 4x4 SUV", "Devika Rao", $"devika.{Guid.NewGuid():N}@example.com",
            "India", "+919811223344", "Vegetarian", "Prefer snow chains"));
        Assert.Equal(HttpStatusCode.Created, bookRes.StatusCode);
        var bookBody = (await bookRes.Content.ReadFromJsonAsync<ApiResponse<PublicSubmissionResponse>>())!.Data!;
        Assert.Equal("seat_hold_pending_verification", bookBody.Kind);
        Assert.StartsWith("TLK-", bookBody.Reference);

        var updatedDetail = await client.GetFromJsonAsync<ApiResponse<PublicExpeditionDetailDto>>("/api/v1/public/expeditions/kyrgyzstan-winter-4x4-expedition");
        var updatedDep = updatedDetail!.Data!.Departures.First(d => d.Id == kyrgyzDep.DepartureId);
        Assert.Equal(initialAvail - 2, updatedDep.AvailableSeats);

        // 3. Newsletter subscription persists consent
        var newsEmail = $"news.{Guid.NewGuid():N}@example.com";
        var newsRes = await client.PostAsJsonAsync("/api/v1/public/newsletter", new PublicNewsletterRequest(newsEmail));
        Assert.Equal(HttpStatusCode.OK, newsRes.StatusCode);

        using var scope = factory.Services.CreateScope();
        var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
        var sub = await db.Customers.AsNoTracking().FirstOrDefaultAsync(c => c.Email == newsEmail);
        Assert.NotNull(sub);
        Assert.NotNull(sub!.ConsentRecordedAtUtc);
    }

    [Fact]
    public async Task PublicMediaEndpoint_ServesPublicAssets_And_BlocksPrivateFiles()
    {
        await factory.SeedAsync();
        using var scope = factory.Services.CreateScope();
        var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
        var storage = scope.ServiceProvider.GetRequiredService<Travelinkedd.Application.Common.Interfaces.IObjectStorageService>();

        var pubBytes = "public-image-bytes"u8.ToArray();
        var privBytes = "private-passport-bytes"u8.ToArray();
        await storage.SaveObjectAsync("public/test/banner.png", new MemoryStream(pubBytes), CancellationToken.None);
        await storage.SaveObjectAsync("private/test/passport.png", new MemoryStream(privBytes), CancellationToken.None);

        var pubEntity = new Travelinkedd.Domain.Entities.Cms.MediaFile
        {
            FileName = "banner.png",
            StorageKey = "public/test/banner.png",
            ContentType = "image/png",
            SizeBytes = pubBytes.Length,
            Sha256Hash = Guid.NewGuid().ToString("N"),
            IsPrivate = false
        };
        var privEntity = new Travelinkedd.Domain.Entities.Cms.MediaFile
        {
            FileName = "passport.png",
            StorageKey = "private/test/passport.png",
            ContentType = "image/png",
            SizeBytes = privBytes.Length,
            Sha256Hash = Guid.NewGuid().ToString("N"),
            IsPrivate = true
        };
        db.MediaFiles.AddRange(pubEntity, privEntity);
        await db.SaveChangesAsync();

        var client = factory.CreateClient();
        var okResp = await client.GetAsync($"/api/v1/public/media/{pubEntity.Id}");
        Assert.Equal(HttpStatusCode.OK, okResp.StatusCode);

        var blockedResp = await client.GetAsync($"/api/v1/public/media/{privEntity.Id}");
        Assert.Equal(HttpStatusCode.NotFound, blockedResp.StatusCode);
    }
}
