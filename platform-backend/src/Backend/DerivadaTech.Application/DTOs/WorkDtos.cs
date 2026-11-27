namespace DerivadaTech.Application.DTOs;

public sealed record CreateWorkRequest(string Name, string Description);

public sealed record UpdateWorkRequest(string Name, string Description);

public sealed record UpdateMaterialRequest(
    string Name,
    string Description,
    string Unit,
    decimal UnitValue,
    int Quantity);

public sealed record AddMaterialRequest(
    string Name,
    string Description,
    string Unit,
    decimal UnitValue,
    int Quantity);

public sealed record AddExtraCostRequest(
    string Description,
    decimal Value);

public sealed record UpdateExtraCostRequest(
    string Description,
    decimal Value);

public sealed record AllocateEmployeeRequest(
    Guid EmployeeId,
    decimal EstimatedHours,
    decimal HourlyRate);

public sealed record UpdateEmployeeAllocationRequest(
    Guid EmployeeId,
    decimal EstimatedHours,
    decimal HourlyRate);

public sealed record MaterialResponse(
    Guid Id,
    string Name,
    string Description,
    string Unit,
    decimal UnitValue,
    int Quantity);

public sealed record ExtraCostResponse(
    Guid Id,
    string Description,
    decimal Value);

public sealed record EmployeeWorkResponse(
    Guid Id,
    Guid EmployeeId,
    decimal EstimatedHours,
    decimal HourlyRate);

public sealed record WorkResponse(
    Guid Id,
    string Name,
    string Description,
    IReadOnlyCollection<MaterialResponse> Materials,
    IReadOnlyCollection<ExtraCostResponse> ExtraCosts,
    IReadOnlyCollection<EmployeeWorkResponse> Allocations);
