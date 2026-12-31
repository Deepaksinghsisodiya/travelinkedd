using System.Text.Json;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Travelinkedd.Application.Common.Interfaces;
using Travelinkedd.Application.Common.Security;
using Travelinkedd.Domain.Entities.Catalog;
using Travelinkedd.Domain.Entities.Cms;
using Travelinkedd.Domain.Entities.Identity;
using Travelinkedd.Domain.Entities.Operations;
using Travelinkedd.Domain.Entities.System;
using Travelinkedd.Domain.Enums;

namespace Travelinkedd.Persistence.Seed;

public static class DatabaseSeeder
{
    public static async Task SeedAsync(
        AppDbContext db,
        IPasswordHasher passwordHasher,
        IConfiguration configuration,
        CancellationToken cancellationToken = default)
    {
        // 1. Seed Permissions
        var existingPermissions = await db.Permissions.ToDictionaryAsync(p => p.Code, cancellationToken);
        foreach (var (code, module, description) in PermissionCodes.All)
        {
            if (!existingPermissions.ContainsKey(code))
            {
                var perm = new Permission { Code = code, Module = module, Description = description };
                db.Permissions.Add(perm);
                existingPermissions[code] = perm;
            }
        }
        await db.SaveChangesAsync(cancellationToken);

        // 2. Seed Roles and RolePermissions
        var roleDefinitions = new Dictionary<string, (string Desc, string[] Permissions)>
        {
            [RoleNames.SuperAdmin] = ("Full system authority", PermissionCodes.All.Select(p => p.Code).ToArray()),
            [RoleNames.Admin] = ("Full business & user operations", PermissionCodes.All.Where(p => p.Code != PermissionCodes.RolesManage && p.Code != PermissionCodes.SettingsManage).Select(p => p.Code).ToArray()),
            [RoleNames.OperationsManager] = ("Departures, manifests, vehicles & operational checklists", [PermissionCodes.DashboardView, PermissionCodes.ExpeditionsView, PermissionCodes.DeparturesManage, PermissionCodes.BookingsView, PermissionCodes.BookingsUpdate, PermissionCodes.CustomersView, PermissionCodes.DocumentsVerify, PermissionCodes.OperationsManage, PermissionCodes.ReportsExport]),
            [RoleNames.BookingManager] = ("Booking lifecycle, seat reservations & customer intake", [PermissionCodes.DashboardView, PermissionCodes.ExpeditionsView, PermissionCodes.BookingsView, PermissionCodes.BookingsCreate, PermissionCodes.BookingsUpdate, PermissionCodes.BookingsCancel, PermissionCodes.CustomersView, PermissionCodes.CustomersExport, PermissionCodes.EnquiriesManage, PermissionCodes.PaymentsView, PermissionCodes.DocumentsVerify, PermissionCodes.ReportsExport]),
            [RoleNames.SalesExecutive] = ("CRM enquiries, follow-ups & lead conversion", [PermissionCodes.DashboardView, PermissionCodes.ExpeditionsView, PermissionCodes.BookingsView, PermissionCodes.BookingsCreate, PermissionCodes.CustomersView, PermissionCodes.EnquiriesManage]),
            [RoleNames.ContentManager] = ("Destinations, expeditions, itineraries, CMS & media", [PermissionCodes.DashboardView, PermissionCodes.DestinationsManage, PermissionCodes.ExpeditionsView, PermissionCodes.ExpeditionsCreate, PermissionCodes.ExpeditionsUpdate, PermissionCodes.CmsPublish]),
            [RoleNames.FinanceManager] = ("Pricing, coupons, payments, refunds & financial reports", [PermissionCodes.DashboardView, PermissionCodes.ExpeditionsView, PermissionCodes.BookingsView, PermissionCodes.BookingsCancel, PermissionCodes.CustomersView, PermissionCodes.CustomersExport, PermissionCodes.PricingManage, PermissionCodes.PaymentsView, PermissionCodes.PaymentsRecord, PermissionCodes.RefundsApprove, PermissionCodes.ReportsExport, PermissionCodes.AuditLogsView]),
            [RoleNames.ExpeditionLeader] = ("Scoped departure manifests & checklists", [PermissionCodes.DashboardView, PermissionCodes.ExpeditionsView, PermissionCodes.BookingsView, PermissionCodes.CustomersView, PermissionCodes.OperationsManage])
        };

        var existingRoles = await db.Roles
            .Include(r => r.RolePermissions)
            .ToDictionaryAsync(r => r.Name, cancellationToken);

        foreach (var (roleName, def) in roleDefinitions)
        {
            if (!existingRoles.TryGetValue(roleName, out var role))
            {
                role = new Role { Name = roleName, Description = def.Desc, IsSystemRole = true };
                db.Roles.Add(role);
                existingRoles[roleName] = role;
            }

            var currentPermIds = role.RolePermissions.Select(rp => rp.PermissionId).ToHashSet();
            foreach (var permCode in def.Permissions)
            {
                if (existingPermissions.TryGetValue(permCode, out var perm) && !currentPermIds.Contains(perm.Id))
                {
                    role.RolePermissions.Add(new RolePermission { Role = role, Permission = perm });
                }
            }
        }
        await db.SaveChangesAsync(cancellationToken);

        // 3. Seed Initial Super Admin (from configuration; forces password change on first login)
        var seedEmail = configuration["SeedAdmin:Email"]?.Trim().ToLowerInvariant();
        var seedPassword = configuration["SeedAdmin:Password"];

        if (!string.IsNullOrWhiteSpace(seedEmail) && !string.IsNullOrWhiteSpace(seedPassword))
        {
            var exists = await db.Users.AnyAsync(u => u.Email == seedEmail, cancellationToken);
            if (!exists)
            {
                var requireChange = !string.Equals(configuration["SeedAdmin:RequirePasswordChange"], "false", StringComparison.OrdinalIgnoreCase);
                var adminUser = new User
                {
                    FullName = configuration["SeedAdmin:FullName"] ?? "Arpan Dasgupta",
                    Email = seedEmail,
                    PasswordHash = passwordHasher.HashPassword(seedPassword),
                    IsActive = true,
                    MustChangePassword = requireChange
                };
                db.Users.Add(adminUser);
                db.UserRoles.Add(new UserRole { User = adminUser, Role = existingRoles[RoleNames.SuperAdmin] });
                await db.SaveChangesAsync(cancellationToken);
            }
        }

        // 4. Seed Complete Verified Travelinkedd Master Catalog (exact content from travelinkedd.com)
        await SeedCatalogAsync(db, cancellationToken);

        // 5. Seed Complete Verified CMS Pages, Sections, Navigation, Testimonials, FAQs, Dispatches, Associates & Settings
        await SeedCmsAndSettingsAsync(db, cancellationToken);
    }

    private static string J(params string[] items) => JsonSerializer.Serialize(items);

    private static void AddDays(
        ICollection<ItineraryDay> days,
        Expedition exp,
        params (string Title, string Description, string? Start, string? End)[] items)
    {
        for (var i = 0; i < items.Length; i++)
        {
            days.Add(new ItineraryDay
            {
                Expedition = exp,
                DayNumber = i + 1,
                Title = items[i].Title,
                Description = items[i].Description,
                StartingPoint = items[i].Start,
                EndingPoint = items[i].End
            });
        }
    }

