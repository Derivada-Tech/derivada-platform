# DerivadaTech Platform

Este repositório contém o código forma da plataforma DerivadaTech, uma solução robusta para gestão de serviços, orçamentos e alocação de recursos.

## Como iniciar a aplicação pela primeira vez

### Pre-requisitos

- Docker e Docker Compose instalados

### Passo a passo (primeira execução)

1. Crie o arquivo de ambiente a partir do exemplo:

```bash
cp .env.example .env
```

2. Preencha o arquivo `.env` com credenciais e variáveis válidas para o seu ambiente.

3. Inicialização da aplicação:

```bash
docker compose up
```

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

- **Linguagem Backend:** C# (.NET 10)
- **Linguagem Frontend:** Typescript (Next.js)
- **Banco de Dados:** PostgreSQL (via Entity Framework Core)
- **Testes:** xUnit, Moq, FluentAssertions e Bogus para geração de dados.
- **Segurança:** Microsoft Identity para hashing de senhas e JWT para autorização.
- **Containerização:** Docker e Docker Compose.

---

## Portas default utilizadas

- **Backend:** 8080
- **Frontend:** 3000
- **Postgres:** 5432

---

## Exemplo de requisição

### Login do usuário

```http
POST /api/auth/login
```

#### Request

```json 
{"email":"john.doe@example.com", "password":"admin123"}
```

#### Response

```json
{
  "accessToken":"eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "refreshToken":"88HesrwvSJxQ..."
}
```
