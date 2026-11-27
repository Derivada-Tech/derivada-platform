# DerivadaTech Platform Backend

Este repositório contém o backend da plataforma DerivadaTech, uma solução robusta para gestão de serviços, orçamentos e alocação de recursos.

## Como iniciar a aplicação pela primeira vez

### Pre-requisitos

- Docker e Docker Compose instalados
- .NET SDK instalado (compatível com o projeto)
- `make` instalado

### Passo a passo (primeira execução)

1. Crie o arquivo de ambiente a partir do exemplo:

```bash
cp .env.example .env
```

2. Preencha o arquivo `.env` com credenciais e variáveis válidas para o seu ambiente.

3. Na raiz do projeto, aplique as migrations e suba os serviços:

```bash
make migrate
make up
```

## Comandos úteis

- Subir a aplicação: `make up`
- Rodar migrations manualmente: `make migrate`
- Executar testes: `dotnet test DerivadaTech.slnx`

---

## Documentação Técnica

### Arquitetura
A aplicação segue os princípios da **Clean Architecture** e **Domain-Driven Design (DDD)**, organizada nos seguintes módulos:

- **DerivadaTech.API:** Camada de entrada (Controllers) e configuração de infraestrutura Web.
- **DerivadaTech.Application:** Serviços de aplicação, DTOs e orquestração de casos de uso.
- **DerivadaTech.Domain:** Núcleo do negócio, contendo Entidades, Agregados, Value Objects e interfaces de Repositórios.
- **DerivadaTech.Infrastructure:** Implementações de persistência (EF Core), segurança (JWT) e serviços externos.

### Principais Funcionalidades

- **Gestão de Clientes:** Cadastro e manutenção de dados de contato e localização.
- **Gestão de Funcionários:** Controle de taxas horárias e informações profissionais.
- **Catálogo de Serviços:** Definição de serviços compostos por múltiplos itens de trabalho.
- **Detalhamento de Trabalhos:** Controle granular de materiais, custos fixos e alocação de mão de obra para cada tarefa.
- **Segurança:** Autenticação via JWT com suporte a Refresh Tokens.

### Tecnologias Utilizadas

- **Linguagem:** C# (.NET 10)
- **Banco de Dados:** PostgreSQL (via Entity Framework Core)
- **Testes:** xUnit, Moq, FluentAssertions e Bogus para geração de dados.
- **Segurança:** Microsoft Identity para hashing de senhas e JWT para autorização.
- **Containerização:** Docker e Docker Compose.
