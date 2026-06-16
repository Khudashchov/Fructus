using Fructus.Application.Configuration;
using Fructus.Application.Services;
using Fructus.Application.Strategies;
using Fructus.Domain.Interfaces;
using Fructus.Domain.Factories;
using Fructus.Infrastructure.Persistence;
using Fructus.Infrastructure.Repositories;
using Fructus.Infrastructure.Services;
using Fructus.Infrastructure.Handlers;
using Microsoft.Extensions.Logging;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;

namespace Fructus.Infrastructure;

public static class InfrastructureServiceRegistration
{
    public static IServiceCollection AddInfrastructure(
        this IServiceCollection services,
        IConfiguration configuration)
    {
        var connectionString = configuration.GetConnectionString("DefaultConnection")
            ?? throw new InvalidOperationException("Connection string 'DefaultConnection' not found.");

        services.AddDbContext<FructusDbContext>(opt =>
            opt.UseNpgsql(connectionString));

        // Unit of Work / Repository pattern
        services.AddScoped<IUnitOfWork, UnitOfWork>();

        // Strategy pattern — infrastructure-level supply reader
        services.AddScoped<IMarketSupplyReader, MarketSupplyReader>();
        services.AddScoped<ISaleVolumeReader, SaleVolumeReader>();

        // Abstract Factory pattern
        services.AddSingleton<IFieldFactory, StandardFieldFactory>();
        services.AddSingleton<IFieldFactorySelector, FieldFactorySelector>();

        // Proxy pattern
        services.AddScoped<OrchardRepository>();
        services.AddScoped<IOrchardRepository>(sp =>
            new CachingOrchardRepositoryProxy(
                sp.GetRequiredService<OrchardRepository>(),
                sp.GetRequiredService<ILogger<CachingOrchardRepositoryProxy>>()));

        // Seeder config
        services.AddOptions<SeederOptions>()
            .BindConfiguration(SeederOptions.SectionName);

        // MediatR handlers that live in Infrastructure (require DbContext)
        services.AddTransient<MediatR.IRequestHandler<Fructus.Application.Commands.AccelerateTimeCommand, Fructus.Application.Commands.AccelerateTimeResult>, Handlers.AccelerateTimeHandler>();

        // Database seeder
        services.AddScoped<DatabaseSeeder>();

        // VirtualClock — singleton для демо-прискорення часу
        services.AddSingleton<VirtualClock>();
        services.AddSingleton<IGameClock>(sp => sp.GetRequiredService<VirtualClock>());

        // Hosted service: hourly price fluctuation
        services.AddHostedService<HourlyPriceFluctuationService>();

        return services;
    }
}