    private static async Task SeedCatalogAsync(AppDbContext db, CancellationToken ct)
    {
        if (await db.ExpeditionCategories.AnyAsync(ct))
        {
            await EnsureCatalogAlignmentAsync(db, ct);
            return;
        }

        var catMoto = new ExpeditionCategory { Name = "Motorcycle Expeditions", Slug = "motorcycle-expeditions", Description = "Curated high-altitude and cross-border Royal Enfield and adventure motorcycle expeditions.", DisplayOrder = 1, IsActive = true };
        var cat4Wd = new ExpeditionCategory { Name = "4WD / AWD Self-Drive Expeditions", Slug = "4wd-awd-expeditions", Description = "Guided 4x4 & AWD self-drive overland expeditions across extreme terrain.", DisplayOrder = 2, IsActive = true };
        var catGuided = new ExpeditionCategory { Name = "Guided Himalayan Expeditions", Slug = "guided-himalayan-expeditions", Description = "Lead-and-chase supported expeditions across Ladakh, Spiti, Zanskar, Sikkim, Nepal, Bhutan, and Tibet.", DisplayOrder = 3, IsActive = true };
        var catIntl = new ExpeditionCategory { Name = "International Adventure Tours", Slug = "international-adventure-tours", Description = "Cross-border riding and driving odysseys across Kyrgyzstan, Mongolia, Nepal, Bhutan, Tibet, and North Thailand.", DisplayOrder = 4, IsActive = true };
        var catLuxury = new ExpeditionCategory { Name = "Luxury Adventure Experiences", Slug = "luxury-adventure-experiences", Description = "Boutique, heritage, and 4/5-star stays paired with extreme adventure routes.", DisplayOrder = 5, IsActive = true };
        var catPrivate = new ExpeditionCategory { Name = "Private & Custom Expeditions", Slug = "private-expeditions", Description = "Bespoke private departures curated around rider and traveller preferences.", DisplayOrder = 6, IsActive = true };

        db.ExpeditionCategories.AddRange(catMoto, cat4Wd, catGuided, catIntl, catLuxury, catPrivate);

        var destLadakh = new Destination
        {
            Name = "Ladakh", Slug = "ladakh", Country = "India", Region = "Ladakh UT",
            ShortDescription = "The Land of High Passes — Khardung La, Pangong Tso & Nubra Valley.",
            FullDescription = "India is Travelinkedd’s home ground—spanning extreme high-altitude Himalayan passes in Ladakh alongside royal heritage drives in Rajasthan and lush coastal journeys in Kerala.",
            FeaturedImageUrl = "/images/expeditions/ladakh.jpg",
            GalleryJson = J("/images/expeditions/ladakh.jpg", "/images/expeditions/khardungla.jpg", "/images/expeditions/pangong.jpg", "/images/expeditions/magnetic-hill.jpg"),
            HighlightsJson = J("Ladakh & Khardung La high-pass circuits", "Pangong Tso & Nubra Valley", "Best-in-class accommodations in Delhi & Ladakh"),
            ClimateInfo = "Max 21°C / 70°F, Min 10°C / 50°F, Crisp & Dry", DurationSummary = "11D/10N & 12D/11N", BestSeason = "May–October", Difficulty = DifficultyLevel.Moderate, Status = PublicationStatus.Published, IsFeatured = true
        };
        var destSpiti = new Destination
        {
            Name = "Spiti Valley", Slug = "spiti-valley", Country = "India", Region = "Himachal Pradesh",
            ShortDescription = "Middle Land of Himachal — Winter Snow Leopard Edition & Summer Circuits.",
            FullDescription = "Spiti Valley—literally The Middle Land between India and Tibet—offers ancient monasteries like Key and Tabo, high-altitude villages like Kibber, and unforgettable winter 4x4 challenges.",
            FeaturedImageUrl = "/images/expeditions/spiti-drone.jpg",
            GalleryJson = J("/images/expeditions/spiti-drone.jpg", "/images/expeditions/spiti-drone-2.jpg", "/images/gallery/exp-5.webp"),
            HighlightsJson = J("Winter Spiti Valley Snow Leopard Zones", "Key & Tabo Monasteries", "Langza, Komic & Hikkim"),
            BestSeason = "January–March (Winter) & May–October (Summer)", DurationSummary = "9 Days / 8 Nights", Difficulty = DifficultyLevel.Challenging, Status = PublicationStatus.Published, IsFeatured = true
        };
        var destZanskar = new Destination
        {
            Name = "Zanskar", Slug = "zanskar", Country = "India", Region = "Ladakh UT",
            ShortDescription = "Cold-weather overland & high-pass adventure into the remote Zanskar Valley.",
            FullDescription = "Zanskar remains one of the most dramatic, isolated valleys in the Indian Himalayas, demanding meticulous route planning, rig readiness, and experienced mountain leadership.",
            FeaturedImageUrl = "/images/expeditions/zanskar-full.jpg",
            GalleryJson = J("/images/expeditions/zanskar-full.jpg", "/images/expeditions/khardungla.jpg", "/images/expeditions/magnetic-hill.jpg"),
            HighlightsJson = J("Winter-prepped 4x4 rigs & buffer days", "Offline maps & convoy comms"),
            BestSeason = "Last Week of March (Cold-Weather Transition)", DurationSummary = "9 Days / 8 Nights", Difficulty = DifficultyLevel.Extreme, Status = PublicationStatus.Published, IsFeatured = true
        };
        var destSikkim = new Destination
        {
            Name = "Sikkim", Slug = "sikkim", Country = "India", Region = "North & East Sikkim",
            ShortDescription = "Helicopter arrival in Gangtok & high-altitude East & North Sikkim passes.",
            FullDescription = "Tucked between Nepal, Bhutan, and Tibet, Sikkim offers dramatic elevation shifts from lush cloud forests to sacred glacial lakes near the Indo-Tibetan frontier.",
            FeaturedImageUrl = "/images/expeditions/sikkim-full.jpg",
            GalleryJson = J("/images/expeditions/sikkim-full.jpg", "/images/hero/himalaya-trek.jpg", "/images/gallery/exp-1.webp"),
            HighlightsJson = J("Bagdogra-Gangtok Helicopter Transfer", "Tsomgo Lake, Nathula Pass & Zuluk", "Gurudongmar Lake & Yumthang Valley"),
            BestSeason = "January–May & October–December", DurationSummary = "8 Days / 7 Nights", Difficulty = DifficultyLevel.Challenging, Status = PublicationStatus.Published, IsFeatured = true
        };
        var destMustang = new Destination
        {
            Name = "Upper Mustang", Slug = "upper-mustang", Country = "Nepal", Region = "Mustang",
            ShortDescription = "The Forbidden Kingdom of Nepal — Lo Manthang & Annapurna Trails.",
            FullDescription = "Once a restricted Tibetan kingdom, Upper Mustang preserves centuries-old cave monasteries, red-rock canyons, and dramatic views of Annapurna and Dhaulagiri.",
            FeaturedImageUrl = "/images/expeditions/mustang-real.jpg",
            GalleryJson = J("/images/expeditions/mustang-real.jpg", "/images/expeditions/upper-mustang.jpg", "/images/expeditions/mustang-wide.jpg", "/images/expeditions/nepal-aerial.jpg"),
            HighlightsJson = J("Walled medieval city of Lo Manthang", "Kali Gandaki gorge, Jomsom & Muktinath"),
            BestSeason = "March–May & September–November", DurationSummary = "9–12 Days", Difficulty = DifficultyLevel.Challenging, Status = PublicationStatus.Published, IsFeatured = true
        };
        var destManang = new Destination
        {
            Name = "Manang", Slug = "manang", Country = "Nepal", Region = "Annapurna Circuit",
            ShortDescription = "Gateway to Thorong La Pass & Tilicho Lake.",
            FullDescription = "Carved along towering cliff walls and roaring waterfalls, the road to Manang is one of Nepal’s most thrilling overland routes.",
            FeaturedImageUrl = "/images/expeditions/manang-real.jpg",
            GalleryJson = J("/images/expeditions/manang-real.jpg", "/images/expeditions/manang.jpg", "/images/expeditions/nepal-aerial.jpg"),
            HighlightsJson = J("982 km Marshyangdi river valley circuit", "Gateway to Thorong La Pass & Tilicho Lake"),
            BestSeason = "March–May & September–November", DurationSummary = "8 Days / 7 Nights", Difficulty = DifficultyLevel.Challenging, Status = PublicationStatus.Published, IsFeatured = false
        };
        var destEbc = new Destination
        {
            Name = "Everest Region", Slug = "everest-region", Country = "Nepal / Tibet", Region = "Trans-Himalayan",
            ShortDescription = "2,749 km Trans-Himalayan Overland Odyssey culminating at Everest Base Camp North.",
            FullDescription = "Few overland journeys rival standing before the North Face of Mount Everest after riding across the roof of the world.",
            FeaturedImageUrl = "/images/expeditions/ebc-real.jpg",
            GalleryJson = J("/images/expeditions/ebc-real.jpg", "/images/hero/himalaya-trek.jpg"),
            HighlightsJson = J("2,749 km trans-Himalayan expedition route", "Rongbuk & Everest Base Camp (North)"),
            BestSeason = "April–June & September–October", DurationSummary = "14–16 Days", Difficulty = DifficultyLevel.Extreme, Status = PublicationStatus.Published, IsFeatured = true
        };
        var destBhutan = new Destination
        {
            Name = "Bhutan", Slug = "bhutan", Country = "Bhutan", Region = "Kingdom of Bhutan",
            ShortDescription = "Monasteries, Dochula Pass & Tiger’s Nest on two or four wheels.",
            FullDescription = "Ride across Bhutan’s pristine mountain highways linking Phuentsholing, Thimphu, Dochula Pass, Punakha, Phobjikha Valley, and Paro with all permits and SDF handled seamlessly.",
            FeaturedImageUrl = "/images/expeditions/bhutan.jpg",
            GalleryJson = J("/images/expeditions/bhutan.jpg", "/images/gallery/exp-2.webp", "/images/gallery/exp-3.webp"),
            HighlightsJson = J("Dochula Pass 108 chortens", "Punakha Dzong & Longest Suspension Bridge", "Hike to Paro Taktsang (Tiger’s Nest)"),
            BestSeason = "January–May & September–November", DurationSummary = "8 Days / 7 Nights (9-Day Option)", Difficulty = DifficultyLevel.Moderate, Status = PublicationStatus.Published, IsFeatured = true
        };
        var destTibet = new Destination
        {
            Name = "Tibet", Slug = "tibet", Country = "Tibet", Region = "Tibetan Plateau",
            ShortDescription = "Lhasa’s Potala Palace, Yamdrok Lake & Everest Base Camp North.",
            FullDescription = "An extraordinary trans-border overland expedition from Nepal onto the Tibetan Plateau, reaching Everest North Base Camp and historic Lhasa with full Chinese/Tibetan permits and oxygen support.",
            FeaturedImageUrl = "/images/hero/banner-4.webp",
            GalleryJson = J("/images/hero/banner-4.webp", "/images/expeditions/tibet-real.jpg", "/images/hero/dsc1903.jpg", "/images/gallery/exp-4.webp"),
            HighlightsJson = J("Everest Base Camp (North Face)", "Potala Palace & Jokhang Temple in Lhasa", "Yamdrok Tso & high Tibetan plateau passes"),
            BestSeason = "April–June & September–October", DurationSummary = "16D/15N (14D Option)", Difficulty = DifficultyLevel.Challenging, Status = PublicationStatus.Published, IsFeatured = true
        };
        var destKyrgyz = new Destination
        {
            Name = "Kyrgyzstan", Slug = "kyrgyzstan", Country = "Kyrgyzstan", Region = "Central Asia",
            ShortDescription = "Winter Toyota 4Runner expeditions, Issyk-Köl & nomadic yurt stays.",
            FullDescription = "Explore the snowy Tian Shan ranges, alpine Issyk-Köl Lake, Altyn-Arashan hot springs, and authentic Kyrgyz yurt culture in our intimate 6-seat 4x4 overland journeys.",
            FeaturedImageUrl = "/images/expeditions/kyrgyzstan-clean.png",
            GalleryJson = J("/images/expeditions/kyrgyzstan-clean.png", "/images/expeditions/kyrgyzstan.jpg", "/images/gallery/deck-2.jpg"),
            HighlightsJson = J("Toyota 4Runner winter self-drive", "Altyn-Arashan thermal hot springs", "Authentic Kyrgyz yurt hospitality"),
            BestSeason = "February (Winter 4x4) & June–September", DurationSummary = "9 Days / 8 Nights", Difficulty = DifficultyLevel.Challenging, Status = PublicationStatus.Published, IsFeatured = true
        };
        var destMongolia = new Destination
        {
            Name = "Mongolia", Slug = "mongolia", Country = "Mongolia", Region = "Steppe & Orkhon Valley",
            ShortDescription = "1,200 km of fence-free steppe, wild horses & ger camps.",
            FullDescription = "Traverse vast open valleys and ancient nomadic trails across Mongolia on motorcycles or 4WD vehicles with full expedition support.",
            FeaturedImageUrl = "/images/expeditions/mongolia-real.jpg",
            GalleryJson = J("/images/expeditions/mongolia-real.jpg", "/images/gallery/exp-8.webp"),
            HighlightsJson = J("Boundless off-road steppe riding", "Traditional nomadic ger camp stays", "Full local guide & mechanical backup"),
            BestSeason = "June–September", DurationSummary = "11 Days / 10 Nights", Difficulty = DifficultyLevel.Challenging, Status = PublicationStatus.Published, IsFeatured = true
        };
        var destRajasthan = new Destination
        {
            Name = "Rajasthan", Slug = "rajasthan", Country = "India", Region = "North India",
            ShortDescription = "Epitome of Heritage — Ranthambore safaris, palaces & desert drives.",
            FullDescription = "Journey through Rajasthan’s royal forts, Thar Desert dunes, and Ranthambore tiger country in curated heritage 4x4 and motorcycle convoys.",
            FeaturedImageUrl = "/images/expeditions/rajasthan-full.jpg",
            GalleryJson = J("/images/expeditions/rajasthan-full.jpg", "/images/expeditions/rajasthan.jpg"),
            HighlightsJson = J("Heritage palaces & desert camps", "Ranthambore National Park safaris", "Tailor-made private & group drives"),
            BestSeason = "October–March", DurationSummary = "7–10 Days (Customisable)", Difficulty = DifficultyLevel.Moderate, Status = PublicationStatus.Published, IsFeatured = false
        };
        var destKerala = new Destination
        {
            Name = "Kerala", Slug = "kerala", Country = "India", Region = "South India",
            ShortDescription = "God’s Own Country — Munnar misty plantations, backwaters & Western Ghats.",
            FullDescription = "Drive or ride through misty tea gardens in Munnar, lush Western Ghats ghats, and serene coastal backwaters across Kerala.",
            FeaturedImageUrl = "/images/destinations/kerala-munnar.jpg",
            GalleryJson = J("/images/destinations/kerala-munnar.jpg", "/images/destinations/kerala.jpg"),
            HighlightsJson = J("Munnar tea estates & hill curves", "Spice trails & coastal heritage", "Tailor-made self-drive & boutique stays"),
            BestSeason = "October–March", DurationSummary = "6–9 Days (Customisable)", Difficulty = DifficultyLevel.Moderate, Status = PublicationStatus.Published, IsFeatured = false
        };
        var destThailand = new Destination
        {
            Name = "North Thailand", Slug = "thailand", Country = "Thailand", Region = "Southeast Asia",
            ShortDescription = "Sweeping Mae Hong Son mountain curves & boutique retreats.",
            FullDescription = "A lush, twisty-road motorcycle and overland escape through Chiang Mai, Pai, and the Mae Hong Son Loop.",
            FeaturedImageUrl = "/images/gallery/exp-3.webp",
            GalleryJson = J("/images/gallery/exp-3.webp"),
            HighlightsJson = J("Mae Hong Son curves", "Chiang Mai & Golden Triangle heritage", "Boutique mountain resorts"),
            BestSeason = "November–February", DurationSummary = "8–10 Days (Customisable)", Difficulty = DifficultyLevel.Moderate, Status = PublicationStatus.Draft, IsFeatured = false
        };

        db.Destinations.AddRange(destLadakh, destSpiti, destZanskar, destSikkim, destMustang, destManang, destEbc, destBhutan, destTibet, destKyrgyz, destMongolia, destRajasthan, destKerala, destThailand);

        var expLadakh = new Expedition
        {
            Name = "Ladakh 4x4 & Motorcycle Expedition",
            Slug = "ladakh-motorcycle-expedition",
            Category = catMoto, Destination = destLadakh,
            ShortDescription = "Riding or driving Ladakh is a dream come true for adventure travellers—a test of grit rewarded with Khardung La, Pangong Tso, Magnetic Hill, and timeless Tibetan-Buddhist monasteries.",
            DetailedDescription = "Ladakh’s stark lunar valleys, turquoise high-altitude lakes, and iconic mountain passes make it one of the world’s premier overland circuits.",
            HeroImageUrl = "/images/expeditions/ladakh.jpg",
            GalleryJson = J("/images/expeditions/ladakh.jpg", "/images/expeditions/khardungla.jpg", "/images/expeditions/pangong.jpg", "/images/expeditions/magnetic-hill.jpg"),
            ImportantInfo = J("Cross Khardung La and iconic Himalayan passes", "Camp and stay beside Pangong Tso’s changing waters", "Best-in-class accommodations in Delhi & Ladakh (Single or Double occupancy)", "Chase vehicle with mechanic, tools, spare parts & first-aid"),
            InclusionsJson = J("All Inner Line entry fees and permits", "Chase vehicle with mechanic, tools & spare parts", "English-speaking expedition guide & first-aid support", "Best-class accommodation & all meals"),
            ExclusionsJson = J("Domestic flights", "Personal riding gear & travel insurance", "Personal expenses"),
            DurationDays = 11, DurationNights = 10, DistanceKm = 1200, Difficulty = DifficultyLevel.Moderate, BestSeason = "May – September",
            IsPriceOnRequest = true, Currency = "INR",
            AccommodationInfo = "Single or double occupancy, best-class accommodations in Delhi and Ladakh.",
            TransportationInfo = "All meals included; chase vehicle with mechanic, tools, spare parts & first-aid support.",
            Status = PublicationStatus.Published
        };

        var expSpiti = new Expedition
        {
            Name = "Spiti Valley 4x4 & Motorcycle Expedition",
            Slug = "spiti-valley-motorcycle-expedition",
            Category = cat4Wd, Destination = destSpiti,
            ShortDescription = "Navigate Spiti Valley’s raw cliffside highways and winter snow tracks—with wildlife sanctuary permits, snow leopard sighting zones, and full 4WD backup support.",
            DetailedDescription = "Spiti Valley—literally The Middle Land between India and Tibet—offers ancient monasteries like Key and Tabo, high-altitude villages like Kibber, and unforgettable winter 4x4 challenges.",
            HeroImageUrl = "/images/expeditions/spiti-drone.jpg",
            GalleryJson = J("/images/expeditions/spiti-drone.jpg", "/images/expeditions/spiti-drone-2.jpg", "/images/gallery/exp-5.webp"),
            ImportantInfo = J("Wildlife Sanctuary entries & Snow Leopard sighting zones", "Lead/Backup 4WD vehicle with experienced guide", "All meals, tea, coffee, cold drinks & group trail snacks", "Smart winter/summer route prep with buffer days & convoy comms"),
            InclusionsJson = J("Wildlife Sanctuary entries, permits & fees", "Lead/Backup 4WD vehicle with guide & mechanic", "All accommodations on twin-sharing basis & all meals"),
            ExclusionsJson = J("Travel to/from starting point", "Personal gear & insurance", "Personal expenses"),
            DurationDays = 9, DurationNights = 8, Difficulty = DifficultyLevel.Challenging, BestSeason = "Winter & Summer Batches",
            IsPriceOnRequest = true, Currency = "INR",
            AccommodationInfo = "Best-available regional hotels and boutique homestays on twin-sharing basis.",
            TransportationInfo = "Lead/Backup 4WD vehicle with guide & mechanic",
            Status = PublicationStatus.Published
        };

        var expZanskar = new Expedition
        {
            Name = "Zanskar 4WD & Motorcycle Expedition",
            Slug = "zanskar-expedition",
            Category = cat4Wd, Destination = destZanskar,
            ShortDescription = "Engineered for serious overland drivers and riders—our cold-weather Zanskar expedition features winter-prepped rigs, buffer weather days, offline comms, and full convoy support.",
            DetailedDescription = "Zanskar remains one of the most dramatic, isolated valleys in the Indian Himalayas, demanding meticulous route planning, rig readiness, and experienced mountain leadership.",
            HeroImageUrl = "/images/expeditions/zanskar-full.jpg",
            GalleryJson = J("/images/expeditions/zanskar-full.jpg", "/images/expeditions/khardungla.jpg", "/images/expeditions/magnetic-hill.jpg"),
            ImportantInfo = J("Route & weather windows with buffer days for high-pass conditions", "Winter-ready 4x4 rigs, traction gear & cold-rated fluids", "Offline maps, convoy comms & backup stays", "Hot chai stops, golden-hour photography & zero panic"),
            InclusionsJson = J("Lead & sweep 4WD support with recovery gear", "Experienced expedition leader & mechanic support", "Emergency oxygen & first-aid kit", "Accommodation & meals as per itinerary"),
            ExclusionsJson = J("Personal winter riding/driving apparel", "Fuel/vehicle rental unless specified in custom quote", "Personal insurance"),
            DurationDays = 9, DurationNights = 8, Difficulty = DifficultyLevel.Extreme, BestSeason = "Last Week of March 2027",
            IsPriceOnRequest = true, Currency = "INR",
            AccommodationInfo = "Best-in-class mountain lodges and heated homestays available in the region.",
            TransportationInfo = "Lead & sweep 4WD support with recovery gear, oxygen & mechanic",
            Status = PublicationStatus.Published
        };

        var expSikkim = new Expedition
        {
            Name = "Sikkim Luxury Motorcycle Expedition",
            Slug = "sikkim-motorcycle-expedition",
            Category = catMoto, Destination = destSikkim,
            ShortDescription = "Experience Sikkim like never before—starting with a helicopter transfer from Bagdogra to Gangtok, riding through Tsomgo Lake, Nathula Pass, Zuluk, Gurudongmar Lake, and Yumthang Valley.",
            DetailedDescription = "Tucked between Nepal, Bhutan, and Tibet, Sikkim offers dramatic elevation shifts from lush cloud forests to sacred glacial lakes near the Indo-Tibetan frontier.",
            HeroImageUrl = "/images/expeditions/sikkim-full.jpg",
            GalleryJson = J("/images/expeditions/sikkim-full.jpg", "/images/hero/himalaya-trek.jpg", "/images/gallery/exp-1.webp"),
            ImportantInfo = J("Helicopter transfer from Bagdogra to Gangtok on Day 1", "East Sikkim circuit: Tsomgo Lake, Nathula Pass, Baba Mandir & Zuluk", "North Sikkim ride to Lachen & sacred Gurudongmar Lake", "Lachung, Yumthang Valley & Zero Point", "Luxury mountain stays & full backup support"),
            InclusionsJson = J("Helicopter transfer Bagdogra to Gangtok (subject to weather/aviation clearance)", "Backup support vehicle with mechanic and emergency oxygen", "All restricted area permits for East & North Sikkim", "Twin-sharing luxury accommodation & meals"),
            ExclusionsJson = J("Airfare to/from Bagdogra", "Riding gear & personal insurance", "Personal expenses"),
            DurationDays = 8, DurationNights = 7, StartingLocation = "Bagdogra / Gangtok", EndingLocation = "Gangtok / Bagdogra",
            Difficulty = DifficultyLevel.Challenging, BestSeason = "January 2027",
            IsPriceOnRequest = true, Currency = "INR",
            AccommodationInfo = "Handpicked luxury hotels and boutique Himalayan retreats on twin-sharing basis.",
            TransportationInfo = "Helicopter transfer Bagdogra to Gangtok + backup support vehicle & emergency oxygen",
            Status = PublicationStatus.Published
        };

        var expMustang = new Expedition
        {
            Name = "Upper Mustang 4x4 & Motorcycle Expedition",
            Slug = "upper-mustang-motorcycle-expedition",
            Category = catMoto, Destination = destMustang,
            ShortDescription = "Journey into the walled medieval kingdom of Lo Manthang in Upper Mustang—featuring Annapurna Conservation Area permits, Nepal customs support, and expert local guides.",
            DetailedDescription = "Once a restricted Tibetan kingdom, Upper Mustang preserves centuries-old cave monasteries, red-rock canyons, and dramatic views of Annapurna and Dhaulagiri.",
            HeroImageUrl = "/images/expeditions/mustang-real.jpg",
            GalleryJson = J("/images/expeditions/mustang-real.jpg", "/images/expeditions/upper-mustang.jpg", "/images/expeditions/mustang-wide.jpg", "/images/expeditions/nepal-aerial.jpg"),
            ImportantInfo = J("Annapurna Conservation Area & Restricted Area permits handled end-to-end", "Nepal Customs, RTO permits & border vehicle registration", "Jomsom, Kagbeni, Muktinath & Lo Manthang", "Backup vehicle with mechanic support throughout"),
            InclusionsJson = J("Annapurna Conservation Area & Upper Mustang permits", "Nepal Customs, RTO permits & vehicle registration fees", "Backup vehicle, licensed local guides & mechanic support"),
            ExclusionsJson = J("Restricted Area Permit fee variations by nationality", "Personal insurance & border fuel", "Personal expenses"),
            DurationDays = 12, DurationNights = 11, Difficulty = DifficultyLevel.Challenging, BestSeason = "Spring & Autumn",
            IsPriceOnRequest = true, Currency = "INR",
            AccommodationInfo = "Boutique lodges in Pokhara and best-available mountain teahouses/lodges in Mustang.",
            TransportationInfo = "Backup vehicle, licensed local guides & Annapurna/customs permit support",
            Status = PublicationStatus.Published
        };

        var expManang = new Expedition
        {
            Name = "Manang 4x4 & Motorcycle Expedition",
            Slug = "manang-motorcycle-expedition",
            Category = catMoto, Destination = destManang,
            ShortDescription = "Ride or drive 982 km through Nepal’s dramatic Marshyangdi river valley to Manang—gateway to Thorong La Pass and Tilicho Lake.",
            DetailedDescription = "Carved along towering cliff walls and roaring waterfalls, the road to Manang is one of Nepal’s most thrilling overland routes.",
            HeroImageUrl = "/images/expeditions/manang-real.jpg",
            GalleryJson = J("/images/expeditions/manang-real.jpg", "/images/expeditions/manang.jpg", "/images/expeditions/nepal-aerial.jpg"),
            ImportantInfo = J("982 km guided Himalayan motorcycle/4x4 route", "Chame, Pisang & Manang Valley panoramas", "Gateway to Thorong La Pass & Tilicho Lake", "Full backup support & local permits"),
            InclusionsJson = J("Conservation permits & local tolls", "Expert guide & backup mechanic vehicle", "Accommodation & meals as specified"),
            ExclusionsJson = J("International travel & visas", "Personal insurance"),
            DurationDays = 8, DurationNights = 7, DistanceKm = 982, StartingLocation = "Pokhara",
            Difficulty = DifficultyLevel.Challenging, BestSeason = "Spring & Autumn",
            IsPriceOnRequest = true, Currency = "INR",
            AccommodationInfo = "Twin-sharing boutique hotels & mountain lodges.",
            TransportationInfo = "Backup mechanic vehicle & local permits",
            Status = PublicationStatus.Published
        };

        var expBhutan = new Expedition
        {
            Name = "Bhutan Motorcycle & 4x4 Expedition",
            Slug = "bhutan-motorcycle-expedition",
            Category = catMoto, Destination = destBhutan,
            ShortDescription = "Take your passion for riding beyond borders into the Land of the Thunder Dragon—covering Phuentsholing, Thimphu, Dochula Pass, Punakha, Phobjikha, Paro, and Tiger’s Nest.",
            DetailedDescription = "Bhutan rewards slow, mindful riding across pristine pine valleys, fortress dzongs, and dramatic mountain passes with zero traffic chaos.",
            HeroImageUrl = "/images/expeditions/bhutan.jpg",
            GalleryJson = J("/images/expeditions/bhutan.jpg", "/images/gallery/exp-2.webp", "/images/gallery/exp-3.webp"),
            ImportantInfo = J("Route: Phuentsholing | Thimphu | Dochula Pass | Punakha | Phobjikha | Paro & Tiger’s Nest", "Visit Bhutan’s iconic Longest Suspension Bridge", "Local Bhutanese cuisine & cultural immersion", "Sustainable Development Fee (SDF) & permit management included"),
            InclusionsJson = J("All Bhutan entry permits, monument fees & parking", "Sustainable Development Fees (as applicable for Indian tourists)", "Expert English-speaking Bhutanese guide & backup support", "Twin-sharing accommodation & all meals"),
            ExclusionsJson = J("Flights / rail to border", "Valid original driver’s license (mandatory) & personal insurance", "Personal expenses"),
            DurationDays = 8, DurationNights = 7, DistanceKm = 785, StartingLocation = "Phuentsholing", EndingLocation = "Phuentsholing",
            Difficulty = DifficultyLevel.Moderate, BestSeason = "January 2027 & On Request",
            IsPriceOnRequest = true, Currency = "INR",
            AccommodationInfo = "Twin-sharing boutique hotels & heritage lodges.",
            TransportationInfo = "Bhutan permits, SDF handling & backup support",
            Status = PublicationStatus.Published
        };

        var expTibet = new Expedition
        {
            Name = "Tibet Motorcycle & 4x4 Expedition",
            Slug = "tibet-motorcycle-expedition",
            Category = catMoto, Destination = destTibet,
            ShortDescription = "An epic 3,074 km overland odyssey starting from Gorakhpur through Nepal into Tibet—featuring Pashupatinath, Everest Base Camp, Everest mountain flight, and Lhasa’s Potala Palace.",
            DetailedDescription = "Riding or driving across the Tibetan Plateau is a once-in-a-lifetime trans-border expedition combining spiritual heritage with vast, untouched high-altitude horizons.",
            HeroImageUrl = "/images/hero/banner-4.webp",
            GalleryJson = J("/images/hero/banner-4.webp", "/images/expeditions/tibet-real.jpg", "/images/hero/dsc1903.jpg", "/images/gallery/exp-4.webp"),
            ImportantInfo = J("Drive/ride to Everest Base Camp (North) & Potala Palace", "Everest mountain flight & Pashupatinath Temple visit", "Full Nepal/China/Tibet permits, customs & temporary Tibet driving license", "4/5-star twin-sharing accommodation & emergency oxygen support"),
            InclusionsJson = J("Lead/Backup 4WD vehicle with guide & mechanic support", "All Nepal/China/Tibet permits, customs & temporary Tibet driving license", "Seasoned Chinese/Tibetan local guides & emergency oxygen support", "4/5-star twin-sharing accommodation & all meals"),
            ExclusionsJson = J("International flights & Chinese visa fees where applicable", "Personal travel/evacuation insurance", "Personal expenses"),
            DurationDays = 16, DurationNights = 15, DistanceKm = 3074, StartingLocation = "Gorakhpur", EndingLocation = "Gorakhpur",
            Difficulty = DifficultyLevel.Challenging, BestSeason = "April / May & On Request",
            IsPriceOnRequest = true, Currency = "USD",
            AccommodationInfo = "Twin-sharing 4/5-star hotels or finest equivalent available in Tibet.",
            TransportationInfo = "Lead/Backup 4WD support convoy + emergency oxygen + Everest scenic flight",
            Status = PublicationStatus.Published
        };

        var expEbc = new Expedition
        {
            Name = "Everest Base Camp Motorcycle & 4x4 Expedition",
            Slug = "everest-base-camp-motorcycle-expedition",
            Category = catMoto, Destination = destEbc,
            ShortDescription = "A 2,749 km cross-border motorcycle & 4x4 expedition culminating at the foot of Mount Everest (North Base Camp), supported by full permits and oxygen backup.",
            DetailedDescription = "Few overland journeys rival standing before the North Face of Mount Everest after riding across the roof of the world.",
            HeroImageUrl = "/images/expeditions/ebc-real.jpg",
            GalleryJson = J("/images/expeditions/ebc-real.jpg", "/images/hero/himalaya-trek.jpg"),
            ImportantInfo = J("2,749 km trans-Himalayan expedition route", "Reach Everest Base Camp (North) by motorcycle or 4x4", "Full Tibet/Nepal border logistics & oxygen support"),
            InclusionsJson = J("Border permits, guide & backup 4WD", "Emergency oxygen & mechanic support", "Accommodation & meals"),
            ExclusionsJson = J("Flights & visa fees", "Personal insurance"),
            DurationDays = 15, DurationNights = 14, DistanceKm = 2749, StartingLocation = "Kathmandu",
            Difficulty = DifficultyLevel.Extreme, BestSeason = "Spring & Autumn",
            IsPriceOnRequest = true, Currency = "USD",
            AccommodationInfo = "Twin-sharing hotels & regional lodges.",
            TransportationInfo = "Backup 4WD, oxygen & cross-border permit handling",
            Status = PublicationStatus.Published
        };

        var expKyrgyz = new Expedition
        {
            Name = "Kyrgyzstan Winter 4x4 Self-Drive Expedition",
            Slug = "kyrgyzstan-self-drive-expedition",
            Category = cat4Wd, Destination = destKyrgyz,
            ShortDescription = "Drive a Toyota 4Runner across the winter wonderland of Kyrgyzstan—exploring Issyk-Köl, Altyn-Arashan hot springs, traditional Kyrgyz yurt stays, and snow-capped passes with an experienced local guide.",
            DetailedDescription = "Forget ordinary scenic drives—a self-drive overland expedition through Kyrgyzstan drops you deep into the Tian Shan mountains, blending dramatic winter landscapes with authentic nomadic hospitality.",
            HeroImageUrl = "/images/expeditions/kyrgyzstan-clean.png",
            GalleryJson = J("/images/expeditions/kyrgyzstan-clean.png", "/images/expeditions/kyrgyzstan.jpg", "/images/gallery/deck-2.jpg"),
            ImportantInfo = J("Drive a capable Toyota 4Runner across winter mountain terrain", "Authentic traditional Kyrgyz yurt experience", "Issyk-Köl Lake, Karakol & Altyn-Arashan Hot Springs", "Jyrgalan, Jeti-Ögüz, Bokonbaevo & Kochkor circuit", "Experienced local expedition guide & full convoy support"),
            InclusionsJson = J("4x4 Toyota 4Runner expedition vehicle", "Experienced local guide and Travelinkedd expedition lead", "Accommodation on twin-sharing basis including yurt stays", "Meals and local permits as specified in the itinerary"),
            ExclusionsJson = J("International flights & visa fees", "Personal travel & medical insurance", "Personal expenses, alcohol, and gratuities"),
            DurationDays = 9, DurationNights = 8, StartingLocation = "Bishkek", EndingLocation = "Bishkek",
            MinParticipants = 1, MaxParticipants = 6, Difficulty = DifficultyLevel.Challenging, BestSeason = "12–20 February 2027",
            IsPriceOnRequest = true, Currency = "USD",
            AccommodationInfo = "Handpicked boutique hotels, alpine lodges, and authentic traditional Kyrgyz yurt stays.",
            TransportationInfo = "Toyota 4Runner 4WD convoy + experienced local guide",
            Status = PublicationStatus.Published
        };

        var expMongolia = new Expedition
        {
            Name = "Mongolia 4x4 & Motorcycle Expedition",
            Slug = "mongolia-motorcycle-expedition",
            Category = catIntl, Destination = destMongolia,
            ShortDescription = "Ride or drive 1,200 km across Mongolia’s boundless steppe—experiencing nomadic ger camps, wild horses, and untamed overland freedom.",
            DetailedDescription = "Mongolia offers one of the last truly fence-free overland frontiers on Earth, ideal for riders and 4x4 drivers seeking pure horizon.",
            HeroImageUrl = "/images/expeditions/mongolia-real.jpg",
            GalleryJson = J("/images/expeditions/mongolia-real.jpg", "/images/gallery/exp-8.webp"),
            ImportantInfo = J("1,200 km steppe & off-road expedition", "Traditional nomadic ger camp stays", "Experienced local guides & mechanical support"),
            InclusionsJson = J("Local guides, backup support & mechanic", "Accommodation & meals"),
            ExclusionsJson = J("International flights & visas", "Personal insurance"),
            DurationDays = 11, DurationNights = 10, DistanceKm = 1200, StartingLocation = "Ulaanbaatar",
            Difficulty = DifficultyLevel.Challenging, BestSeason = "Summer Season",
            IsPriceOnRequest = true, Currency = "USD",
            AccommodationInfo = "Hotels in Ulaanbaatar and traditional nomadic ger camps.",
            TransportationInfo = "Local guides, backup vehicle & mechanic support",
            Status = PublicationStatus.Published
        };

        var expThailand = new Expedition
        {
            Name = "North Thailand Motorcycle & Overland Tour",
            Slug = "north-thailand-motorcycle-expedition",
            Category = catIntl, Destination = destThailand,
            ShortDescription = "Carve through the legendary Mae Hong Son Loop and Golden Triangle mountain roads in Northern Thailand with curated boutique stays and local culinary stops.",
            DetailedDescription = "Northern Thailand blends world-class sweeping mountain tarmac with vibrant night markets, hilltop temples, and warm hospitality.",
            HeroImageUrl = "/images/gallery/exp-3.webp",
            GalleryJson = J("/images/gallery/exp-3.webp"),
            ImportantInfo = J("Chiang Mai, Pai & Mae Hong Son mountain curves", "Boutique resorts & curated Thai culinary experiences", "Available as Private or Group departure"),
            InclusionsJson = J("Tour lead & support logistics", "Boutique accommodation"),
            ExclusionsJson = J("Flights, visas & personal insurance"),
            DurationDays = 9, DurationNights = 8, StartingLocation = "Chiang Mai",
            Difficulty = DifficultyLevel.Moderate, BestSeason = "Winter Season",
            IsPriceOnRequest = true, Currency = "USD",
            AccommodationInfo = "Handpicked boutique resorts.",
            Status = PublicationStatus.Draft
        };

        db.Expeditions.AddRange(expLadakh, expSpiti, expZanskar, expSikkim, expMustang, expManang, expBhutan, expTibet, expEbc, expKyrgyz, expMongolia, expThailand);

        var days = new List<ItineraryDay>();
        AddDays(days, expKyrgyz,
            ("Arrival in Bishkek", "Arrive in Bishkek, meet the expedition crew, vehicle briefing, and welcome dinner.", "Bishkek", "Bishkek"),
            ("Bishkek – Burana – Chon Kemin", "Visit the historic Burana Tower and drive into the serene Chon Kemin valley.", "Bishkek", "Chon Kemin"),
            ("Chon Kemin – Issyk-Köl – Karakol", "Follow the northern shores of alpine Issyk-Köl Lake toward Karakol.", "Chon Kemin", "Karakol"),
            ("Karakol – Altyn-Arashan Hot Springs", "Ascend into the snowy Altyn-Arashan gorge and unwind in natural thermal hot springs.", "Karakol", "Altyn-Arashan"),
            ("Karakol – Jyrgalan", "Explore the remote winter valley of Jyrgalan surrounded by dramatic peaks.", "Karakol", "Jyrgalan"),
            ("Jyrgalan – Jeti-Ögüz – Bokonbaevo", "Drive past the red sandstone formations of Jeti-Ögüz to Bokonbaevo.", "Jyrgalan", "Bokonbaevo"),
            ("Bokonbaevo – South Shore – Kochkor", "Traverse the scenic south shore of Issyk-Köl toward traditional Kochkor.", "Bokonbaevo", "Kochkor"),
            ("Kochkor – Bishkek", "Return drive to Bishkek with celebratory farewell dinner.", "Kochkor", "Bishkek"),
            ("Departure from Bishkek", "Airport transfer and onward journey.", "Bishkek", "Manas Airport"));

        AddDays(days, expSikkim,
            ("Bagdogra → Gangtok (Helicopter Transfer)", "23rd Jan: Helicopter transfer from Bagdogra to Gangtok and luxury hotel check-in.", "Bagdogra", "Gangtok"),
            ("East Sikkim Circuit", "24th Jan: Ride Tsomgo Lake, Nathula Pass, Baba Mandir & Zuluk.", "Gangtok", "Zuluk"),
            ("Gangtok → Lachen", "25th Jan: Ride north into the dramatic Teesta river valley to Lachen.", "Zuluk", "Lachen"),
            ("Lachen → Gurudongmar Lake → Lachung", "26th Jan: Early high-altitude ride to Gurudongmar Lake, then continue to Lachung.", "Lachen", "Lachung"),
            ("Lachung → Yumthang Valley → Zero Point", "27th Jan: Explore Yumthang Valley of Flowers and ride up to Zero Point.", "Lachung", "Zero Point"),
            ("Lachung → Gangtok", "28th Jan: Return ride to Gangtok with evening leisure.", "Lachung", "Gangtok"),
            ("Gangtok Sightseeing + Bike Handover", "29th Jan: Cultural sightseeing around Gangtok and motorcycle handover.", "Gangtok", "Gangtok"),
            ("Gangtok → Bagdogra / NJP", "30th Jan: Departure transfer to Bagdogra Airport or NJP.", "Gangtok", "Bagdogra / NJP"));

        AddDays(days, expBhutan,
            ("Arrival at Phuentsholing", "Border formalities, permits, and rider briefing.", "Phuentsholing", "Phuentsholing"),
            ("Phuentsholing → Thimphu", "Climb into the Himalayan foothills to Bhutan’s capital, Thimphu.", "Phuentsholing", "Thimphu"),
            ("Thimphu → Dochula Pass → Punakha", "Cross the 108 chortens at Dochula Pass and descend into warm Punakha valley.", "Thimphu", "Punakha"),
            ("Punakha → Phobjikha Valley", "Ride to the glacial Phobjikha valley and visit the Longest Suspension Bridge.", "Punakha", "Phobjikha"),
            ("Phobjikha → Paro", "Scenic mountain ride across western Bhutan into Paro.", "Phobjikha", "Paro"),
            ("Paro & Tiger’s Nest (Taktsang)", "Hike to the cliffside Tiger’s Nest Monastery.", "Paro", "Paro"),
            ("Paro → Phuentsholing", "Final Himalayan descent back to the border town.", "Paro", "Phuentsholing"),
            ("Departure", "Onward journey with unforgettable memories.", "Phuentsholing", null));

        AddDays(days, expZanskar,
            ("Assembly & Rig Briefing", "Convoy check, winter traction inspection, and route orientation.", "Leh / Base", "Leh"),
            ("Approach to High Passes", "Acclimatization drive along frozen river gorges.", null, null),
            ("Entering Zanskar Valley", "Cross dramatic mountain passes into Padum & Zanskar.", null, "Padum"),
            ("Zanskar Monasteries & Valleys", "Explore ancient cliffside monasteries and snow-bound villages.", "Padum", "Padum"),
            ("Deep Valley Exploration", "4WD trail driving with local cultural encounters.", null, null),
            ("Buffer / Weather Contingency Day", "Built-in flexibility for high-altitude weather windows.", null, null),
            ("Return Traverse", "Scenic return across the Himalayan divide.", null, null),
            ("Base Camp Debrief", "Celebration dinner with the expedition crew.", null, null),
            ("Departure", "Onward transfers.", null, null));

        AddDays(days, expLadakh,
            ("Arrival & Acclimatization in Leh", "Rest, hydration, and evening briefing on altitude protocols.", "Leh", "Leh"),
            ("Leh Local & Magnetic Hill", "Warm-up ride/drive to Sangam, Magnetic Hill, and Shanti Stupa.", "Leh", "Leh"),
            ("Leh → Khardung La → Nubra Valley", "Ascend Khardung La and descend into the sand dunes of Hunder.", "Leh", "Nubra Valley"),
            ("Nubra → Turtuk Excursion", "Explore the scenic Balti border village of Turtuk.", "Nubra Valley", "Turtuk"),
            ("Nubra → Pangong Tso via Shyok", "Dramatic river-valley route to the shores of Pangong Lake.", "Nubra Valley", "Pangong Tso"),
            ("Pangong Tso Sunrise & Hanle/Tso Moriri Link", "Morning by the lake before continuing deeper into Changthang.", "Pangong Tso", "Changthang"),
            ("Changthang Plateau Traverse", "High-altitude plateau driving with nomadic wildlife sightings.", "Changthang", "Tso Moriri"),
            ("Return Toward Leh via Chang La / Taglang La", "Cross high passes back toward Leh.", "Tso Moriri", "Leh"),
            ("Monastery Circuit (Hemis & Thiksey)", "Cultural immersion in Ladakh’s grand monasteries.", "Leh", "Leh"),
            ("Leh Farewell & Gear Handover", "Group celebration dinner.", "Leh", "Leh"),
            ("Departure from Leh", "Airport transfer.", "Leh", null));

        AddDays(days, expTibet,
            ("Assembly at Gorakhpur & Nepal Crossing", "Cross into Nepal and begin the trans-Himalayan journey.", "Gorakhpur", "Nepal Border"),
            ("Kathmandu Arrival & Permits", "Visit Pashupatinath Temple and finalize Tibet border documentation.", "Kathmandu", "Kathmandu"),
            ("Kathmandu → Kerung Border", "Ride/drive toward the Rasuwagadhi–Kerung frontier.", "Kathmandu", "Kerung"),
            ("Kerung Acclimatization", "Ascend onto the Tibetan Plateau and acclimatize.", "Kerung", "Kerung"),
            ("Kerung → Tingri / Everest Base Camp", "Spectacular Himalayan views en route to Everest Base Camp.", "Kerung", "EBC North"),
            ("Everest Base Camp → Shigatse", "Morning views of Mt. Everest before riding to Shigatse.", "EBC North", "Shigatse"),
            ("Shigatse → Gyantse → Lhasa", "Pass Yamdrok Tso turquoise lake en route to Lhasa.", "Shigatse", "Lhasa"),
            ("Lhasa — Potala Palace & Jokhang Temple", "Guided exploration of Lhasa’s sacred landmarks.", "Lhasa", "Lhasa"),
            ("Lhasa Rest & Culture", "Sera Monastery and Barkhor Street.", "Lhasa", "Lhasa"),
            ("Return Traverse Across Plateau", "Begin the scenic return ride across Tibet.", "Lhasa", "Plateau"),
            ("High Plateau Stage", "Sweeping Himalayan panoramas.", "Plateau", "Tingri"),
            ("Kerung Border Re-entry to Nepal", "Cross back into Nepal.", "Tingri", "Kerung"),
            ("Return to Kathmandu", "Celebratory dinner and rest.", "Kerung", "Kathmandu"),
            ("Everest Mountain Flight / Leisure", "Optional scenic mountain flight and shopping.", "Kathmandu", "Kathmandu"),
            ("Kathmandu → Border Transit", "Overland return toward Gorakhpur.", "Kathmandu", "Gorakhpur"),
            ("Departure from Gorakhpur", "Expedition concludes.", "Gorakhpur", null));

        AddDays(days, expSpiti,
            ("Shimla / Chandigarh Assembly", "Convoy briefing and Himalayan foothills drive.", "Chandigarh", "Shimla"),
            ("Kinnaur Valley Transit", "Follow the Sutlej river gorge into Kinnaur.", "Shimla", "Kinnaur"),
            ("Nako & Tabo Monastery", "Enter Spiti Valley and visit the 1,000-year-old Tabo Monastery.", "Kinnaur", "Tabo"),
            ("Kaza & Key Monastery", "Explore Kaza, Key Gompa, and Chicham Bridge.", "Tabo", "Kaza"),
            ("Kibber & Snow Leopard Zone", "High-altitude wildlife tracking and village visits.", "Kaza", "Kibber"),
            ("Langza, Komic & Hikkim", "Visit the world’s highest post office and fossil village.", "Kaza", "Kaza"),
            ("Pin Valley / Return Stage", "Scenic drive through Pin Valley.", "Kaza", "Pin Valley"),
            ("Kalpa / Rampur Return", "Descend out of the high desert.", "Pin Valley", "Rampur"),
            ("Departure", "Return to Chandigarh/Shimla.", "Rampur", "Chandigarh"));

        AddDays(days, expMustang,
            ("Gorakhpur / Pokhara Assembly", "Border formalities and convoy briefing.", "Gorakhpur", "Pokhara"),
            ("Pokhara → Tatopani / Kalopani", "Follow the Kali Gandaki gorge into the mountains.", "Pokhara", "Kalopani"),
            ("Kalopani → Jomsom → Kagbeni", "Enter the gateway to Upper Mustang.", "Kalopani", "Kagbeni"),
            ("Kagbeni → Chele → Ghami", "Cross dramatic canyons into the restricted Mustang zone.", "Kagbeni", "Ghami"),
            ("Ghami → Lo Manthang", "Arrive at the walled capital of Lo Manthang.", "Ghami", "Lo Manthang"),
            ("Explore Lo Manthang & Chhoser Caves", "Discover ancient sky caves and royal monasteries.", "Lo Manthang", "Lo Manthang"),
            ("Lo Manthang → Muktinath", "Traverse high passes to sacred Muktinath Temple.", "Lo Manthang", "Muktinath"),
            ("Muktinath → Pokhara", "Descend back to lakeside Pokhara.", "Muktinath", "Pokhara"),
            ("Pokhara → Departure", "Onward journey.", "Pokhara", null));

        AddDays(days, expManang,
            ("Pokhara Assembly", "Rider/driver briefing and gear check.", "Pokhara", "Pokhara"),
            ("Pokhara → Besisahar → Chame", "Enter the Marshyangdi gorge with dramatic waterfall crossings.", "Pokhara", "Chame"),
            ("Chame → Pisang → Manang", "Ascend into the sweeping alpine valley of Manang.", "Chame", "Manang"),
            ("Manang Acclimatization & Ice Lake / Gangapurna", "Explore glaciers and alpine viewpoints.", "Manang", "Manang"),
            ("Tilicho Base / Khangsar Trail", "Adventure excursion toward Tilicho Lake region.", "Manang", "Manang"),
            ("Manang → Tal / Besisahar", "Descend through pine forests.", "Manang", "Besisahar"),
            ("Besisahar → Pokhara", "Return to Pokhara for farewell dinner.", "Besisahar", "Pokhara"),
            ("Departure", "Onward transfers.", "Pokhara", null));

        AddDays(days, expEbc,
            ("Kathmandu Assembly & Documentation", "Permits, briefing, and bike/4x4 prep.", "Kathmandu", "Kathmandu"),
            ("Cross-Border Ride to Kerung", "Enter Tibet via Rasuwagadhi.", "Kathmandu", "Kerung"),
            ("Acclimatization & Plateau Ascent", "Gradual altitude gain across Tingri.", "Kerung", "Tingri"),
            ("Everest Base Camp (North)", "Ride/drive to Rongbuk and Everest Base Camp.", "Tingri", "Rongbuk"),
            ("Return Traverse to Nepal", "Scenic return across the Himalayas.", "Rongbuk", "Kathmandu"));

        AddDays(days, expMongolia,
            ("Ulaanbaatar Arrival", "Meet the crew and vehicle/bike briefing.", "Ulaanbaatar", "Ulaanbaatar"),
            ("Into the Central Steppe", "Leave tarmac behind for endless steppe tracks.", "Ulaanbaatar", "Central Steppe"),
            ("Nomadic Valleys & Ger Camps", "Experience authentic Mongolian nomadic hospitality.", "Central Steppe", "Orkhon Valley"),
            ("Return to Ulaanbaatar", "Farewell dinner and departure.", "Orkhon Valley", "Ulaanbaatar"));

        AddDays(days, expThailand,
            ("Chiang Mai Arrival & Briefing", "Welcome dinner and motorcycle orientation.", "Chiang Mai", "Chiang Mai"),
            ("Mae Hong Son Loop Stages", "Sweep through misty mountain hairpins.", "Chiang Mai", "Mae Hong Son"),
            ("Golden Triangle & Return", "Cultural stops and farewell in Chiang Mai.", "Mae Hong Son", "Chiang Mai"));

        db.ItineraryDays.AddRange(days);

        // Verified 2027 upcoming departures from travelinkedd.com
        db.DepartureSchedules.AddRange(
            new DepartureSchedule
            {
                Expedition = expBhutan,
                DepartureName = "Bhutan Motorcycle Expedition — Jan 2027 Batch",
                StartDateUtc = new DateTime(2027, 1, 10, 0, 0, 0, DateTimeKind.Utc),
                EndDateUtc = new DateTime(2027, 1, 17, 23, 59, 0, DateTimeKind.Utc),
                MaxCapacity = 1,
                MinParticipants = 1,
                Currency = "INR",
                Status = DepartureStatus.Scheduled,
                OperationalNotes = "Verified dates (10–17 Jan 2027); pricing pending business confirmation."
            },
            new DepartureSchedule
            {
                Expedition = expSikkim,
                DepartureName = "Sikkim Luxury Motorcycle Expedition (Heli-Transfer) — Jan 2027",
                StartDateUtc = new DateTime(2027, 1, 23, 0, 0, 0, DateTimeKind.Utc),
                EndDateUtc = new DateTime(2027, 1, 30, 23, 59, 0, DateTimeKind.Utc),
                MaxCapacity = 1,
                MinParticipants = 1,
                Currency = "INR",
                Status = DepartureStatus.Scheduled,
                OperationalNotes = "Verified dates (23–30 Jan 2027); limited rider slots."
            },
            new DepartureSchedule
            {
                Expedition = expKyrgyz,
                DepartureName = "Kyrgyzstan Winter 4x4 Expedition (Toyota 4Runner) — Feb 2027",
                StartDateUtc = new DateTime(2027, 2, 12, 0, 0, 0, DateTimeKind.Utc),
                EndDateUtc = new DateTime(2027, 2, 20, 23, 59, 0, DateTimeKind.Utc),
                MaxCapacity = 6,
                MinParticipants = 2,
                Currency = "USD",
                Status = DepartureStatus.FillingFast,
                OperationalNotes = "Verified 6-seat maximum cap (12–20 Feb 2027); pricing pending business confirmation."
            },
            new DepartureSchedule
            {
                Expedition = expZanskar,
                DepartureName = "Zanskar Cold-Weather 4WD & Motorcycle Drive — Late March 2027",
                StartDateUtc = new DateTime(2027, 3, 25, 0, 0, 0, DateTimeKind.Utc),
                EndDateUtc = new DateTime(2027, 4, 2, 23, 59, 0, DateTimeKind.Utc),
                MaxCapacity = 1,
                MinParticipants = 1,
                Currency = "INR",
                Status = DepartureStatus.Scheduled,
                OperationalNotes = "Last Week of March 2027 window — accepting pre-registrations."
            }
        );

        await db.SaveChangesAsync(ct);
        await EnsureCatalogAlignmentAsync(db, ct);
    }

