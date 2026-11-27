# Guia de Implementação: Extração de Materiais via AutoCAD (DWG/DXF)

Este documento descreve detalhadamente o fluxo arquitetural e o passo a passo para a implementação da feature de processamento de arquivos CAD no backend. O objetivo é permitir que qualquer desenvolvedor entenda, replique ou expanda a funcionalidade de ler arquivos do AutoCAD, extrair dados brutos (camadas e entidades) e transformar formatações complexas de textos (`MTEXT`) em uma lista de materiais estruturada para precificação de obras e serviços.

---

## 1. Visão Geral do Fluxo

A feature permite que o usuário envie um arquivo `.dwg` ou `.dxf`. O backend processa o arquivo de forma desacoplada seguindo os princípios de **Domain-Driven Design (DDD)**:

1. **API (Presentation):** Recebe o arquivo via `multipart/form-data` numa *Minimal API*.
2. **Infrastructure:** O arquivo (Stream) é passado para uma biblioteca especializada (`ACadSharp`) que lê a estrutura binária do CAD.
3. **Application:** Os dados brutos são mapeados para DTOs. Em seguida, um serviço de negócio varre as entidades procurando "Quadros de Cargas" ou "Listas de Materiais" (MTEXT) e aplica algoritmos de **Regex** para limpar a formatação nativa do AutoCAD, devolvendo itens estruturados (`Quantidade`, `Unidade`, `Descrição`, `Categoria`).

```mermaid
sequenceDiagram
    participant Front as Frontend / Swagger
    participant API as MapCadEndpoints (API)
    participant Reader as CadFileReaderService (Infra)
    participant Extractor as CadMaterialExtractorService (App)
    
    Front->>API: POST /api/cad/extract-materials (File)
    API->>Reader: ReadCadFile(Stream, extension)
    Note over Reader: Usa ACadSharp para ler DWG/DXF
    Reader-->>API: CadDocumentDto (Layers, Entities)
    API->>Extractor: ExtractMaterials(Entities)
    Note over Extractor: Varre MTEXT, aplica Regex<br/>Limpa formatação, extrai Qtde
    Extractor-->>API: List<ExtractedMaterialDto>
    API-->>Front: JSON List (200 OK)
```

---

## 2. Tecnologias e Bibliotecas
- **.NET 10** / ASP.NET Core
- **ACadSharp** (via NuGet): Biblioteca Open-Source escrita em C# puramente focada na leitura e escrita de metadados de arquivos `.dwg` e `.dxf` sem a necessidade de ter o AutoCAD instalado no servidor.
- **Expressões Regulares (Regex)**: Para *parsing* de strings proprietárias do formato MTEXT.

---

## 3. Passo a Passo da Arquitetura (Camada por Camada)

### 3.1. Camada de Aplicação (`Application`)

A camada de Aplicação contém os contratos (Interfaces), as respostas (DTOs) e a lógica de negócio (*parsing* de strings).

**A. Data Transfer Objects (DTOs)**
Define-se as estruturas de dados puras que vão transitar pelas camadas.
- `CadLayerDto`: Representa uma camada do desenho.
- `CadEntityDto`: Representa um elemento (linha, texto, bloco `INSERT`).
- `ExtractedMaterialDto`: O resultado final da extração, pronto para inserção no banco de dados.

**B. Abstrações (Interfaces)**
- `ICadFileReaderService`: Contrato de responsabilidade de infraestrutura para leitura do arquivo físico.
- `ICadMaterialExtractorService`: Contrato de responsabilidade de negócio para limpeza e extração dos itens.

**C. Serviço de Domínio/Aplicação (`CadMaterialExtractorService`)**
Aqui reside o núcleo de inteligência da feature. O AutoCAD formata textos longos (MTEXT) com códigos de formatação densos (ex: `{\fArial|b1|i0|c0|p34;Quadros}\P2 quadro 12 elementos embutir`). O serviço:
1. Procura entidades do tipo `"MTEXT"`.
2. Substitui `\P` (código de parágrafo) por uma quebra de linha real `\n`.
3. Substitui frações empilhadas (`\S1#4;`) pelo formato numérico (`1/4`).
4. Utiliza a Regex `\\[a-zA-Z][^;]*;` para varrer e remover todas as propriedades de fonte e alinhamento.
5. Pega cada linha e testa outra Regex (`^(\d+)(m|un|cm|mm)?\s+(?:de\s+)?(.*)$`) para separar o número inicial (Quantidade), a string de medida (Unidade) e o restante do texto (Descrição).

