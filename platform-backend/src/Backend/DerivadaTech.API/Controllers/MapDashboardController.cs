using DerivadaTech.Application.Services;

namespace DerivadaTech.API.Controllers;

public static class MapDashboardEndpointsExtensions
{
    public static IEndpointRouteBuilder MapDashboardEndpoints(this IEndpointRouteBuilder endpoints)
    {
        var group = endpoints.MapGroup("/api/dashboard")
            .WithTags("Dashboard")
            .RequireAuthorization();

        group.MapGet("", async (DashboardAppService dashboard, CancellationToken ct) =>
            Results.Ok(await dashboard.GetMetricsAsync(ct)))
            .WithName("GetDashboardMetrics");

        return endpoints;
    }
}