    private static async Task EnsureCatalogAlignmentAsync(AppDbContext db, CancellationToken ct)
    {
        var destSlugs = await db.Destinations.AsNoTracking().Select(d => d.Slug).ToListAsync(ct);
        var slugSet = destSlugs.ToHashSet(StringComparer.OrdinalIgnoreCase);

        if (!slugSet.Contains("rajasthan"))
        {
            db.Destinations.Add(new Destination
            {
                Name = "Rajasthan", Slug = "rajasthan", Country = "India", Region = "North India",
                ShortDescription = "Epitome of Heritage — Ranthambore safaris, palaces & desert drives.",
                FullDescription = "Journey through Rajasthan’s royal forts, Thar Desert dunes, and Ranthambore tiger country in curated heritage 4x4 and motorcycle convoys.",
                FeaturedImageUrl = "/images/expeditions/rajasthan-full.jpg",
                GalleryJson = J("/images/expeditions/rajasthan-full.jpg", "/images/expeditions/rajasthan.jpg"),
                HighlightsJson = J("Heritage palaces & desert camps", "Ranthambore National Park safaris", "Tailor-made private & group drives"),
                BestSeason = "October–March", DurationSummary = "7–10 Days (Customisable)", Difficulty = DifficultyLevel.Moderate, Status = PublicationStatus.Published, IsFeatured = false
            });
        }

        if (!slugSet.Contains("kerala"))
        {
            db.Destinations.Add(new Destination
            {
                Name = "Kerala", Slug = "kerala", Country = "India", Region = "South India",
                ShortDescription = "God’s Own Country — Munnar misty plantations, backwaters & Western Ghats.",
                FullDescription = "Drive or ride through misty tea gardens in Munnar, lush Western Ghats ghats, and serene coastal backwaters across Kerala.",
                FeaturedImageUrl = "/images/destinations/kerala-munnar.jpg",
                GalleryJson = J("/images/destinations/kerala-munnar.jpg", "/images/destinations/kerala.jpg"),
                HighlightsJson = J("Munnar tea estates & hill curves", "Spice trails & coastal heritage", "Tailor-made self-drive & boutique stays"),
                BestSeason = "October–March", DurationSummary = "6–9 Days (Customisable)", Difficulty = DifficultyLevel.Moderate, Status = PublicationStatus.Published, IsFeatured = false
            });
        }

        var metaBySlug = new Dictionary<string, (string Terrain, string? Alt, string? Weather, string Meals, string[] Tags)>(StringComparer.OrdinalIgnoreCase)
        {
            ["ladakh-motorcycle-expedition"] = ("High-altitude Himalayan passes, river crossings & mountain tarmac", "5,359m (Khardung La)", "Max: 21°C / 70°F, Min: 10°C / 50°F, Precipitation: ~21mm", "All meals included as per expedition schedule.", ["Motorcycle", "4WD / AWD", "Guided"]),
            ["spiti-valley-motorcycle-expedition"] = ("Cliffside mountain roads, winter snow stretches & high desert trails", "4,590m (Komic / Kunzum corridor)", "Crisp mountain air; sub-zero in winter editions", "All meals, tea, coffee, cold drinks & group trail snacks included.", ["4WD / AWD", "Motorcycle", "Guided"]),
            ["zanskar-expedition"] = ("Remote cold-weather mountain passes, snow tracks & valley trails", "5,090m+ corridors", "Cold transition conditions; buffer days built into itinerary", "All group meals included.", ["4WD / AWD", "Motorcycle", "Guided"]),
            ["sikkim-motorcycle-expedition"] = ("High-altitude Himalayan tarmac, hairpins & gravel stretches", "5,430m (Gurudongmar Lake region)", "Cold alpine conditions at high passes; mild in Gangtok", "All meals included as per expedition schedule.", ["Motorcycle", "Guided", "Curated"]),
            ["upper-mustang-motorcycle-expedition"] = ("Red rock canyons, gravel tracks & trans-Himalayan trails", "4,200m+ Lo Manthang corridor", "Dry rain-shadow trans-Himalayan desert climate", "All group meals and tea breaks as per itinerary.", ["Motorcycle", "4WD / AWD", "Guided"]),
            ["manang-motorcycle-expedition"] = ("Dramatic river-valley cliff roads & alpine gravel trails", "3,519m+ Manang Valley", "Crisp Himalayan alpine conditions", "Group meals as per itinerary.", ["Motorcycle", "4WD / AWD", "Guided"]),
            ["bhutan-motorcycle-expedition"] = ("Winding Himalayan tarmac, pine forest valleys & high passes", "3,100m (Dochula Pass)", "Cool mountain air with clear valley sunshine", "All meals included (100% locally curated Bhutanese & continental options).", ["Motorcycle", "4WD / AWD", "Guided"]),
            ["tibet-motorcycle-expedition"] = ("High Tibetan Plateau highways & trans-Himalayan mountain passes", "5,200m+ Tibetan Plateau & Everest North Base Camp", "Thin high-altitude alpine air; emergency oxygen supported", "All meals included across the journey.", ["Motorcycle", "4WD / AWD", "Guided"]),
            ["everest-base-camp-motorcycle-expedition"] = ("Trans-Himalayan highway & high-altitude plateau tracks", "5,150m+ Everest Base Camp North", "Sub-alpine high-plateau conditions", "All group meals included.", ["Motorcycle", "4WD / AWD", "Guided"]),
            ["kyrgyzstan-self-drive-expedition"] = ("Snow-covered mountain passes, alpine valleys & gravel tracks", "3,200m+ winter Tian Shan corridors", "Sub-zero winter conditions with snow-draped peaks", "All group meals included as per itinerary.", ["4WD / AWD", "Guided"]),
            ["mongolia-motorcycle-expedition"] = ("Open steppe tracks, dirt trails & river crossings", "Mixed steppe elevation", "Continental steppe climate; cool nights", "Full camp & hotel meals included.", ["Motorcycle", "4WD / AWD", "Guided"]),
            ["north-thailand-motorcycle-expedition"] = ("Twisty mountain tarmac & lush tropical passes", "Tropical highlands", "Warm days, cool misty mornings in northern hills", "Breakfasts and curated group dinners.", ["Motorcycle", "Guided", "Private"])
        };

        var expeditions = await db.Expeditions.ToListAsync(ct);
        foreach (var exp in expeditions)
        {
            if (metaBySlug.TryGetValue(exp.Slug, out var meta))
            {
                exp.Terrain ??= meta.Terrain;
                exp.MaxAltitude ??= meta.Alt;
                exp.Weather ??= meta.Weather;
                exp.MealsInfo ??= meta.Meals;
                exp.CategoryTagsJson ??= JsonSerializer.Serialize(meta.Tags);
            }
        }

        await db.SaveChangesAsync(ct);
    }