### 3.2. Camada de Infraestrutura (`Infrastructure`)

A infraestrutura é onde os pacotes de IO e dependências externas atuam.

**A. Instalação**
```bash
dotnet add package ACadSharp
```

**B. Leitor (`CadFileReaderService`)**
Implementa `ICadFileReaderService`. 
1. Lê a extensão. Se `.dwg`, utiliza a classe `DwgReader` do `ACadSharp`. Se `.dxf`, utiliza `DxfReader`.
2. Acessa as coleções `cadDocument.Layers` e `cadDocument.Entities`.
3. Faz um loop iterando sob as entidades, extraindo propriedades base (`ObjectName`, `Layer.Name`). Caso seja do tipo `ACadSharp.Entities.TextEntity` ou `MText`, extrai também a propriedade `Value` e preenche as DTOs da Aplicação.

**C. Injeção de Dependência**
No arquivo `DependencyInjection.cs` da infraestrutura e no `Program.cs` da API:
```csharp
services.AddScoped<ICadFileReaderService, CadFileReaderService>();
services.AddScoped<ICadMaterialExtractorService, CadMaterialExtractorService>();
```

### 3.3. Camada de API (`API` / Presentation)

Responsável por expor a solução para o Frontend através de endpoints web.

**A. Minimal APIs (`MapCadEndpoints.cs`)**
O projeto utiliza o padrão Minimal APIs do .NET. Criou-se o grupo de rotas `/api/cad`.

Dois endpoints foram mapeados:
1. `POST /extract`: Retorna o DWG/DXF desmembrado de forma bruta para debug e visualização.
2. `POST /extract-materials`: O endpoint inteligente que aciona a leitura **E** a extração lógica de materiais.

> [!WARNING]
> **Pegadinhas do OpenAPI (Swagger/Scalar) com Upload de Arquivos em Minimal APIs:**
> Ao injetar serviços em Minimal APIs que também recebem formulários de arquivos (`IFormFile`), o gerador de OpenAPI pode apresentar conflitos e ocultar o endpoint da documentação. 
> 
> **A solução obrigatória é:**
> 1. Adicionar `[FromForm]` antes do parâmetro `IFormFile`.
> 2. Adicionar `[FromServices]` nas injeções de serviço (para avisar ao compilador que eles não vêm do corpo da requisição).
> 3. Adicionar a instrução `.DisableAntiforgery()` no final do roteamento, já que endpoints de formulário em Minimal APIs ativam proteção CSRF automaticamente, o que pode rejeitar chamadas do Swagger.

---

## 4. Oportunidades de Expansão (Próximos Passos)

Caso deseje evoluir essa ferramenta futuramente, considere as seguintes expansões para o desenvolvedor:

- **Contagem por Blocos:** Atualmente extraímos materiais de um Bloco de Texto (Legenda/MTEXT). Uma outra abordagem avançada é fazer um `.GroupBy()` no código nas entidades com `type == "INSERT"` (que são os blocos e símbolos no desenho) agrupando pela camada (`layerName`). Assim, se tiverem 50 tomadas desenhadas no projeto na camada "TOMADAS", o backend automaticamente deduz "50x Tomadas" sem nem mesmo precisar que o engenheiro tenha escrito o texto da legenda.
- **Extração de Coordenadas:** A classe base de entidades do `ACadSharp` permite o acesso ao vetor de inserção (`InsertPoint` / `X, Y, Z`). Extrair essa informação permite que o Frontend renderize uma prévia do projeto ou faça mapeamentos de zona (quantos metros de cabo tem na "Zona Norte" do projeto, baseado em coordenadas).
