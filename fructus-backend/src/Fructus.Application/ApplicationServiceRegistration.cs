using Fructus.Application.Commands;
using Fructus.Application.Configuration;
using Fructus.Application.Decorators;
using Fructus.Application.Facades;
using Fructus.Application.Observers;
using Fructus.Application.Services;
using Fructus.Application.Strategies;
using Fructus.Application.Validators;
using Fructus.Domain.Events;
using MediatR;
using Microsoft.Extensions.DependencyInjection;

namespace Fructus.Application;

public static class ApplicationServiceRegistration
{
    public static IServiceCollection AddApplication(this IServiceCollection services)
    {
        // MediatR (CQRS)
        services.AddMediatR(cfg =>
            cfg.RegisterServicesFromAssembly(typeof(ApplicationServiceRegistration).Assembly));

        // Pipeline behaviors (Decorator pattern)
        services.AddTransient(typeof(IPipelineBehavior<,>), typeof(LoggingBehavior<,>));
        services.AddTransient(typeof(IPipelineBehavior<,>), typeof(ValidationBehavior<,>));

        // Validators
        services.AddTransient<IValidator<PlantTreeCommand>, PlantTreeCommandValidator>();
        services.AddTransient<IValidator<HarvestCommand>, HarvestCommandValidator>();
        services.AddTransient<IValidator<SellFruitsCommand>, SellFruitsCommandValidator>();
        services.AddTransient<IValidator<BuyListingCommand>, BuyListingCommandValidator>();
        services.AddTransient<IValidator<CreateListingCommand>, CreateListingCommandValidator>();

        // Pricing strategies (Strategy pattern)
        services.AddTransient<IPricingStrategy, FixedPricingStrategy>();
        services.AddTransient<IPricingStrategy, BulkDiscountPricingStrategy>();
        services.AddTransient<IPricingStrategy, DynamicPricingStrategy>();
        services.AddTransient<PricingContext>();

        // Observer pattern — domain event dispatcher
        services.AddTransient<IDomainEventDispatcher, DomainEventDispatcher>();
        services.AddScoped<UserOrchardService>();
        services.AddOptions<GameOptions>()
            .BindConfiguration(GameOptions.SectionName)
            .ValidateOnStart();

        // Domain event observers
        services.AddTransient<IDomainEventObserver<TreePlantedEvent>, TreePlantedObserver>();
        services.AddTransient<IDomainEventObserver<FruitHarvestedEvent>, FruitHarvestedObserver>();
        services.AddTransient<IDomainEventObserver<FruitSoldEvent>, FruitSoldObserver>();
        services.AddTransient<IDomainEventObserver<MarketListingCreatedEvent>, MarketListingCreatedObserver>();
        services.AddTransient<IDomainEventObserver<MarketPurchaseEvent>, MarketPurchaseObserver>();

        // Facade pattern — спрощений інтерфейс для контролерів
        services.AddScoped<IGameFacade, GameFacade>();

        return services;
    }
}
