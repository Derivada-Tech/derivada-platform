namespace DerivadaTech.Application.DTOs;

public sealed record CreateServiceRequest(string Name, string Description, Guid? CustomerId = null);

public sealed record UpdateServiceRequest(string Name, string Description, Guid? CustomerId = null);

public sealed record UpdateServiceStatusRequest(string Status);

public sealed record ServiceResponse(
    Guid Id,
    string Name,
    string Description,
    string Status,
    Guid? CustomerId,
    CustomerResponse? Customer,
    IReadOnlyCollection<WorkResponse> Works);
