using System.Reflection;
using FluentValidation;
using Mapster;
using Microsoft.Extensions.DependencyInjection;
using Travelinkedd.Application.Auth.Services;
using Travelinkedd.Application.Bookings;
using Travelinkedd.Application.Catalog;
using Travelinkedd.Application.Cms;
using Travelinkedd.Application.Finance;
using Travelinkedd.Application.Operations;
using Travelinkedd.Application.Public;
using Travelinkedd.Application.System;
using Travelinkedd.Application.Users;

namespace Travelinkedd.Application;

public static class DependencyInjection
{
    public static IServiceCollection AddApplication(this IServiceCollection services)
    {
        services.AddValidatorsFromAssembly(Assembly.GetExecutingAssembly());
        services.AddMapster();
        services.AddScoped<IAuthService, AuthService>();
        services.AddScoped<IUsersAndRolesService, UsersAndRolesService>();
        services.AddScoped<ICatalogService, CatalogService>();
        services.AddScoped<ICustomerAndCrmService, CustomerAndCrmService>();
        services.AddScoped<IBookingService, BookingService>();
        services.AddScoped<IPricingAndCouponService, PricingAndCouponService>();
        services.AddScoped<IPaymentAndRefundService, PaymentAndRefundService>();
        services.AddScoped<ICmsAndNotificationService, CmsAndNotificationService>();
        services.AddScoped<IOperationsAndDocumentsService, OperationsAndDocumentsService>();
        services.AddScoped<IDashboardReportsAndSettingsService, DashboardReportsAndSettingsService>();
        services.AddScoped<IPublicPortalService, PublicPortalService>();
        return services;
    }
}
