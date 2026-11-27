namespace DerivadaTech.Application.DTOs;

public record TokenResponse(string AccessToken, string RefreshToken);
public record RefreshRequest(string AccessToken, string RefreshToken);