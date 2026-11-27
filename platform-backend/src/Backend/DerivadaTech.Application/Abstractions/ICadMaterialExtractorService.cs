using System.Collections.Generic;
using DerivadaTech.Application.DTOs;

namespace DerivadaTech.Application.Abstractions;

public interface ICadMaterialExtractorService
{
    IEnumerable<ExtractedMaterialDto> ExtractMaterials(IEnumerable<CadEntityDto> entities);
}
