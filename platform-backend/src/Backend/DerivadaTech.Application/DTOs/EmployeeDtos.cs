namespace DerivadaTech.Application.DTOs;

/// <summary>
/// Creates an employee. When <see cref="Password"/> is provided the account is activated immediately
/// (no invite is issued — handy for testing); otherwise an invite token is returned for activation.
/// </summary>
public record CreateEmployeeRequest(string Name, string Email, decimal HourlyRate, string AccessLevel = "Read", string? Password = null);

public record UpdateEmployeeRequest(string Name, string Email, decimal HourlyRate, string AccessLevel = "Read");

/// <summary>
/// Employee projection. <see cref="InviteToken"/> is populated only in the response to creating an
/// employee (so the employer can pass the activation link on); it is always null elsewhere.
/// </summary>
public record EmployeeResponse(
    Guid Id,
    string Name,
    string Email,
    decimal HourlyRate,
    string AccessLevel,
    string? InviteToken = null);

public record EmployeeLoginRequest(string Email, string Password);

public record AcceptInviteRequest(string Token, string Password);
