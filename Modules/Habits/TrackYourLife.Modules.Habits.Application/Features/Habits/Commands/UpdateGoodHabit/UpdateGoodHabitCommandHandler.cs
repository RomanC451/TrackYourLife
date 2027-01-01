using TrackYourLife.Modules.Habits.Application.Services;
using TrackYourLife.Modules.Habits.Domain.Features.Habits;
using TrackYourLife.SharedLib.Application.Abstraction;

namespace TrackYourLife.Modules.Habits.Application.Features.Habits.Commands.UpdateGoodHabit;

internal sealed class UpdateGoodHabitCommandHandler(
    IHabitsRepository habitsRepository,
    HabitAccountClock clock,
    IUserIdentifierProvider userIdentifierProvider
) : ICommandHandler<UpdateGoodHabitCommand>
{
    public async Task<Result> Handle(
        UpdateGoodHabitCommand command,
        CancellationToken cancellationToken
    )
    {
        var habit = await habitsRepository.GetByIdAsync(command.Id, cancellationToken);
        if (habit is null)
        {
            return Result.Failure(HabitErrors.NotFound(command.Id));
        }

        if (habit.UserId != userIdentifierProvider.UserId)
        {
            return Result.Failure(HabitErrors.NotOwned(command.Id));
        }

        var settingsResult = await clock.RequireSettingsAsync(
            userIdentifierProvider.UserId,
            cancellationToken
        );
        if (settingsResult.IsFailure)
        {
            return Result.Failure(settingsResult.Error);
        }

        var rename = habit.Rename(command.Name);
        if (rename.IsFailure)
        {
            return rename;
        }

        var today = clock.Today(settingsResult.Value.TimeZoneId);
        var schedule = habit.UpdateGoodSchedule(today, command.Weekdays, command.Times);
        if (schedule.IsFailure)
        {
            return schedule;
        }

        habitsRepository.Update(habit);
        return Result.Success();
    }
}
