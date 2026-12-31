using System.Text;
using Hangfire;
using Hangfire.PostgreSql;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Options;
using Microsoft.IdentityModel.Tokens;
using Travelinkedd.Application.Common.Interfaces;
using Travelinkedd.Infrastructure.BackgroundJobs;
using Travelinkedd.Infrastructure.Payments;
using Travelinkedd.Infrastructure.Security;
using Travelinkedd.Infrastructure.Services;
using Travelinkedd.Infrastructure.Storage;

namespace Travelinkedd.Infrastructure;

public static class DependencyInjection
{
    public static IServiceCollection AddInfrastructure(this IServiceCollection services, IConfiguration configuration)
    {
        services.Configure<JwtOptions>(configuration.GetSection(JwtOptions.SectionName));

        services.AddSingleton<IDateTimeProvider, SystemDateTimeProvider>();
        services.AddSingleton<IPasswordHasher, Pbkdf2PasswordHasher>();
        services.AddScoped<IJwtTokenService, JwtTokenService>();
        services.AddScoped<IAuditLogger, AuditLogger>();
        services.AddScoped<IPaymentProvider, HmacPaymentProvider>();
        services.AddScoped<ISeatReservationCleanupService, SeatReservationCleanupService>();
        services.AddScoped<IObjectStorageService, LocalAndSignedObjectStorageService>();

        services.AddAuthentication(options =>
        {
            options.DefaultAuthenticateScheme = JwtBearerDefaults.AuthenticationScheme;
            options.DefaultChallengeScheme = JwtBearerDefaults.AuthenticationScheme;
        }).AddJwtBearer();

        services.AddOptions<JwtBearerOptions>(JwtBearerDefaults.AuthenticationScheme)
            .Configure<IOptions<JwtOptions>>((jwtBearerOptions, jwtOptsAccessor) =>
            {
                var jwtOptions = jwtOptsAccessor.Value;
                if (string.IsNullOrWhiteSpace(jwtOptions.SecretKey) || jwtOptions.SecretKey.Length < 32)
                {
                    throw new InvalidOperationException("Jwt:SecretKey must be configured (min 32 characters).");
                }

                jwtBearerOptions.TokenValidationParameters = new TokenValidationParameters
                {
                    ValidateIssuer = true,
                    ValidateAudience = true,
                    ValidateLifetime = true,
                    ValidateIssuerSigningKey = true,
                    ValidIssuer = jwtOptions.Issuer,
                    ValidAudience = jwtOptions.Audience,
                    IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwtOptions.SecretKey)),
                    ClockSkew = TimeSpan.FromSeconds(30)
                };
            });

        var hangfireEnabled = configuration.GetValue<bool>("Hangfire:Enabled");
        var connectionString = configuration.GetConnectionString("DefaultConnection");
        if (hangfireEnabled && !string.IsNullOrWhiteSpace(connectionString))
        {
            services.AddHangfire(config =>
                config.SetDataCompatibilityLevel(CompatibilityLevel.Version_180)
                    .UseSimpleAssemblyNameTypeSerializer()
                    .UseRecommendedSerializerSettings()
                    .UsePostgreSqlStorage(opts => opts.UseNpgsqlConnection(connectionString)));
            services.AddHangfireServer();
        }

        return services;
    }
}
