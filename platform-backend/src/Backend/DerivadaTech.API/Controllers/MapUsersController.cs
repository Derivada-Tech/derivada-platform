using DerivadaTech.Domain.Aggregates.Users;
using DerivadaTech.Domain.Interfaces;
using Microsoft.AspNetCore.Identity;

namespace DerivadaTech.API.Controllers;

public static class MapUsersEndpointsExtensions
{
    public static IEndpointRouteBuilder MapUsersEndpoints(this IEndpointRouteBuilder endpoints)
    {
        var group = endpoints.MapGroup("/api/users")
            .WithTags("Users");

        group.MapGet("/", async (IUserRepository userRepository, CancellationToken cancellationToken) =>
        {
            var users = await userRepository.GetAllAsync(cancellationToken);
            return Results.Ok(users.Select(MapResponse));
        })
        .WithName("GetUsers");

        group.MapGet("/{id:guid}", async (Guid id, IUserRepository userRepository, CancellationToken cancellationToken) =>
        {
            var user = await userRepository.GetByIdAsync(id, cancellationToken);
            return user is null ? Results.NotFound() : Results.Ok(MapResponse(user));
        })
        .WithName("GetUserById");

        group.MapPost("/", async (
            CreateUserRequest request,
            IUserRepository userRepository,
            IUnitOfWork unitOfWork,
            IPasswordHasher<User> passwordHasher,
            CancellationToken cancellationToken) =>
        {
            var validationError = ValidateCreateRequest(request);
            if (validationError is not null)
            {
                return validationError;
            }

            var existingUser = await userRepository.GetByEmailAsync(request.Email, cancellationToken);
            if (existingUser is not null)
            {
                return Results.Conflict(new { message = "A user with this email already exists." });
            }

            var user = User.Create(
                request.Name,
                request.Role,
                request.Email,
                request.Phone,
                request.HourlyRate,
                passwordHash: string.Empty);
            user.ChangePassword(passwordHasher.HashPassword(user, request.Password));

            await userRepository.AddAsync(user, cancellationToken);
            await unitOfWork.SaveChangesAsync(cancellationToken);

            return Results.CreatedAtRoute("GetUserById", new { id = user.Id }, MapResponse(user));
        })
        .WithName("CreateUser");

        group.MapPut("/{id:guid}", async (
            Guid id,
            UpdateUserRequest request,
            IUserRepository userRepository,
            IUnitOfWork unitOfWork,
            CancellationToken cancellationToken) =>
        {
            var validationError = ValidateUpdateRequest(request);
            if (validationError is not null)
            {
                return validationError;
            }

            var user = await userRepository.GetByIdAsync(id, cancellationToken);
            if (user is null)
            {
                return Results.NotFound();
            }

            var existingUser = await userRepository.GetByEmailAsync(request.Email, cancellationToken);
            if (existingUser is not null && existingUser.Id != id)
            {
                return Results.Conflict(new { message = "A user with this email already exists." });
            }

            user.UpdateProfile(request.Name, request.Email, request.Phone, request.HourlyRate);

            await unitOfWork.SaveChangesAsync(cancellationToken);

            return Results.Ok(MapResponse(user));
        })
        .WithName("UpdateUser");

        group.MapDelete("/{id:guid}", async (
            Guid id,
            IUserRepository userRepository,
            IUnitOfWork unitOfWork,
            CancellationToken cancellationToken) =>
        {
            var user = await userRepository.GetByIdAsync(id, cancellationToken);
            if (user is null)
            {
                return Results.NotFound();
            }

            userRepository.Remove(user);
            await unitOfWork.SaveChangesAsync(cancellationToken);

            return Results.NoContent();
        })
        .WithName("DeleteUser");

        return endpoints;
    }

    private static UserResponse MapResponse(User user) =>
        new(
            user.Id,
            user.Name,
            user.Email,
            user.Phone,
            user.Role,
            user.HourlyRate,
            user.DeletedAtUtc,
            user.CreatedAtUtc,
            user.UpdatedAtUtc);

    private static IResult? ValidateCreateRequest(CreateUserRequest request)
    {
        if (string.IsNullOrWhiteSpace(request.Name))
        {
            return Results.ValidationProblem(new Dictionary<string, string[]>
            {
                ["name"] = ["Name is required."]
            });
        }

        if (string.IsNullOrWhiteSpace(request.Email))
        {
            return Results.ValidationProblem(new Dictionary<string, string[]>
            {
                ["email"] = ["Email is required."]
            });
        }

        if (string.IsNullOrWhiteSpace(request.Password))
        {
            return Results.ValidationProblem(new Dictionary<string, string[]>
            {
                ["password"] = ["Password is required."]
            });
        }

        if (string.IsNullOrWhiteSpace(request.Phone))
        {
            return Results.ValidationProblem(new Dictionary<string, string[]>
            {
                ["phone"] = ["Phone number is required."]
            });
        }

        if (request.HourlyRate < 0)
        {
            return Results.ValidationProblem(new Dictionary<string, string[]>
            {
                ["hourlyRate"] = ["Hourly rate must be zero or greater."]
            });
        }

        return null;
    }

    private static IResult? ValidateUpdateRequest(UpdateUserRequest request)
    {
        if (string.IsNullOrWhiteSpace(request.Name))
        {
            return Results.ValidationProblem(new Dictionary<string, string[]>
            {
                ["name"] = ["Name is required."]
            });
        }

        if (string.IsNullOrWhiteSpace(request.Email))
        {
            return Results.ValidationProblem(new Dictionary<string, string[]>
            {
                ["email"] = ["Email is required."]
            });
        }

        if (string.IsNullOrWhiteSpace(request.Phone))
        {
            return Results.ValidationProblem(new Dictionary<string, string[]>
            {
                ["phone"] = ["Phone number is required."]
            });
        }

        if (request.HourlyRate < 0)
        {
            return Results.ValidationProblem(new Dictionary<string, string[]>
            {
                ["hourlyRate"] = ["Hourly rate must be zero or greater."]
            });
        }

        return null;
    }
}

public sealed record CreateUserRequest(
    string Name,
    string Email,
    string Phone,
    string Password,
    string Role,
    decimal HourlyRate);

public sealed record UpdateUserRequest(
    string Name,
    string Email,
    string Phone,
    decimal HourlyRate);

public sealed record UserResponse(
    Guid Id,
    string Name,
    string Email,
    string Phone,
    string Role,
    decimal HourlyRate,
    DateTime? DeletedAtUtc,
    DateTime CreatedAtUtc,
    DateTime UpdatedAtUtc);
