using Microsoft.Extensions.Configuration;

namespace DerivadaTech.API.Configuration;

public static class EnvironmentConfigurationExtensions
{
    public static WebApplicationBuilder ConfigureEnvironmentDerivedSettings(this WebApplicationBuilder builder)
    {
        ConfigureDefaultConnectionString(builder.Configuration);
        return builder;
    }

    private static void ConfigureDefaultConnectionString(IConfiguration configuration)
    {
        if (!string.IsNullOrWhiteSpace(configuration.GetConnectionString("DefaultConnection")))
            return;

        var host = Environment.GetEnvironmentVariable("POSTGRES_HOST") ?? "localhost";
        var port = Environment.GetEnvironmentVariable("POSTGRES_PORT") ?? "5432";
        var user = GetRequiredEnvironmentVariable("POSTGRES_USER");
        var password = GetRequiredEnvironmentVariable("POSTGRES_PASSWORD");
        var database = GetRequiredEnvironmentVariable("POSTGRES_DB");

        configuration["ConnectionStrings:DefaultConnection"] =
            $"Host={host};Port={port};Database={database};Username={user};Password={password}";
    }

    private static string GetRequiredEnvironmentVariable(string key)
    {
        return Environment.GetEnvironmentVariable(key)
            ?? throw new InvalidOperationException($"{key} is not set.");
    }
}
