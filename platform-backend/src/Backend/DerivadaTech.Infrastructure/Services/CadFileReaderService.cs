using System;
using System.Collections.Generic;
using System.IO;
using ACadSharp;
using ACadSharp.IO;
using DerivadaTech.Application.Abstractions;
using DerivadaTech.Application.DTOs;

namespace DerivadaTech.Infrastructure.Services;

public class CadFileReaderService : ICadFileReaderService
{
    public CadDocumentDto ReadCadFile(Stream fileStream, string fileExtension)
    {
        CadDocument cadDocument;
        
        if (fileExtension.Equals(".dwg", StringComparison.OrdinalIgnoreCase))
        {
            using var reader = new DwgReader(fileStream);
            cadDocument = reader.Read();
        }
        else if (fileExtension.Equals(".dxf", StringComparison.OrdinalIgnoreCase))
        {
            using var reader = new DxfReader(fileStream);
            cadDocument = reader.Read();
        }
        else
        {
            throw new NotSupportedException($"CAD file extension '{fileExtension}' is not supported.");
        }

        var layers = new List<CadLayerDto>();
        foreach (var layer in cadDocument.Layers)
        {
            layers.Add(new CadLayerDto(layer.Name));
        }

        var entities = new List<CadEntityDto>();
        foreach (var entity in cadDocument.Entities)
        {
            string type = entity.ObjectName;
            string layerName = entity.Layer?.Name ?? "0";
            
            string? textValue = null;
            double? length = null;
            string? blockName = null;

            if (entity is ACadSharp.Entities.TextEntity textEntity)
            {
                textValue = textEntity.Value;
            }
            else if (entity is ACadSharp.Entities.MText mTextEntity)
            {
                textValue = mTextEntity.Value;
            }
            else if (entity is ACadSharp.Entities.Line line)
            {
                var dx = line.EndPoint.X - line.StartPoint.X;
                var dy = line.EndPoint.Y - line.StartPoint.Y;
                var dz = line.EndPoint.Z - line.StartPoint.Z;
                length = Math.Sqrt(dx * dx + dy * dy + dz * dz);
            }
            else if (entity is ACadSharp.Entities.LwPolyline lwPolyline)
            {
                double totalLength = 0;
                for (int i = 0; i < lwPolyline.Vertices.Count - 1; i++)
                {
                    var v1 = lwPolyline.Vertices[i].Location;
                    var v2 = lwPolyline.Vertices[i + 1].Location;
                    var dx = v2.X - v1.X;
                    var dy = v2.Y - v1.Y;
                    totalLength += Math.Sqrt(dx * dx + dy * dy);
                }
                if (lwPolyline.IsClosed && lwPolyline.Vertices.Count > 2)
                {
                    var v1 = lwPolyline.Vertices[lwPolyline.Vertices.Count - 1].Location;
                    var v2 = lwPolyline.Vertices[0].Location;
                    var dx = v2.X - v1.X;
                    var dy = v2.Y - v1.Y;
                    totalLength += Math.Sqrt(dx * dx + dy * dy);
                }
                length = totalLength;
            }
            else if (entity is ACadSharp.Entities.Insert insert)
            {
                blockName = insert.Block?.Name;
            }

            entities.Add(new CadEntityDto(type, layerName, textValue, length, blockName));
        }

        return new CadDocumentDto(layers, entities);
    }
}
