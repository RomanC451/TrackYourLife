using FluentValidation;
using Microsoft.Extensions.DependencyInjection;
using TrackYourLife.Modules.Habits.Domain.Core;
using TrackYourLife.Modules.Habits.Infrastructure.Data;
using TrackYourLife.SharedLib.Infrastructure.Extensions;

namespace TrackYourLife.Modules.Habits.Infrastructure;

public static class ConfigureServices
{
    public static IServiceCollection AddHabitsInfrastructureServices(
        this IServiceCollection services
    )
    {
        services.AddValidatorsFromAssembly(AssemblyReference.Assembly, includeInternalTypes: true);

        services.AddDbContext<HabitsWriteDbContext>();
        services.AddDbContext<HabitsReadDbContext>();

        services.RegisterRepositoriesAndQueries(AssemblyReference.Assembly);

        services.AddScoped<IHabitsUnitOfWork, HabitsUnitOfWork>();

        return services;
    }
}
