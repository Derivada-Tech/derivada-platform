using DerivadaTech.Application.Abstractions;
using DerivadaTech.Application.DTOs;
using DerivadaTech.Domain.Aggregates.Employee;
using DerivadaTech.Domain.Aggregates.Services;
using DerivadaTech.Domain.Aggregates.Work;

namespace DerivadaTech.Application.Services;

public class DashboardAppService(
    IEmployeeRepository employeeRepository,
    IServiceRepository serviceRepository,
    IWorkRepository workRepository,
    ICurrentUserService currentUser)
{
    public async Task<DashboardMetricsResponse> GetMetricsAsync(CancellationToken ct = default)
    {
        var employees = await employeeRepository.GetAllAsync(currentUser.UserId, ct);
        var services = await serviceRepository.GetAllAsync(currentUser.UserId, ct);
        var works = await workRepository.GetAllByUserAsync(currentUser.UserId, ct);

        var currentMonthStart = new DateTime(DateTime.UtcNow.Year, DateTime.UtcNow.Month, 1, 0, 0, 0, DateTimeKind.Utc);
        var nextMonthStart = currentMonthStart.AddMonths(1);

        var currentMonthWorkIds = services
            .Where(service => service.CreatedAtUtc >= currentMonthStart && service.CreatedAtUtc < nextMonthStart)
            .SelectMany(service => service.Items.Select(item => item.WorkId))
            .ToHashSet();

        var monthlyRevenue = works
            .Where(work => currentMonthWorkIds.Contains(work.Id))
            .Sum(CalculateWorkTotal);

        return new DashboardMetricsResponse(
            employees.Count,
            services.Count(IsActiveService),
            services.Sum(service => service.Items.Count),
            monthlyRevenue);
    }

    private static bool IsActiveService(Service service) =>
        service.Status is ServiceStatus.pending or ServiceStatus.in_progress;

    private static decimal CalculateWorkTotal(Work work)
    {
        var materialsTotal = work.Materials.Sum(material => material.UnitValue * material.Quantity);
        var extraCostsTotal = work.ExtraCosts.Sum(extraCost => extraCost.Value);
        var allocationsTotal = work.Allocations.Sum(allocation => allocation.EstimatedHours * allocation.HourlyRate);

        return materialsTotal + extraCostsTotal + allocationsTotal;
    }
}
