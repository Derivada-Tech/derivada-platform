using System.IO;
using DerivadaTech.Application.DTOs;

namespace DerivadaTech.Application.Abstractions;

public interface ICadFileReaderService
{
    CadDocumentDto ReadCadFile(Stream fileStream, string fileExtension);
}
