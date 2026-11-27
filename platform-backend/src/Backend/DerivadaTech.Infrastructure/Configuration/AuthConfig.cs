using System.Text;
using DerivadaTech.Domain.Aggregates.Employee;
using DerivadaTech.Infrastructure.Security;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.IdentityModel.Tokens;

namespace DerivadaTech.Infrastructure.Configuration;

public static class AuthConfig
{
    public static IServiceCollection AddSecurity(this IServiceCollection services, IConfiguration configuration)
    {
        var secret = configuration["Jwt:Secret"]
            ?? throw new InvalidOperationException("Jwt:Secret is not configured. Set the Jwt__Secret environment variable.");

        if (Encoding.UTF8.GetByteCount(secret) < 32)
            throw new InvalidOperationException("Jwt:Secret must be at least 32 bytes long.");

        var issuer = configuration["Jwt:Issuer"]
            ?? throw new InvalidOperationException("Jwt:Issuer is not configured.");
        var audience = configuration["Jwt:Audience"]
            ?? throw new InvalidOperationException("Jwt:Audience is not configured.");

        var key = Encoding.UTF8.GetBytes(secret);
        var aspnetEnv = Environment.GetEnvironmentVariable("ASPNETCORE_ENVIRONMENT") ?? "Production";
        var isDevelopment = string.Equals(aspnetEnv, "Development", StringComparison.OrdinalIgnoreCase);

        services.AddAuthentication(options =>
        {
            options.DefaultAuthenticateScheme = JwtBearerDefaults.AuthenticationScheme;
            options.DefaultChallengeScheme = JwtBearerDefaults.AuthenticationScheme;
        })
        .AddJwtBearer(options =>
        {
            options.RequireHttpsMetadata = !isDevelopment;
            options.SaveToken = true;
            options.MapInboundClaims = false;
            options.TokenValidationParameters = new TokenValidationParameters
            {
                ValidateIssuerSigningKey = true,
                IssuerSigningKey = new SymmetricSecurityKey(key),
                ValidateIssuer = true,
                ValidIssuer = issuer,
                ValidateAudience = true,
                ValidAudience = audience,
                ValidateLifetime = true,
                ValidAlgorithms = new[] { SecurityAlgorithms.HmacSha256 },
                ClockSkew = TimeSpan.FromSeconds(30)
            };
        });

        services.AddSingleton<IAuthorizationHandler, AccessLevelHandler>();
        services.AddAuthorization(options =>
        {
            options.AddPolicy("CanRead", policy => policy
                .RequireAuthenticatedUser()
                .AddRequirements(new AccessLevelRequirement(AccessLevel.Read)));
            options.AddPolicy("CanWrite", policy => policy
                .RequireAuthenticatedUser()
                .AddRequirements(new AccessLevelRequirement(AccessLevel.Write)));
            // Defined for the deferred "finish a service" right; not yet applied to any endpoint.
            options.AddPolicy("CanExecute", policy => policy
                .RequireAuthenticatedUser()
                .AddRequirements(new AccessLevelRequirement(AccessLevel.Execute)));
        });

        return services;
    }
}