    private static async Task SeedCmsAndSettingsAsync(AppDbContext db, CancellationToken ct)
    {
        var existingCmsKeys = (await db.CmsEntries.AsNoTracking()
            .Select(c => new { c.ContentType, c.Slug })
            .ToListAsync(ct))
            .Select(c => $"{c.ContentType}:{c.Slug}")
            .ToHashSet(StringComparer.OrdinalIgnoreCase);

        void EnsureCms(CmsEntry entry)
        {
            if (existingCmsKeys.Add($"{entry.ContentType}:{entry.Slug}"))
                db.CmsEntries.Add(entry);
        }

        // Pages & Legal
        EnsureCms(new CmsEntry
        {
            ContentType = "Page", Slug = "about-us",
            Title = "Your Ultimate Partner in Bringing Unique Experiences",
            Subtitle = "About Travelinkedd",
            Summary = "Founded by passionate travelers, our mission is to curate unforgettable journeys that cater to your thirst for exploration and discovery.",
            BodyHtml = "<p>At Travelinkedd, we are a team of seasoned travel enthusiasts with extensive experience in organizing bespoke travel experiences. From off-the-beaten-path adventures to luxurious getaways, we craft personalized itineraries that resonate with your travel dreams.</p><p>With 22 years of experience in the corporate &amp; travel world, Travelinkedd has built deep expertise in experiential tours and large group expeditions for individual travellers and corporations in India and internationally.</p><p>By choosing our motorcycle or 4×4 tours, you are not just selecting a trip—you are embracing a journey infused with passion, safety, heart, and soul.</p>",
            Status = PublicationStatus.Published, DisplayOrder = 1, PublishedAtUtc = DateTime.UtcNow
        });

        EnsureCms(new CmsEntry
        {
            ContentType = "Page", Slug = "founder-story",
            Title = "Arpan Dasgupta (ADG)",
            Subtitle = "Curator-In-Chief",
            Summary = "Avid motorcycle rider, 4×4 SUV driving enthusiast, and Founder of Travelinkedd.",
            BodyHtml = "<p>My name is Arpan Dasgupta, popularly known as ADG, an avid motorcycle rider and 4×4 SUVs driving enthusiast.</p><p>After 22 years in the corporate world, I embraced my passion for motorcycle riding and 4×4 SUVs by founding Travelinkedd. This shift transformed my life, combining my love for tough terrains and the thrill of exploration.</p><p>My journey into travel began with an academic interest in geography and evolved through my education in Tourism and Travel Management. This lifelong passion encourages others to travel, open new realms, and find themselves in the process.</p>",
            Status = PublicationStatus.Published, DisplayOrder = 2, PublishedAtUtc = DateTime.UtcNow
        });

        EnsureCms(new CmsEntry
        {
            ContentType = "Legal", Slug = "privacy-policy",
            Title = "Privacy Policy",
            Subtitle = "Legal",
            BodyHtml = "<p>Travelinkedd Odysseys LLP (“Travelinkedd”) respects your privacy and is committed to protecting personal information shared during expedition enquiries, permit processing, and reservations.</p><h2>Information We Collect</h2><p>We collect contact details (name, email, phone number, country), travel preferences, and—when required for restricted-area or cross-border permits (such as Ladakh Inner Line, Sikkim, Bhutan, Nepal, or Tibet)—government ID and passport documentation.</p><h2>How We Use Information</h2><p>Information is used strictly to plan your itinerary, secure official travel permits, coordinate accommodations and support vehicles, and communicate expedition updates. We do not sell personal data to third parties.</p><h2>Contact</h2><p>For privacy questions, write to info@travelinkedd.com or support@travelinkedd.com.</p>",
            Status = PublicationStatus.Published, DisplayOrder = 1, PublishedAtUtc = DateTime.UtcNow
        });

        EnsureCms(new CmsEntry
        {
            ContentType = "Legal", Slug = "terms-and-conditions",
            Title = "Terms & Conditions",
            Subtitle = "Legal",
            BodyHtml = "<p>All expeditions operated by Travelinkedd Odysseys LLP (GST No. 07AAVFT4532H1ZR) are subject to weather windows, regional road conditions, and government permit approvals.</p><h2>Payments &amp; Reservations</h2><p>A 30% advance deposit is required to reserve your spot, with 100% payment completed prior to expedition departure. Payments are accepted exclusively via bank transfer or check; cash payments are not accepted.</p><h2>Driver &amp; Rider Requirements</h2><p>Participants driving 4×4 vehicles or riding motorcycles must carry a valid original driver’s license and appropriate international driving permit where applicable. Protective riding gear and adherence to convoy safety briefings are mandatory.</p><h2>Route &amp; Weather Flexibility</h2><p>High-altitude passes in the Himalayas and Central Asia are subject to sudden weather shifts. Travelinkedd reserves the right to modify daily stages or activate buffer days in the interest of group safety.</p>",
            Status = PublicationStatus.Published, DisplayOrder = 2, PublishedAtUtc = DateTime.UtcNow
        });

        EnsureCms(new CmsEntry
        {
            ContentType = "Legal", Slug = "disclaimer",
            Title = "Disclaimer",
            Subtitle = "Legal",
            BodyHtml = "<p>Adventure motorcycling and 4WD overland expeditions in high-altitude and remote regions involve inherent terrain, altitude, and weather risks. While Travelinkedd Odysseys LLP provides experienced leadership, chase vehicles, and emergency oxygen support, all participants travel at their own discretion and are strongly advised to carry comprehensive travel and medical evacuation insurance.</p><p>Itineraries, helicopter transfers (such as Bagdogra–Gangtok), and high-pass crossings are subject to aviation, border, and weather clearances.</p>",
            Status = PublicationStatus.Published, DisplayOrder = 3, PublishedAtUtc = DateTime.UtcNow
        });

        // Editable Homepage Sections
        EnsureCms(new CmsEntry
        {
            ContentType = "HomepageSection", Slug = "hero-main",
            Title = "Travelinkedd Guided Nepal, Tibet & Himalaya Bike / 4×4 Tours",
            Subtitle = "Luxury motorcycle and 4WD overland expeditions for riders and drivers who seek extraordinary terrain without compromising on comfort.",
            Summary = "Explore Expeditions",
            MetadataJson = JsonSerializer.Serialize(new
            {
                primaryCtaLabel = "Explore Expeditions",
                primaryCtaHref = "/expeditions",
                secondaryCtaLabel = "Plan Your Journey",
                secondaryCtaHref = "/contact",
                slides = new[]
                {
                    new { src = "/images/hero/banner-3.webp", alt = "Travelinkedd Riders Overlooking Snow-Capped Himalayan Peaks", label = "Himalayas, Nepal & Tibet" },
                    new { src = "/images/expeditions/ladakh.jpg", alt = "Ladakh Motorcycle Expedition along Mountain Canyon", label = "Ladakh — Land of High Passes" },
                    new { src = "/images/expeditions/sikkim-full.jpg", alt = "Royal Enfield Himalayan Overlooking Kangchenjunga", label = "Sikkim & Bhutan Expeditions" },
                    new { src = "/images/hero/banner-4.webp", alt = "4x4 Overland Convoy Across Himalayan Plateau", label = "4x4 Self-Drive Convoys" }
                },
                pillars = new[]
                {
                    new { title = "Self Driven Tours", subtitle = "Extreme & Normal Terrains", href = "/expeditions/4wd" },
                    new { title = "Motorcycle Tours", subtitle = "Extreme & Normal Terrains", href = "/expeditions/motorcycle" },
                    new { title = "Curated Tours", subtitle = "Corporate, Personal & Women’s Exclusive", href = "/expeditions/private" }
                }
            }),
            Status = PublicationStatus.Published, DisplayOrder = 1, PublishedAtUtc = DateTime.UtcNow
        });

        EnsureCms(new CmsEntry
        {
            ContentType = "HomepageSection", Slug = "home-why-travelinkedd",
            Title = "Safety, Guidance & Tailored Overland Experiences",
            Subtitle = "Travelinkedd Specials",
            MetadataJson = JsonSerializer.Serialize(new[]
            {
                new { title = "Safety And Comfort", desc = "We plan meticulously for your well-being, ensuring a secure environment with 4WD backup & oxygen support." },
                new { title = "Expert Guidance", desc = "Local knowledge and seasoned route leaders for authentic cultural connections and smooth border passes." },
                new { title = "Tailored Experiences", desc = "Personalized itineraries crafted around your travel dates—because a true experience comes from comfort." },
                new { title = "Memorable Adventure", desc = "Unforgettable journeys across diverse landscapes and traditions that forge lifelong bonds." }
            }),
            Status = PublicationStatus.Published, DisplayOrder = 2, PublishedAtUtc = DateTime.UtcNow
        });

        EnsureCms(new CmsEntry
        {
            ContentType = "HomepageSection", Slug = "home-gallery",
            Title = "Glimpse of Our Experiences",
            Subtitle = "Travel Memories & Tour Glimpses",
            Summary = "Every frame captured from real Travelinkedd journeys across high passes, desert canyons, and alpine lakes.",
            MetadataJson = JsonSerializer.Serialize(new[]
            {
                new { src = "/images/gallery/exp-1.webp", caption = "Travelinkedd expedition group" },
                new { src = "/images/gallery/exp-2.webp", caption = "Mountain convoy stop" },
                new { src = "/images/gallery/exp-3.webp", caption = "Motorcycle riders on pass" },
                new { src = "/images/gallery/exp-4.webp", caption = "Trans-Himalayan highway" },
                new { src = "/images/gallery/exp-5.webp", caption = "Winter Spiti 2.0 4x4 drive" },
                new { src = "/images/gallery/exp-6.webp", caption = "Snow-capped mountain pass" },
                new { src = "/images/gallery/exp-7.webp", caption = "Expedition camp moments" },
                new { src = "/images/gallery/exp-8.webp", caption = "Overland trail exploration" },
                new { src = "/images/hero/dsc1903.jpg", caption = "High-Altitude Himalayan Convoy" },
                new { src = "/images/expeditions/khardungla.jpg", caption = "Khardung La Pass" },
                new { src = "/images/expeditions/pangong.jpg", caption = "Pangong Tso Shoreline" },
                new { src = "/images/gallery/muktinath-peaks.png", caption = "Muktinath Himalayan Peaks" }
            }),
            Status = PublicationStatus.Published, DisplayOrder = 3, PublishedAtUtc = DateTime.UtcNow
        });

        EnsureCms(new CmsEntry
        {
            ContentType = "HomepageSection", Slug = "home-story-strip",
            Title = "Quick Destination Stories",
            Subtitle = "Circular Story Strip",
            MetadataJson = JsonSerializer.Serialize(new[]
            {
                new { name = "Ladakh", img = "/images/expeditions/ladakh.jpg", href = "/expeditions/ladakh-expedition" },
                new { name = "Tibet", img = "/images/hero/banner-4.webp", href = "/expeditions/tibet-expedition" },
                new { name = "Spiti Valley", img = "/images/expeditions/spiti-drone.jpg", href = "/expeditions/spiti-valley-expedition" },
                new { name = "Upper Mustang", img = "/images/expeditions/mustang-real.jpg", href = "/expeditions/upper-mustang-expedition" },
                new { name = "Bhutan", img = "/images/expeditions/bhutan.jpg", href = "/expeditions/bhutan-motorcycle-expedition" },
                new { name = "Manang", img = "/images/expeditions/manang-real.jpg", href = "/expeditions/manang-expedition" },
                new { name = "Sikkim", img = "/images/expeditions/sikkim-full.jpg", href = "/expeditions/sikkim-luxury-motorcycle-expedition" },
                new { name = "Zanskar", img = "/images/expeditions/zanskar-full.jpg", href = "/expeditions/zanskar-4wd-motorcycle-expedition" },
                new { name = "Kyrgyzstan", img = "/images/expeditions/kyrgyzstan-clean.png", href = "/expeditions/kyrgyzstan-winter-4x4-expedition" },
                new { name = "Mongolia", img = "/images/expeditions/mongolia-real.jpg", href = "/expeditions/mongolia-expedition" }
            }),
            Status = PublicationStatus.Published, DisplayOrder = 4, PublishedAtUtc = DateTime.UtcNow
        });

        EnsureCms(new CmsEntry
        {
            ContentType = "HomepageSection", Slug = "home-inbound-tours",
            Title = "Curated Journeys Across India & Nepal",
            Subtitle = "Travelinkedd Inbound",
            Summary = "You choose your travel dates and we curate it for you—perfect travel plans tailored around your group.",
            MetadataJson = JsonSerializer.Serialize(new[]
            {
                new { country = "India", title = "Kerala", subtitle = "God’s Own Country", image = "/images/destinations/kerala-munnar.jpg", href = "/destinations/india" },
                new { country = "India", title = "Rajasthan", subtitle = "Epitome of Heritage", image = "/images/expeditions/rajasthan-full.jpg", href = "/destinations/india" },
                new { country = "India", title = "Ladakh", subtitle = "The Land of High Passes", image = "/images/expeditions/ladakh.jpg", href = "/expeditions/ladakh-expedition" },
                new { country = "Nepal", title = "Manang", subtitle = "The gateway to Thorong La Pass or Tilicho Lake", image = "/images/expeditions/manang-real.jpg", href = "/expeditions/manang-expedition" },
                new { country = "Nepal", title = "Upper Mustang", subtitle = "The Forbidden Kingdom of Nepal", image = "/images/expeditions/mustang-real.jpg", href = "/expeditions/upper-mustang-expedition" }
            }),
            Status = PublicationStatus.Published, DisplayOrder = 5, PublishedAtUtc = DateTime.UtcNow
        });

        EnsureCms(new CmsEntry
        {
            ContentType = "HomepageSection", Slug = "home-glimpse-deck",
            Title = "Catch a Glimpse Presentation Deck",
            Subtitle = "Our Expeditions Presentation",
            MetadataJson = JsonSerializer.Serialize(new[]
            {
                new { src = "/images/gallery/deck-2.jpg", title = "Travelinkedd Expeditions — Slide 1" },
                new { src = "/images/gallery/deck-3.jpg", title = "Travelinkedd Expeditions — Slide 2" },
                new { src = "/images/gallery/deck-4.jpg", title = "Travelinkedd Expeditions — Slide 3" },
                new { src = "/images/gallery/deck-5.jpg", title = "Travelinkedd Expeditions — Slide 4" },
                new { src = "/images/gallery/deck-6.jpg", title = "Travelinkedd Expeditions — Slide 5" },
                new { src = "/images/gallery/deck-7.jpg", title = "Travelinkedd Expeditions — Slide 6" },
                new { src = "/images/gallery/deck-8.jpg", title = "Travelinkedd Expeditions — Slide 7" },
                new { src = "/images/gallery/deck-9.jpg", title = "Travelinkedd Expeditions — Slide 8" },
                new { src = "/images/gallery/deck-10.jpg", title = "Travelinkedd Expeditions — Slide 9" }
            }),
            Status = PublicationStatus.Published, DisplayOrder = 6, PublishedAtUtc = DateTime.UtcNow
        });

        EnsureCms(new CmsEntry
        {
            ContentType = "HomepageSection", Slug = "home-travel-memories",
            Title = "Inspiring Stories & Travel Memories",
            Subtitle = "Travelinkedd Expeditions",
            Summary = "On our tours, we ensure that you enjoy every stage of the journey and love to cherish and relive the moments again and again.",
            MetadataJson = JsonSerializer.Serialize(new[]
            {
                new { title = "11 Days Upper Mustang SUV Trip, Nepal", image = "/images/expeditions/upper-mustang.jpg" },
                new { title = "IMOK Pajero Group Tour", image = "/images/gallery/exp-1.webp" },
                new { title = "Manang SUV Self-Drive Tour", image = "/images/expeditions/manang.jpg" },
                new { title = "Kashmir SUV Self-Drive Tour", image = "/images/gallery/exp-2.webp" },
                new { title = "Ranthambore Safari Tour", image = "/images/expeditions/rajasthan.jpg" },
                new { title = "Lower Mustang, Muktinath Tour", image = "/images/gallery/muktinath-peaks.png" },
                new { title = "Himachal SUV Self-Drive Tour", image = "/images/gallery/exp-5.webp" },
                new { title = "Ladakh SUV Self-Drive Tour", image = "/images/expeditions/pangong.jpg" }
            }),
            Status = PublicationStatus.Published, DisplayOrder = 7, PublishedAtUtc = DateTime.UtcNow
        });

        // Navigation Trees
        EnsureCms(new CmsEntry
        {
            ContentType = "Navigation", Slug = "primary-nav",
            Title = "Primary Navigation",
            MetadataJson = JsonSerializer.Serialize(new object[]
            {
                new { label = "Home", href = "/" },
                new { label = "About Us", href = "/about" },
                new
                {
                    label = "Destinations", href = "/expeditions",
                    children = new[]
                    {
                        new { label = "Tibet", href = "/expeditions/tibet-expedition", description = "Bike & 4x4 • 14–16 Days", image = "/images/hero/banner-4.webp" },
                        new { label = "Spiti Valley", href = "/expeditions/spiti-valley-expedition", description = "Bike & 4x4 • 9 Days", image = "/images/expeditions/spiti-drone.jpg" },
                        new { label = "Upper Mustang, Nepal", href = "/expeditions/upper-mustang-expedition", description = "Bike & 4x4 • 9–12 Days", image = "/images/expeditions/mustang-real.jpg" },
                        new { label = "Ladakh", href = "/expeditions/ladakh-expedition", description = "Bike & 4x4 • 11–12 Days", image = "/images/expeditions/ladakh.jpg" },
                        new { label = "Bhutan", href = "/expeditions/bhutan-motorcycle-expedition", description = "Bike & 4x4 • 8–9 Days", image = "/images/expeditions/bhutan.jpg" },
                        new { label = "Manang", href = "/expeditions/manang-expedition", description = "Bike & 4x4 • 8 Days", image = "/images/expeditions/manang-real.jpg" },
                        new { label = "Everest Base Camp", href = "/expeditions/everest-base-camp-expedition", description = "Bike & 4x4 • 2,749 km", image = "/images/expeditions/ebc-real.jpg" },
                        new { label = "Mongolia", href = "/expeditions/mongolia-expedition", description = "Bike & 4x4 • 11 Days", image = "/images/expeditions/mongolia-real.jpg" },
                        new { label = "Kyrgyzstan", href = "/expeditions/kyrgyzstan-winter-4x4-expedition", description = "Winter 4x4 • 9 Days", image = "/images/expeditions/kyrgyzstan-clean.png" },
                        new { label = "Zanskar & Sikkim", href = "/expeditions", description = "2027 Special Expeditions", image = "/images/expeditions/sikkim-full.jpg" }
                    }
                },
                new { label = "Travel Memories", href = "/travel-memories" },
                new { label = "Tour Glimpses", href = "/tour-glimpses" },
                new { label = "Contact", href = "/contact" }
            }),
            Status = PublicationStatus.Published, DisplayOrder = 1, PublishedAtUtc = DateTime.UtcNow
        });

        // 7 Real Verified Testimonials
        EnsureCms(new CmsEntry { ContentType = "Testimonial", Slug = "vinod-kumar", Title = "Vinod Kumar", Subtitle = "Multi-Expedition Guest", BodyHtml = "<p>I have known Arpan for years now. He is an awesome trip planner—can vouch for his credibility and trip management skills.</p>", Status = PublicationStatus.Published, DisplayOrder = 1, PublishedAtUtc = DateTime.UtcNow });
        EnsureCms(new CmsEntry { ContentType = "Testimonial", Slug = "ashish-kumar", Title = "Ashish Kumar", Subtitle = "Himalayan Overland", BodyHtml = "<p>Right guidance and the right timing—it is utmost required for exotic trips. Arpan is a PRO, period!</p>", Status = PublicationStatus.Published, DisplayOrder = 2, PublishedAtUtc = DateTime.UtcNow });
        EnsureCms(new CmsEntry { ContentType = "Testimonial", Slug = "shadan-raza-ahmed", Title = "Shadan Raza Ahmed", Subtitle = "Sikkim Family Expedition", BodyHtml = "<p>My family had the pleasure of embarking on a remarkable trip to Sikkim with the help of Arpan Dasgupta (Travelinkedd), and it was a fantastic experience that exceeded all expectations!</p>", Status = PublicationStatus.Published, DisplayOrder = 3, PublishedAtUtc = DateTime.UtcNow });
        EnsureCms(new CmsEntry { ContentType = "Testimonial", Slug = "arjun-sharma", Title = "Arjun Sharma", Subtitle = "Motorcycle & 4x4 Tours", BodyHtml = "<p>One of the best in the business. Have traveled with them extensively and I can give my word that you won’t be disappointed—you will come back with a new perspective of life.</p>", Status = PublicationStatus.Published, DisplayOrder = 4, PublishedAtUtc = DateTime.UtcNow });
        EnsureCms(new CmsEntry { ContentType = "Testimonial", Slug = "deepankur-verma", Title = "Deepankur Verma", Subtitle = "Curated Expedition", BodyHtml = "<p>We had a truly wonderful experience and enjoyed beautifully curated tours that exceeded our expectations, making our trip unforgettable.</p>", Status = PublicationStatus.Published, DisplayOrder = 5, PublishedAtUtc = DateTime.UtcNow });
        EnsureCms(new CmsEntry { ContentType = "Testimonial", Slug = "naga", Title = "NAGA", Subtitle = "Long-Haul Overland", BodyHtml = "<p>The desire of long travel, away from home for weeks together, exploring new unknown territory, driving one’s own vehicle or joining the convoy shouldn’t remain as a dream.</p>", Status = PublicationStatus.Published, DisplayOrder = 6, PublishedAtUtc = DateTime.UtcNow });
        EnsureCms(new CmsEntry { ContentType = "Testimonial", Slug = "shilpa-natu", Title = "Shilpa Natu", Subtitle = "Road Trip Convoy (Since 2018)", BodyHtml = "<p>Honestly, a road trip with Arpan since May 2018 was nothing short of a soul-stirring journey—crossing majestic landscapes and forging lifelong bonds with fellow travellers.</p>", Status = PublicationStatus.Published, DisplayOrder = 7, PublishedAtUtc = DateTime.UtcNow });

        // 10 Exact Verified FAQs
        EnsureCms(new CmsEntry { ContentType = "Faq", Slug = "faq-join-middle", Title = "Is it possible for me to join in the middle of the trip?", Subtitle = "Booking", BodyHtml = "<p>Our guided trips require everyone to start the trip from the mentioned location on the scheduled date. However, if you are looking to join en-route to the destination, please reach out to our team so we can evaluate feasibility for your specific expedition.</p>", Status = PublicationStatus.Published, DisplayOrder = 1, PublishedAtUtc = DateTime.UtcNow });
        EnsureCms(new CmsEntry { ContentType = "Faq", Slug = "faq-why-travelinkedd", Title = "Why should I travel with Travelinkedd instead of on my own?", Subtitle = "Logistics", BodyHtml = "<p>At Travelinkedd, we meticulously curate every expedition to provide unique and unforgettable experiences. Our team of experts has personally explored the destinations, and we back every convoy with vetted stays, permits, recovery gear, mechanic support, and emergency oxygen.</p>", Status = PublicationStatus.Published, DisplayOrder = 2, PublishedAtUtc = DateTime.UtcNow });
        EnsureCms(new CmsEntry { ContentType = "Faq", Slug = "faq-meals-included", Title = "Is every meal covered and included in the package?", Subtitle = "Logistics", BodyHtml = "<p>The package includes all meals mentioned in your expedition itinerary, carefully curated by our team, including main meals and tea breaks as specified. Please review your specific itinerary for exact meal inclusions.</p>", Status = PublicationStatus.Published, DisplayOrder = 3, PublishedAtUtc = DateTime.UtcNow });
        EnsureCms(new CmsEntry { ContentType = "Faq", Slug = "faq-additional-expenses", Title = "Will there be any additional expenses not covered within the stated price?", Subtitle = "Payments", BodyHtml = "<p>We make every effort to encompass all conceivable operational expenses within the overall cost. For detailed information tailored to your specific journey (such as international flights, visas, or personal expenses), kindly refer to your expedition exclusions.</p>", Status = PublicationStatus.Published, DisplayOrder = 4, PublishedAtUtc = DateTime.UtcNow });
        EnsureCms(new CmsEntry { ContentType = "Faq", Slug = "faq-cancellation", Title = "What if I need to cancel my trip after making the payment?", Subtitle = "Booking", BodyHtml = "<p>Please refer to our Terms &amp; Conditions and Refund &amp; Cancellation Policy on the website, or contact our support team directly for expedition-specific cancellation timelines.</p>", Status = PublicationStatus.Published, DisplayOrder = 5, PublishedAtUtc = DateTime.UtcNow });
        EnsureCms(new CmsEntry { ContentType = "Faq", Slug = "faq-advance-payment", Title = "Is it necessary to make an advance payment?", Subtitle = "Payments", BodyHtml = "<p>Yes. To ensure proper trip planning and permit reservations, we require 100% payment in advance prior to departure, with a 30% deposit required to reserve your spot.</p>", Status = PublicationStatus.Published, DisplayOrder = 6, PublishedAtUtc = DateTime.UtcNow });
        EnsureCms(new CmsEntry { ContentType = "Faq", Slug = "faq-cash-payment", Title = "Is it possible to make payment in cash?", Subtitle = "Payments", BodyHtml = "<p>We exclusively accept payments via bank transfers or checks. Cash payments are not accepted.</p>", Status = PublicationStatus.Published, DisplayOrder = 7, PublishedAtUtc = DateTime.UtcNow });
        EnsureCms(new CmsEntry { ContentType = "Faq", Slug = "faq-sustainable-practices", Title = "To what extent do your trips adhere to sustainable practices?", Subtitle = "Logistics", BodyHtml = "<p>Our trips prioritize minimizing environmental impact, supporting local Himalayan and nomadic communities, and promoting responsible tourism practices across every region we visit.</p>", Status = PublicationStatus.Published, DisplayOrder = 8, PublishedAtUtc = DateTime.UtcNow });
        EnsureCms(new CmsEntry { ContentType = "Faq", Slug = "faq-no-own-vehicle", Title = "What if I don’t have my own car or motorcycle—can I still join?", Subtitle = "Vehicles", BodyHtml = "<p>Absolutely! Not having your own SUV or motorcycle is not a barrier. We can arrange rentals or a seat in our lead or sweep vehicle (where fuel/running costs are shared as applicable).</p>", Status = PublicationStatus.Published, DisplayOrder = 9, PublishedAtUtc = DateTime.UtcNow });
        EnsureCms(new CmsEntry { ContentType = "Faq", Slug = "faq-rent-vehicle", Title = "Can I rent a Motorcycle or 4WD vehicle for the tour?", Subtitle = "Vehicles", BodyHtml = "<p>Yes, you can rent both motorcycles and 4WD vehicles. For motorcycles, Travelinkedd handles the process end-to-end. For SUVs, we facilitate you with our vetted rental partner while documentation and liability remain with the rental agreement.</p>", Status = PublicationStatus.Published, DisplayOrder = 10, PublishedAtUtc = DateTime.UtcNow });

        // 4 Exact Verified Journal / Blog Dispatches
        EnsureCms(new CmsEntry
        {
            ContentType = "Blog", Slug = "winter-spiti-expedition-smart-prep",
            Title = "Winter Spiti 2.0: What Smart Expedition Prep Actually Protects",
            Subtitle = "4WD Overland",
            Summary = "Snow-covered mountain passes look magical—until you are digging tires out of a three-foot drift at dusk. Here is how buffer days, winter rubber, and convoy comms turn risk into magic.",
            BodyHtml = "<p>Snow-covered mountain passes look magical on camera—until you are digging your tires out of a three-foot drift at dusk. Planning a winter self-drive expedition is not red tape; it is the difference between carving unforgettable curves and waiting on a tow truck that cannot reach you.</p><p>During our Winter Spiti Expedition 2.0 Edition, four pillars protected the convoy from start to finish:</p><p>1. Route &amp; Weather Windows: We build buffer days for pass closures, altitude shifts, and black ice so the group is never racing a storm.</p><p>2. Rig Readiness: Proper winter rubber, traction gear, battery checks, and cold-rated fluids are non-negotiable before leaving base.</p><p>3. Pace &amp; Bailouts: Realistic daily mileage paired with pre-vetted backup stays whenever a high pass shuts down.</p><p>4. Real-Time Support: Offline maps, radio comms, and a disciplined convoy plan when cellular service drops completely.</p><p>When the logistics are locked in, your crew gets the fun part: golden-hour stops, hot chai, and zero panic.</p>",
            MetadataJson = JsonSerializer.Serialize(new { date = "December 28, 2026", readTime = "4 min read", image = "/images/gallery/exp-5.webp", author = "Arpan Dasgupta (ADG)" }),
            Status = PublicationStatus.Published, DisplayOrder = 1, PublishedAtUtc = DateTime.UtcNow
        });

        EnsureCms(new CmsEntry
        {
            ContentType = "Blog", Slug = "sikkim-luxury-helicopter-motorcycle-expedition",
            Title = "Sikkim Like Never Before: Helicopter Arrival & High-Altitude Riding",
            Subtitle = "Motorcycle",
            Summary = "From a scenic helicopter transfer out of Bagdogra to Gangtok, to riding Tsomgo Lake, Nathula Pass, Gurudongmar Lake, and Zero Point in luxury.",
            BodyHtml = "<p>Our Sikkim Luxury Motorcycle Expedition blends effortless arrival with raw Himalayan riding. Guests bypass long approach highways with a Day 1 helicopter transfer from Bagdogra to Gangtok.</p><p>From Gangtok, the route unfolds across East Sikkim—Tsomgo Lake, Nathula Pass, Baba Mandir, and the iconic Zuluk loops—before turning north through Lachen toward sacred Gurudongmar Lake and Yumthang Valley.</p><p>With full mechanical backup, restricted area permits, and luxury mountain retreats, riders focus purely on the road ahead.</p>",
            MetadataJson = JsonSerializer.Serialize(new { date = "December 28, 2026", readTime = "3 min read", image = "/images/expeditions/sikkim.jpg", author = "Travelinkedd Editorial" }),
            Status = PublicationStatus.Published, DisplayOrder = 2, PublishedAtUtc = DateTime.UtcNow
        });

        EnsureCms(new CmsEntry
        {
            ContentType = "Blog", Slug = "conquering-winter-wonderland-kyrgyzstan-4x4",
            Title = "Conquering the Winter Wonderland of Kyrgyzstan in a Toyota 4Runner",
            Subtitle = "International 4x4",
            Summary = "Nine days across Bishkek, Issyk-Köl, Karakol, Altyn-Arashan hot springs, and authentic Kyrgyz yurt stays—limited to just 6 seats.",
            BodyHtml = "<p>This February, trade ordinary holidays for an extraordinary winter adventure across the snow-draped Tian Shan mountains of Kyrgyzstan.</p><p>Driving a capable Toyota 4Runner alongside an experienced local guide, our 9-day circuit links Bishkek, Burana, Chon Kemin, Issyk-Köl, Karakol, Altyn-Arashan hot springs, Jyrgalan, Jeti-Ögüz, Bokonbaevo, and Kochkor.</p><p>Intimate by design—capped at just 6 seats—the expedition balances thrilling winter 4x4 driving with warm traditional yurt hospitality.</p>",
            MetadataJson = JsonSerializer.Serialize(new { date = "December 29, 2026", readTime = "4 min read", image = "/images/expeditions/kyrgyzstan.jpg", author = "Travelinkedd Editorial" }),
            Status = PublicationStatus.Published, DisplayOrder = 3, PublishedAtUtc = DateTime.UtcNow
        });

        EnsureCms(new CmsEntry
        {
            ContentType = "Blog", Slug = "bhutan-motorcycle-expedition-beyond-borders",
            Title = "Beyond Borders: Riding the Himalayan Kingdom of Bhutan",
            Subtitle = "Motorcycle",
            Summary = "Phuentsholing, Thimphu, Dochula Pass, Punakha, Phobjikha, Paro & Tiger’s Nest—discover why Bhutan is pure magic on two wheels.",
            BodyHtml = "<p>Few countries welcome motorcyclists with the serenity and grandeur of Bhutan. Smooth mountain switchbacks wind past prayer-flag-draped passes like Dochula before dropping into lush river valleys in Punakha and Phobjikha.</p><p>Travelinkedd handles all permits, Sustainable Development Fees, heritage stays, and backup logistics so every rider experiences Bhutan with complete peace of mind.</p>",
            MetadataJson = JsonSerializer.Serialize(new { date = "December 29, 2026", readTime = "3 min read", image = "/images/expeditions/bhutan.jpg", author = "Travelinkedd Editorial" }),
            Status = PublicationStatus.Published, DisplayOrder = 4, PublishedAtUtc = DateTime.UtcNow
        });

        if (!await db.NotificationTemplates.AnyAsync(ct))
        {
            db.NotificationTemplates.AddRange(
                new NotificationTemplate { TemplateKey = "booking.confirmed", Channel = "Email", Subject = "Travelinkedd Booking Confirmed — {{bookingReference}}", BodyTemplate = "Dear {{customerName}}, your expedition booking {{bookingReference}} is confirmed.", IsActive = true },
                new NotificationTemplate { TemplateKey = "payment.received", Channel = "Email", Subject = "Payment Receipt — {{bookingReference}}", BodyTemplate = "Thank you {{customerName}}, payment has been recorded against {{bookingReference}}.", IsActive = true },
                new NotificationTemplate { TemplateKey = "documents.reminder", Channel = "WhatsApp", Subject = "Document Upload Reminder", BodyTemplate = "Hi {{customerName}}, please upload pending travel documents for {{bookingReference}}.", IsActive = true }
            );
        }

        // System Settings (Website Identity, Contact, Social, Business)
        var existingSettings = (await db.SystemSettings.AsNoTracking()
            .Select(s => new { s.Section, s.Key })
            .ToListAsync(ct))
            .Select(s => $"{s.Section}:{s.Key}")
            .ToHashSet(StringComparer.OrdinalIgnoreCase);

        void EnsureSetting(string section, string key, string value, string description, bool isSecret = false)
        {
            if (existingSettings.Add($"{section}:{key}"))
                db.SystemSettings.Add(new SystemSetting { Section = section, Key = key, Value = value, IsSecret = isSecret, Description = description });
        }

        EnsureSetting("General", "CompanyLegalName", "Travelinkedd Odysseys LLP", "Verified registered entity name");
        EnsureSetting("General", "BrandName", "Travelinkedd", "Public brand name");
        EnsureSetting("General", "Tagline", "Beyond the Ordinary — Guided Motorcycle & 4WD Expeditions", "Site tagline & SEO title suffix");
        EnsureSetting("General", "Description", "Travelinkedd Expeditions curates luxury motorcycle and 4WD self-drive adventures across the Himalayas, Nepal, Bhutan, Tibet, Mongolia, Kyrgyzstan, and beyond.", "Site meta description");
        EnsureSetting("General", "PartnerBadge", "Authorised Tour Partner of Royal Enfield", "Top utility strip partner badge");
        EnsureSetting("General", "GstNumber", "07AAVFT4532H1ZR", "Verified GSTIN");
        EnsureSetting("General", "WebsiteUrl", "https://travelinkedd.com", "Canonical public website URL");
        EnsureSetting("General", "ContactPhone", "+91 98111 19890", "Primary contact phone");
        EnsureSetting("General", "WhatsappIndia", "+919811119890", "Primary India WhatsApp desk");
        EnsureSetting("General", "WhatsappUS", "+12166447452", "US WhatsApp contact");
        EnsureSetting("General", "ContactEmail", "info@travelinkedd.com", "Official enquiry email");
        EnsureSetting("General", "SupportEmail", "support@travelinkedd.com", "Support email");
        EnsureSetting("General", "SupportPhone", "+91 98111 19890", "Primary expedition desk");
        EnsureSetting("General", "OfficeAddress", "Flat No 97, LIG Flat Pkt 1, Phase 2 Sector 14, Dwarka, N.S.I.T. Dwarka, South West Delhi, Post Code: 110 078, India", "Registered headquarters");

        EnsureSetting("Website", "FounderName", "Arpan Dasgupta", "Founder display name");
        EnsureSetting("Website", "FounderAlias", "ADG", "Founder alias");
        EnsureSetting("Website", "FounderTitle", "Founder & Curator-In-Chief", "Founder title");
        EnsureSetting("Website", "FounderImage", "/images/founder/arpan-portrait.jpg", "Founder portrait path");
        EnsureSetting("Website", "FounderYoutubeId", "LHjqi0khw6Y", "Founder feature YouTube ID");
        EnsureSetting("Website", "AnnouncementBanner", "2027 Expeditions Open — Bhutan, Sikkim Heli-Bike, Kyrgyzstan Winter 4x4 & Zanskar", "Top website announcement");
        EnsureSetting("Website", "BrandLogoUrl", "/images/logo/logo-travelinkedd.svg", "Header & footer logo asset");
        EnsureSetting("Website", "ExperienceYears", "22", "Years of expedition & corporate travel experience");
        EnsureSetting("Website", "AboutSectionImage", "/images/hero/intro-expeditions.png", "About Us page hero illustration");
        EnsureSetting("Website", "AboutVideoPoster", "/images/hero/himalaya-trek.jpg", "Homepage video preview poster image");
        EnsureSetting("Website", "TestimonialsBackdropImage", "/images/expeditions/pangong.jpg", "Homepage testimonials background photo");

        EnsureSetting("Social", "SocialInstagram", "https://www.instagram.com/travelinkedd/", "Instagram profile URL");
        EnsureSetting("Social", "SocialFacebook", "https://www.facebook.com/fbtravelinkedd", "Facebook page URL");
        EnsureSetting("Social", "SocialYoutube", "https://www.youtube.com/watch?v=LHjqi0khw6Y", "YouTube channel URL");
        EnsureSetting("Social", "SocialLinkedin", "https://www.linkedin.com/", "LinkedIn page URL");

        EnsureSetting("Business", "SeatHoldExpiryMinutes", "30", "Reservation hold window before unpaid expiration");
        EnsureSetting("Business", "AdvanceDepositPercentage", "30", "Verified initial booking deposit rule (%)");

        // All 7 Real Associates & Leadership
        var existingEmployeeEmails = (await db.Employees.AsNoTracking()
            .Select(e => e.Email.ToLower())
            .ToListAsync(ct))
            .ToHashSet(StringComparer.OrdinalIgnoreCase);

        void EnsureEmployee(Employee emp)
        {
            if (existingEmployeeEmails.Add(emp.Email.ToLowerInvariant()))
                db.Employees.Add(emp);
        }

        EnsureEmployee(new Employee { FullName = "Arpan Dasgupta (ADG)", Email = "info@travelinkedd.com", Phone = "+91-981-111-9890", Department = "Delhi, India", RoleTitle = "Founder & Curator-In-Chief", IsExpeditionLeader = true, IsActive = true, ImageUrl = "/images/founder/arpan-portrait.jpg" });
        EnsureEmployee(new Employee { FullName = "Aditya", Email = "aditya.uk@travelinkedd.com", Phone = "+44-794-386-6487", Department = "London, United Kingdom", RoleTitle = "International Associate — UK", IsExpeditionLeader = false, IsActive = true, ImageUrl = "/images/team/aditya-uk.jpg" });
        EnsureEmployee(new Employee { FullName = "Ashish Kumaar", Email = "ashish.nl@travelinkedd.com", Phone = "+31-685-744-757", Department = "Amsterdam Region, Netherlands", RoleTitle = "International Associate — Europe", IsExpeditionLeader = false, IsActive = true, ImageUrl = "/images/team/ashish-nl.png" });
        EnsureEmployee(new Employee { FullName = "Avinash", Email = "avinash.nz@travelinkedd.com", Phone = "+64-221-956-655", Department = "Auckland, New Zealand", RoleTitle = "International Associate — Oceania", IsExpeditionLeader = false, IsActive = true, ImageUrl = "/images/team/avinash-nz.png" });
        EnsureEmployee(new Employee { FullName = "Jags", Email = "jags.usa@travelinkedd.com", Phone = "+1-971-258-3838", Department = "Minneapolis, MN, USA", RoleTitle = "International Associate — North America", IsExpeditionLeader = false, IsActive = true, ImageUrl = "/images/team/jags-usa.jpg" });
        EnsureEmployee(new Employee { FullName = "Shariq Martin", Email = "shariq.au@travelinkedd.com", Phone = "+61-410-566-961", Department = "Perth, Australia", RoleTitle = "International Associate — Australia", IsExpeditionLeader = false, IsActive = true, ImageUrl = "/images/team/shariq-au.png" });
        EnsureEmployee(new Employee { FullName = "Aayush Gurung", Email = "aayush.np@travelinkedd.com", Phone = "+977-981-414-9809", Department = "Pokhara, Nepal", RoleTitle = "Expedition Associate — Nepal", IsExpeditionLeader = true, IsActive = true, ImageUrl = "/images/team/aayush-nepal.png" });

        // Migrate any legacy associate rows that stored photo path inside Notes
        var legacyEmployees = await db.Employees.Where(e => e.ImageUrl == null && e.Notes != null).ToListAsync(ct);
        foreach (var le in legacyEmployees)
        {
            if (le.Notes!.StartsWith('/') || le.Notes.StartsWith("http", StringComparison.OrdinalIgnoreCase))
            {
                le.ImageUrl = le.Notes;
                le.Notes = null;
            }
        }

        await db.SaveChangesAsync(ct);
    }
}
