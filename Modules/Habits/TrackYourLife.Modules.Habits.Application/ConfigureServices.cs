using FluentValidation;
using Microsoft.Extensions.DependencyInjection;
using TrackYourLife.Modules.Habits.Application.Core.Behaviors;
using TrackYourLife.Modules.Habits.Application.Services;
using TrackYourLife.SharedLib.Application.Behaviors;

namespace TrackYourLife.Modules.Habits.Application;

public static class ConfigureServices
{
    public static IServiceCollection AddHabitsApplicationServices(this IServiceCollection services)
    {
        services.AddValidatorsFromAssembly(AssemblyReference.Assembly, includeInternalTypes: true);

        services.AddMediatR(cfg =>
        {
            cfg.RegisterServicesFromAssembly(AssemblyReference.Assembly);
            cfg.AddOpenBehavior(typeof(RequestLoggingBehavior<,>));
            cfg.AddOpenBehavior(typeof(ValidationBehavior<,>));
            cfg.AddOpenBehavior(typeof(HabitsUnitOfWorkBehavior<,>));
        });

        services.AddScoped<HabitAccountClock>();

        return services;
    }
}
