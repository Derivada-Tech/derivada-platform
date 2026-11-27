using System.IO;
using DerivadaTech.Application.Abstractions;
using Microsoft.AspNetCore.Builder;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Routing;

namespace DerivadaTech.API.Controllers;

public static class MapCadEndpointsExtensions
{
    public static IEndpointRouteBuilder MapCadEndpoints(this IEndpointRouteBuilder endpoints)
    {
        var group = endpoints.MapGroup("/api/cad")
            .WithTags("CAD");

        group.MapPost("/extract", (
            [FromForm] IFormFile file,
            [FromServices] ICadFileReaderService cadFileReaderService) =>
        {
            if (file == null || file.Length == 0)
            {
                return Results.BadRequest("No file uploaded.");
            }

            var extension = Path.GetExtension(file.FileName);
            if (extension.ToLower() != ".dwg" && extension.ToLower() != ".dxf")
            {
                return Results.BadRequest("Only .dwg and .dxf files are supported.");
            }

            try
            {
                using var stream = file.OpenReadStream();
                var cadData = cadFileReaderService.ReadCadFile(stream, extension);
                return Results.Ok(cadData);
            }
            catch (System.Exception ex)
            {
                return Results.Problem($"An error occurred while processing the CAD file: {ex.Message}", statusCode: 500);
            }
        })
        .WithName("ExtractCadData")
        .DisableAntiforgery();

        group.MapPost("/extract-materials", (
            [FromForm] IFormFile file,
            [FromServices] ICadFileReaderService cadFileReaderService,
            [FromServices] ICadMaterialExtractorService cadMaterialExtractorService) =>
        {
            if (file == null || file.Length == 0)
            {
                return Results.BadRequest("No file uploaded.");
            }

            var extension = Path.GetExtension(file.FileName);
            if (extension.ToLower() != ".dwg" && extension.ToLower() != ".dxf")
            {
                return Results.BadRequest("Only .dwg and .dxf files are supported.");
            }

            try
            {
                using var stream = file.OpenReadStream();
                var cadData = cadFileReaderService.ReadCadFile(stream, extension);
                var materials = cadMaterialExtractorService.ExtractMaterials(cadData.Entities);
                return Results.Ok(materials);
            }
            catch (System.Exception ex)
            {
                return Results.Problem($"An error occurred while extracting materials: {ex.Message}", statusCode: 500);
            }
        })
        .WithName("ExtractCadMaterials")
        .DisableAntiforgery();

        return endpoints;
    }
}
