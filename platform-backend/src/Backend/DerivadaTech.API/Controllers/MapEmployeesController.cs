using DerivadaTech.Application.DTOs;
using DerivadaTech.Application.Services;
using DerivadaTech.Domain.Exceptions;

namespace DerivadaTech.API.Controllers;

public static class MapEmployeesEndpointsExtensions
{
    public static IEndpointRouteBuilder MapEmployeesEndpoints(this IEndpointRouteBuilder endpoints)
    {
        var group = endpoints.MapGroup("/api/employees")
            .WithTags("Employees")
            .RequireAuthorization();

        // Mutations additionally require Write access; reads only require authentication.
        var writes = group.MapGroup("").RequireAuthorization("CanWrite");

        group.MapGet("/", async (EmployeeAppService service, CancellationToken ct) =>
            Results.Ok(await service.GetAllAsync(ct)))
            .WithName("GetEmployees");

        group.MapGet("/{id:guid}", async (Guid id, EmployeeAppService service, CancellationToken ct) =>
        {
            var employee = await service.GetByIdAsync(id, ct);
            return employee is null ? Results.NotFound() : Results.Ok(employee);
        })
        .WithName("GetEmployeeById");

        writes.MapPost("/", async (CreateEmployeeRequest request, EmployeeAppService service, CancellationToken ct) =>
        {
            var errors = Validate(request.Name, request.Email, request.HourlyRate, request.AccessLevel);
            if (errors.Count > 0) return Results.ValidationProblem(errors);

            try
            {
                var employee = await service.CreateAsync(request, ct);
                return Results.CreatedAtRoute("GetEmployeeById", new { id = employee.Id }, employee);
            }
            catch (EmailAlreadyRegisteredException ex)
            {
                return Results.Conflict(new { error = ex.Message });
            }
        })
        .WithName("CreateEmployee");

        writes.MapPut("/{id:guid}", async (Guid id, UpdateEmployeeRequest request, EmployeeAppService service, CancellationToken ct) =>
        {
            var errors = Validate(request.Name, request.Email, request.HourlyRate, request.AccessLevel);
            if (errors.Count > 0) return Results.ValidationProblem(errors);

            var employee = await service.UpdateAsync(id, request, ct);
            return employee is null ? Results.NotFound() : Results.Ok(employee);
        })
        .WithName("UpdateEmployee");

        writes.MapDelete("/{id:guid}", async (Guid id, EmployeeAppService service, CancellationToken ct) =>
            await service.DeleteAsync(id, ct) ? Results.NoContent() : Results.NotFound())
            .WithName("DeleteEmployee");

        return endpoints;
    }

    private static Dictionary<string, string[]> Validate(string name, string email, decimal hourlyRate, string accessLevel)
    {
        var errors = new Dictionary<string, string[]>();
        if (string.IsNullOrWhiteSpace(name)) errors["name"] = ["Nome é obrigatório."];
        if (string.IsNullOrWhiteSpace(email)) errors["email"] = ["Email é obrigatório."];
        if (hourlyRate < 0) errors["hourlyRate"] = ["Valor da hora deve ser positivo."];
        if (!EmployeeAppService.IsValidAccessLevel(accessLevel))
            errors["accessLevel"] = ["Nível de acesso deve ser: Read, Write ou Execute."];
        return errors;
    }
}
