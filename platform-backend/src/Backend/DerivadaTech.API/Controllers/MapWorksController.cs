using DerivadaTech.Application.DTOs;
using DerivadaTech.Application.Services;

namespace DerivadaTech.API.Controllers;

public static class MapWorksEndpointsExtensions
{
    public static IEndpointRouteBuilder MapWorksEndpoints(this IEndpointRouteBuilder endpoints)
    {
        var group = endpoints.MapGroup("/api/works")
            .WithTags("Works")
            .RequireAuthorization();

        // Mutations additionally require Write access; reads only require authentication.
        var writes = group.MapGroup("").RequireAuthorization("CanWrite");

        group.MapGet("/", async (WorkAppService service, CancellationToken ct) =>
            Results.Ok(await service.GetAllAsync(ct)))
            .WithName("GetWorks");

        group.MapGet("/{id:guid}", async (Guid id, WorkAppService service, CancellationToken ct) =>
        {
            var work = await service.GetByIdAsync(id, ct);
            return work is null ? Results.NotFound() : Results.Ok(work);
        })
        .WithName("GetWorkById");

        writes.MapPost("/", async (CreateWorkRequest request, WorkAppService service, CancellationToken ct) =>
        {
            if (string.IsNullOrWhiteSpace(request.Name))
                return Results.ValidationProblem(new Dictionary<string, string[]> { ["name"] = ["Name is required."] });

            var work = await service.CreateAsync(request, ct);
            return Results.CreatedAtRoute("GetWorkById", new { id = work.Id }, work);
        })
        .WithName("CreateWork");

        writes.MapPut("/{id:guid}", async (Guid id, UpdateWorkRequest request, WorkAppService service, CancellationToken ct) =>
        {
            if (string.IsNullOrWhiteSpace(request.Name))
                return Results.ValidationProblem(new Dictionary<string, string[]> { ["name"] = ["Name is required."] });

            var work = await service.UpdateAsync(id, request, ct);
            return work is null ? Results.NotFound() : Results.Ok(work);
        })
        .WithName("UpdateWork");

        writes.MapDelete("/{id:guid}", async (Guid id, WorkAppService service, CancellationToken ct) =>
            await service.DeleteAsync(id, ct) ? Results.NoContent() : Results.NotFound())
            .WithName("DeleteWork");

        group.MapGet("/materials/search", async (
            [Microsoft.AspNetCore.Mvc.FromQuery] string query, WorkAppService service, CancellationToken ct) =>
        {
            var results = await service.SearchSimilarMaterialsAsync(query, ct);
            return Results.Ok(results);
        })
        .WithName("SearchSimilarMaterials");

        // Materials (material_work)
        writes.MapPost("/{workId:guid}/materials", async (
            Guid workId, AddMaterialRequest request, WorkAppService service, CancellationToken ct) =>
        {
            if (string.IsNullOrWhiteSpace(request.Name))
                return Results.ValidationProblem(new Dictionary<string, string[]> { ["name"] = ["Name is required."] });

            var material = await service.AddMaterialAsync(workId, request, ct);
            return material is null ? Results.NotFound() : Results.Created($"/api/works/{workId}/materials/{material.Id}", material);
        })
        .WithName("AddMaterialToWork");

        writes.MapPut("/{workId:guid}/materials/{materialId:guid}", async (
            Guid workId, Guid materialId, UpdateMaterialRequest request, WorkAppService service, CancellationToken ct) =>
        {
            if (string.IsNullOrWhiteSpace(request.Name))
                return Results.ValidationProblem(new Dictionary<string, string[]> { ["name"] = ["Name is required."] });

            var material = await service.UpdateMaterialAsync(workId, materialId, request, ct);
            return material is null ? Results.NotFound() : Results.Ok(material);
        })
        .WithName("UpdateMaterialFromWork");

        writes.MapDelete("/{workId:guid}/materials/{materialId:guid}", async (
            Guid workId, Guid materialId, WorkAppService service, CancellationToken ct) =>
        {
            var result = await service.RemoveMaterialAsync(workId, materialId, ct);
            return result switch
            {
                null => Results.NotFound(new { message = "Work not found." }),
                false => Results.NotFound(new { message = "Material not found." }),
                true => Results.NoContent()
            };
        })
        .WithName("RemoveMaterialFromWork");

        // Extra costs (extracost_work)
        writes.MapPost("/{workId:guid}/extra-costs", async (
            Guid workId, AddExtraCostRequest request, WorkAppService service, CancellationToken ct) =>
        {
            if (string.IsNullOrWhiteSpace(request.Description))
                return Results.ValidationProblem(new Dictionary<string, string[]> { ["description"] = ["Description is required."] });

            var extraCost = await service.AddExtraCostAsync(workId, request, ct);
            return extraCost is null ? Results.NotFound() : Results.Created($"/api/works/{workId}/extra-costs/{extraCost.Id}", extraCost);
        })
        .WithName("AddExtraCostToWork");

        writes.MapPut("/{workId:guid}/extra-costs/{extraCostId:guid}", async (
            Guid workId, Guid extraCostId, UpdateExtraCostRequest request, WorkAppService service, CancellationToken ct) =>
        {
            if (string.IsNullOrWhiteSpace(request.Description))
                return Results.ValidationProblem(new Dictionary<string, string[]> { ["description"] = ["Description is required."] });

            var extraCost = await service.UpdateExtraCostAsync(workId, extraCostId, request, ct);
            return extraCost is null ? Results.NotFound() : Results.Ok(extraCost);
        })
        .WithName("UpdateExtraCostFromWork");

        writes.MapDelete("/{workId:guid}/extra-costs/{extraCostId:guid}", async (
            Guid workId, Guid extraCostId, WorkAppService service, CancellationToken ct) =>
        {
            var result = await service.RemoveExtraCostAsync(workId, extraCostId, ct);
            return result switch
            {
                null => Results.NotFound(new { message = "Work not found." }),
                false => Results.NotFound(new { message = "Extra cost not found." }),
                true => Results.NoContent()
            };
        })
        .WithName("RemoveExtraCostFromWork");

        // Employee allocations (employee_work)
        writes.MapPost("/{workId:guid}/employees", async (
            Guid workId, AllocateEmployeeRequest request, WorkAppService service, CancellationToken ct) =>
        {
            if (request.EmployeeId == Guid.Empty)
                return Results.ValidationProblem(new Dictionary<string, string[]> { ["employeeId"] = ["EmployeeId is required."] });

            try
            {
                var allocation = await service.AllocateEmployeeAsync(workId, request, ct);
                return allocation is null
                    ? Results.NotFound()
                    : Results.Created($"/api/works/{workId}/employees/{allocation.Id}", allocation);
            }
            catch (InvalidOperationException ex)
            {
                return Results.Conflict(new { message = ex.Message });
            }
        })
        .WithName("AllocateEmployeeToWork");

        writes.MapPut("/{workId:guid}/employees/{allocationId:guid}", async (
            Guid workId, Guid allocationId, UpdateEmployeeAllocationRequest request, WorkAppService service, CancellationToken ct) =>
        {
            if (request.EmployeeId == Guid.Empty)
                return Results.ValidationProblem(new Dictionary<string, string[]> { ["employeeId"] = ["EmployeeId is required."] });

            try
            {
                var allocation = await service.UpdateAllocationAsync(workId, allocationId, request, ct);
                return allocation is null ? Results.NotFound() : Results.Ok(allocation);
            }
            catch (InvalidOperationException ex)
            {
                return Results.Conflict(new { message = ex.Message });
            }
        })
        .WithName("UpdateEmployeeAllocationFromWork");

        writes.MapDelete("/{workId:guid}/employees/{employeeId:guid}", async (
            Guid workId, Guid employeeId, WorkAppService service, CancellationToken ct) =>
        {
            var result = await service.DeallocateEmployeeAsync(workId, employeeId, ct);
            return result switch
            {
                null => Results.NotFound(new { message = "Work not found." }),
                false => Results.NotFound(new { message = "Employee allocation not found." }),
                true => Results.NoContent()
            };
        })
        .WithName("DeallocateEmployeeFromWork");

        return endpoints;
    }
}
