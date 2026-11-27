using DerivadaTech.Infrastructure;
using DerivadaTech.API.Controllers;
using DerivadaTech.API.Configuration;
using DerivadaTech.Domain.Aggregates.Users;
using DerivadaTech.Application.Services;
using DerivadaTech.Infrastructure.Configuration;
using DerivadaTech.Domain.Interfaces;
using DerivadaTech.Infrastructure.Security;
using DerivadaTech.API.Security;
using DerivadaTech.Application.Abstractions;
using DerivadaTech.Infrastructure.Persistence.Contexts;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.HttpOverrides;
using Microsoft.EntityFrameworkCore;
using Scalar.AspNetCore;
using DotNetEnv;

Env.TraversePath().Load();

var builder = WebApplication.CreateBuilder(args);

builder.ConfigureEnvironmentDerivedSettings();

const string FrontendCorsPolicy = "FrontendCors";

builder.Services.Configure<ForwardedHeadersOptions>(options =>
{
    options.ForwardedHeaders =
        ForwardedHeaders.XForwardedFor |
        ForwardedHeaders.XForwardedProto |
        ForwardedHeaders.XForwardedHost;

    // Required when running behind Docker/Traefik, where proxy IPs are dynamic.
    options.KnownIPNetworks.Clear();
    options.KnownProxies.Clear();
});

builder.Services.AddCors(options =>
{
    var allowedOrigins = builder.Configuration
        .GetSection("Cors:AllowedOrigins")
        .Get<string[]>()
        ?? new[]
        {
            "http://localhost:3000",
            "https://derivada.mricardo.dev",
            "https://www.derivada.mricardo.dev"
        };

    allowedOrigins = allowedOrigins
        .Where(origin => !string.IsNullOrWhiteSpace(origin))
        .Select(origin => origin.Trim().TrimEnd('/'))
        .Distinct(StringComparer.OrdinalIgnoreCase)
        .ToArray();

    options.AddPolicy(FrontendCorsPolicy, policy =>
    {
        policy
            .WithOrigins(allowedOrigins)
            .AllowAnyHeader()
            .AllowAnyMethod()
            .WithExposedHeaders("Authorization");
    });
});

builder.Services.AddControllers();
builder.Services.AddOpenApi();
builder.Services.AddEndpointsApiExplorer();

builder.Services.AddInfrastructure(builder.Configuration);
builder.Services.AddSecurity(builder.Configuration);

builder.Services.AddHttpContextAccessor();

builder.Services.AddScoped<ICurrentUserService, CurrentUserService>();

builder.Services.AddScoped<IPasswordHasher<User>, PasswordHasher<User>>();
builder.Services.AddScoped<IPasswordHasher<DerivadaTech.Domain.Aggregates.Employee.Employee>, PasswordHasher<DerivadaTech.Domain.Aggregates.Employee.Employee>>();
builder.Services.AddScoped<IAuthService, JwtService>();

builder.Services.AddScoped<AuthAppService>();
builder.Services.AddScoped<EmployeeAuthAppService>();
builder.Services.AddScoped<CustomerAppService>();
builder.Services.AddScoped<WorkAppService>();
builder.Services.AddScoped<ServiceAppService>();
builder.Services.AddScoped<EmployeeAppService>();
builder.Services.AddScoped<DashboardAppService>();
builder.Services.AddScoped<ICadMaterialExtractorService, CadMaterialExtractorService>();

var app = builder.Build();

app.UseForwardedHeaders();

if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
    app.MapScalarApiReference();

    using var scope = app.Services.CreateScope();
    var dbContext = scope.ServiceProvider.GetRequiredService<AppDbContext>();
    dbContext.Database.Migrate();
}

// Do not use HTTPS redirection inside the container when Traefik/Coolify
// is already terminating HTTPS and forwarding requests internally over HTTP.
// app.UseHttpsRedirection();

app.UseRouting();

app.UseCors(FrontendCorsPolicy);

app.UseAuthentication();
app.UseAuthorization();

app.MapGet("/health", () => Results.Ok(new
{
    status = "healthy",
    service = "DerivadaTech.API",
    timestamp = DateTimeOffset.UtcNow
}));

app.MapControllers();

app.MapUsersEndpoints();
app.MapServicesEndpoints();
app.MapWorksEndpoints();
app.MapEmployeesEndpoints();
app.MapDashboardEndpoints();
app.MapCadEndpoints();

app.Run();