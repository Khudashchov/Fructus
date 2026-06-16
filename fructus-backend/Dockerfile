FROM mcr.microsoft.com/dotnet/sdk:9.0 AS build
WORKDIR /src

# Copy project files first for layer caching
COPY src/Fructus.Shared/Fructus.Shared.csproj              src/Fructus.Shared/
COPY src/Fructus.Domain/Fructus.Domain.csproj              src/Fructus.Domain/
COPY src/Fructus.Application/Fructus.Application.csproj    src/Fructus.Application/
COPY src/Fructus.Infrastructure/Fructus.Infrastructure.csproj src/Fructus.Infrastructure/
COPY src/Fructus.Api/Fructus.Api.csproj                    src/Fructus.Api/
COPY Fructus.sln .

RUN dotnet restore

# Copy all source
COPY . .

RUN dotnet publish src/Fructus.Api/Fructus.Api.csproj \
    -c Release \
    -o /app/publish 

# ── Runtime image ─────────────────────────────────────────────────────────────
FROM mcr.microsoft.com/dotnet/aspnet:9.0 AS runtime
WORKDIR /app

# Non-root user for security
RUN addgroup --system appgroup && adduser --system --ingroup appgroup appuser
USER appuser

COPY --from=build /app/publish .

ENV ASPNETCORE_URLS=http://+:8080
ENV ASPNETCORE_ENVIRONMENT=Production

EXPOSE 8080

ENTRYPOINT ["dotnet", "Fructus.Api.dll"]
