using System;
using System.Collections.Generic;
using System.Linq;
using System.Text.RegularExpressions;
using DerivadaTech.Application.Abstractions;
using DerivadaTech.Application.DTOs;

namespace DerivadaTech.Application.Services;

public class CadMaterialExtractorService : ICadMaterialExtractorService
{
    public IEnumerable<ExtractedMaterialDto> ExtractMaterials(IEnumerable<CadEntityDto> entities)
    {
        var materials = new List<ExtractedMaterialDto>();
        
        // Foca em entidades de texto MTEXT que contêm a lista de materiais/quadro de cargas
        var textEntities = entities.Where(e => e.Type == "MTEXT" && !string.IsNullOrEmpty(e.TextValue));

        foreach (var entity in textEntities)
        {
            var textValue = entity.TextValue!;
            
            // Heurística: verifica se o bloco de texto parece uma tabela de materiais
            if (textValue.Contains("Quadros", StringComparison.OrdinalIgnoreCase) || 
                textValue.Contains("Tubulação", StringComparison.OrdinalIgnoreCase) ||
                textValue.Contains("Tomadas", StringComparison.OrdinalIgnoreCase) ||
                textValue.Contains("Cabos", StringComparison.OrdinalIgnoreCase))
            {
                var cleanedText = CleanMText(textValue);
                var lines = cleanedText.Split('\n', StringSplitOptions.RemoveEmptyEntries);
                
                string currentCategory = "Geral";

                foreach (var rawLine in lines)
                {
                    var line = rawLine.Trim();
                    if (string.IsNullOrWhiteSpace(line)) continue;

                    // Remove marcadores de lista típicos (ex: '-', '*', tabs)
                    line = line.TrimStart('-', '*', '\t', ' ', '·');

                    // Regex para capturar: [Número] [Unidade(opcional)] [ "de " (opcional)] [Descrição]
                    // Ex: "40m de eletroduto" -> (40) (m) (eletroduto)
                    // Ex: "13 caixas octogonal" -> (13) () (caixas octogonal)
                    var match = Regex.Match(line, @"^(\d+)\s*(m|un|cm|mm|l|kg)?\s+(?:de\s+)?(.*)$", RegexOptions.IgnoreCase);

                    if (match.Success)
                    {
                        int quantity = int.Parse(match.Groups[1].Value);
                        string unit = string.IsNullOrEmpty(match.Groups[2].Value) ? "un" : match.Groups[2].Value.ToLower();
                        string description = match.Groups[3].Value.Trim();

                        materials.Add(new ExtractedMaterialDto(currentCategory, quantity, unit, description));
                    }
                    else
                    {
                        // Se a linha não começa com número e for curta, assumimos que é um cabeçalho de categoria
                        if (line.Length < 40 && !line.Contains("03") && !line.Contains("medição")) 
                        {
                            currentCategory = line;
                        }
                    }
                }
            }
        }

        // Seção Híbrida: Além dos textos, extrai quantidades de blocos (INSERT) bem nomeados.
        // O AutoCAD cria blocos anônimos que começam com * (ex: *U30). Nós ignoramos esses.
        var validBlocks = entities
            .Where(e => e.Type == "INSERT" && !string.IsNullOrEmpty(e.BlockName) && !e.BlockName.StartsWith("*"))
            .GroupBy(e => e.BlockName!);

        foreach (var group in validBlocks)
        {
            // Pega o nome do bloco (ex: "Tomada Media")
            string blockName = group.Key;
            int count = group.Count();
            
            // Usa o Layer do primeiro bloco como categoria (ex: "Tomadas")
            string category = group.First().LayerName ?? "Componentes";

            // Só adiciona se o nome tiver mais de 2 letras (para evitar lixos como "A1")
            if (blockName.Length > 2)
            {
                materials.Add(new ExtractedMaterialDto(category, count, "un", blockName));
            }
        }

        return materials;
    }

    private string CleanMText(string mtext)
    {
        if (string.IsNullOrEmpty(mtext)) return mtext;
        
        // Substitui quebras de linha do AutoCAD por \n
        var text = mtext.Replace("\\P", "\n").Replace("\\p", "\n");
        
        // Substitui símbolos especiais como diâmetro
        text = text.Replace("%%C", "Ø").Replace("%%c", "Ø");

        // Transforma frações do AutoCAD empilhadas (\S1#4;) em lineares (1/4)
        text = Regex.Replace(text, @"\\S(.*?)[#\^/](.*?);", "$1/$2");
        
        // Remove todos os outros códigos de formatação de fonte e estilo (\fArial...; \C1; \pxqj;)
        text = Regex.Replace(text, @"\\[a-zA-Z][^;]*;", "");
        
        // Remove as chaves de agrupamento de formatação
        text = text.Replace("{", "").Replace("}", "");
        
        return text.Trim();
    }
}
