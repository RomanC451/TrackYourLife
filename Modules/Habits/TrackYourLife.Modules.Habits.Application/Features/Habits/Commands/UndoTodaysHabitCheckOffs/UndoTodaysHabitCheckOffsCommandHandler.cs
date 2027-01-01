using TrackYourLife.Modules.Habits.Application.Services;
using TrackYourLife.Modules.Habits.Domain.Features.Habits;
using TrackYourLife.SharedLib.Application.Abstraction;

namespace TrackYourLife.Modules.Habits.Application.Features.Habits.Commands.UndoTodaysHabitCheckOffs;

internal sealed class UndoTodaysHabitCheckOffsCommandHandler(
    IHabitsRepository habitsRepository,
    HabitAccountClock clock,
    IUserIdentifierProvider userIdentifierProvider
) : ICommandHandler<UndoTodaysHabitCheckOffsCommand>
{
    public async Task<Result> Handle(
        UndoTodaysHabitCheckOffsCommand command,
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

        var today = clock.Today(settingsResult.Value.TimeZoneId);
        var result = habit.UndoTodaysCheckOffs(today);
        if (result.IsFailure)
        {
            return result;
        }

        habitsRepository.Update(habit);
        return Result.Success();
    }
}
