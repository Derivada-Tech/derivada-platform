namespace DerivadaTech.Application.DTOs;

public sealed record DashboardMetricsResponse(
    int RegisteredEmployees,
    int ActiveServices,
    int Tasks,
    decimal MonthlyRevenue);
