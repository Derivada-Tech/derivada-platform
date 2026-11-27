using DerivadaTech.Application.DTOs;
using DerivadaTech.Application.Services;

namespace DerivadaTech.API.Controllers;

public static class MapServicesEndpointsExtensions
{
    public static IEndpointRouteBuilder MapServicesEndpoints(this IEndpointRouteBuilder endpoints)
    {
        var group = endpoints.MapGroup("/api/services")
            .WithTags("Services")
            .RequireAuthorization();

        // Mutations additionally require Write access; reads only require authentication.
        var writes = group.MapGroup("").RequireAuthorization("CanWrite");

        group.MapGet("/", async (ServiceAppService service, CancellationToken ct) =>
            Results.Ok(await service.GetAllAsync(ct)))
            .WithName("GetServices");

        group.MapGet("/{id:guid}", async (Guid id, ServiceAppService service, CancellationToken ct) =>
        {
            var current = await service.GetByIdAsync(id, ct);
            return current is null ? Results.NotFound() : Results.Ok(current);
        })
        .WithName("GetServiceById");

        writes.MapPost("/", async (CreateServiceRequest request, ServiceAppService service, CancellationToken ct) =>
        {
            if (string.IsNullOrWhiteSpace(request.Name))
            {
                return Results.ValidationProblem(new Dictionary<string, string[]>
                {
                    ["name"] = ["Name is required."]
                });
            }

            var created = await service.CreateAsync(request, ct);
            if (created is null)
            {
                return Results.NotFound(new { message = "Customer not found." });
            }

            return Results.CreatedAtRoute("GetServiceById", new { id = created.Id }, created);
        })
        .WithName("CreateService");

        writes.MapPut("/{id:guid}", async (Guid id, UpdateServiceRequest request, ServiceAppService service, CancellationToken ct) =>
        {
            if (string.IsNullOrWhiteSpace(request.Name))
            {
                return Results.ValidationProblem(new Dictionary<string, string[]>
                {
                    ["name"] = ["Name is required."]
                });
            }

            var updated = await service.UpdateAsync(id, request, ct);
            return updated is null ? Results.NotFound() : Results.Ok(updated);
        })
        .WithName("UpdateService");

        writes.MapPatch("/{id:guid}", async (Guid id, UpdateServiceStatusRequest request, ServiceAppService service, CancellationToken ct) =>
        {
            if (!ServiceAppService.IsValidStatus(request.Status))
            {
                return Results.ValidationProblem(new Dictionary<string, string[]>
                {
                    ["status"] = ["Status must be one of: pending, completed, cancelled, in_progress."]
                });
            }

            var updated = await service.UpdateStatusAsync(id, request, ct);
            return updated is null ? Results.NotFound() : Results.Ok(updated);
        })
        .WithName("PatchService");

        writes.MapDelete("/{id:guid}", async (Guid id, ServiceAppService service, CancellationToken ct) =>
            await service.DeleteAsync(id, ct) ? Results.NoContent() : Results.NotFound())
            .WithName("DeleteService");

        writes.MapPost("/{id:guid}/works", async (Guid id, CreateWorkRequest request, ServiceAppService service, CancellationToken ct) =>
        {
            if (string.IsNullOrWhiteSpace(request.Name))
            {
                return Results.ValidationProblem(new Dictionary<string, string[]>
                {
                    ["name"] = ["Name is required."]
                });
            }

            var current = await service.CreateWorkAsync(id, request, ct);
            return current is null ? Results.NotFound() : Results.Ok(current);
        })
        .WithName("CreateWorkForService");

        writes.MapDelete("/{serviceId:guid}/works/{workId:guid}", async (Guid serviceId, Guid workId, ServiceAppService service, CancellationToken ct) =>
        {
            var result = await service.DeleteWorkAsync(serviceId, workId, ct);
            return result switch
            {
                null => Results.NotFound(new { message = "Service not found." }),
                false => Results.NotFound(new { message = "Work not found in service." }),
                true => Results.NoContent()
            };
        })
        .WithName("DeleteWorkFromService");

        return endpoints;
    }
}
