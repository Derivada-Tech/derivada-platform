# syntax=docker/dockerfile:1.7

ARG DOTNET_VERSION=10.0

FROM mcr.microsoft.com/dotnet/sdk:${DOTNET_VERSION} AS build
WORKDIR /src

COPY src/Backend/DerivadaTech.API/DerivadaTech.API.csproj           src/Backend/DerivadaTech.API/
COPY src/Backend/DerivadaTech.Application/DerivadaTech.Application.csproj src/Backend/DerivadaTech.Application/
COPY src/Backend/DerivadaTech.Domain/DerivadaTech.Domain.csproj     src/Backend/DerivadaTech.Domain/
COPY src/Backend/DerivadaTech.Infrastructure/DerivadaTech.Infrastructure.csproj src/Backend/DerivadaTech.Infrastructure/
COPY src/Shared/DerivadaTech.Communication/DerivadaTech.Communication.csproj   src/Shared/DerivadaTech.Communication/
COPY src/Shared/DerivadaTech.Exceptions/DerivadaTech.Exceptions.csproj         src/Shared/DerivadaTech.Exceptions/

RUN dotnet restore src/Backend/DerivadaTech.API/DerivadaTech.API.csproj

COPY src/ src/

RUN dotnet publish src/Backend/DerivadaTech.API/DerivadaTech.API.csproj \
    -c Release \
    -o /app/publish \
    --no-restore \
    /p:UseAppHost=false

FROM mcr.microsoft.com/dotnet/aspnet:${DOTNET_VERSION} AS runtime
WORKDIR /app

ENV ASPNETCORE_ENVIRONMENT=Production \
    ASPNETCORE_URLS=http://+:8080 \
    ASPNETCORE_HTTP_PORTS=8080 \
    DOTNET_RUNNING_IN_CONTAINER=true \
    DOTNET_NOLOGO=true \
    DOTNET_CLI_TELEMETRY_OPTOUT=1

COPY --from=build --chown=app:app /app/publish ./
USER app

EXPOSE 8080

ENTRYPOINT ["dotnet", "DerivadaTech.API.dll"]
