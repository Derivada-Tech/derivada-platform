namespace DerivadaTech.Application.DTOs;

public record AddressDto(
    string? Street,
    string? Number,
    string? Complement,
    string? Neighborhood,
    string? PostalCode,
    string? City);

public record CreateCustomerRequest(
    string Name,
    string? Cnpj,
    string? Email,
    string? Phone,
    AddressDto? Address);

public record UpdateCustomerRequest(
    string Name,
    string? Cnpj,
    string? Email,
    string? Phone,
    AddressDto? Address);

public record CustomerResponse(
    Guid Id,
    string Name,
    string? Cnpj,
    string? Email,
    string? Phone,
    AddressDto? Address,
    DateTime? DeletedAtUtc,
    DateTime CreatedAtUtc,
    DateTime UpdatedAtUtc);
