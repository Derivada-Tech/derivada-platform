using System.Collections.Generic;

namespace DerivadaTech.Application.DTOs;

public record CadLayerDto(string Name);

public record CadEntityDto(string Type, string LayerName, string? TextValue = null, double? Length = null, string? BlockName = null);

public record CadDocumentDto(IEnumerable<CadLayerDto> Layers, IEnumerable<CadEntityDto> Entities);

public record ExtractedMaterialDto(string Category, decimal Quantity, string Unit, string Description);
