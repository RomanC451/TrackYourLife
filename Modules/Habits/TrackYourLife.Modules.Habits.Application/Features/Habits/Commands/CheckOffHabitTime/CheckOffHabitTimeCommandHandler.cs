using TrackYourLife.Modules.Habits.Application.Services;
using TrackYourLife.Modules.Habits.Domain.Features.Habits;
using TrackYourLife.SharedLib.Application.Abstraction;

namespace TrackYourLife.Modules.Habits.Application.Features.Habits.Commands.CheckOffHabitTime;

internal sealed class CheckOffHabitTimeCommandHandler(
    IHabitsRepository habitsRepository,
    HabitAccountClock clock,
    IUserIdentifierProvider userIdentifierProvider
) : ICommandHandler<CheckOffHabitTimeCommand>
{
    public async Task<Result> Handle(
        CheckOffHabitTimeCommand command,
        CancellationToken cancellationToken
    )
    {
        var loaded = await LoadOwnedGoodHabitAsync(command.Id, cancellationToken);
        if (loaded.IsFailure)
        {
            return Result.Failure(loaded.Error);
        }

        var (habit, today) = loaded.Value;
        var result = habit.CheckOff(today, command.Time, clock.UtcNow);
        if (result.IsFailure)
        {
            return result;
        }

        habitsRepository.Update(habit);
        return Result.Success();
    }

    private async Task<Result<(Habit Habit, DateOnly Today)>> LoadOwnedGoodHabitAsync(
        HabitId id,
        CancellationToken cancellationToken
    )
    {
        var habit = await habitsRepository.GetByIdAsync(id, cancellationToken);
        if (habit is null)
        {
            return Result.Failure<(Habit, DateOnly)>(HabitErrors.NotFound(id));
        }

        if (habit.UserId != userIdentifierProvider.UserId)
        {
            return Result.Failure<(Habit, DateOnly)>(HabitErrors.NotOwned(id));
        }

        var settingsResult = await clock.RequireSettingsAsync(
            userIdentifierProvider.UserId,
            cancellationToken
        );
        if (settingsResult.IsFailure)
        {
            return Result.Failure<(Habit, DateOnly)>(settingsResult.Error);
        }

        return Result.Success((habit, clock.Today(settingsResult.Value.TimeZoneId)));
    }
}
