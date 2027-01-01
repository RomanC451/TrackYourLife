using TrackYourLife.Modules.Habits.Application.Services;
using TrackYourLife.Modules.Habits.Domain.Features.Habits;
using TrackYourLife.SharedLib.Application.Abstraction;

namespace TrackYourLife.Modules.Habits.Application.Features.Habits.Commands.CreateGoodHabit;

internal sealed class CreateGoodHabitCommandHandler(
    IHabitsRepository habitsRepository,
    HabitAccountClock clock,
    IUserIdentifierProvider userIdentifierProvider
) : ICommandHandler<CreateGoodHabitCommand, HabitId>
{
    public async Task<Result<HabitId>> Handle(
        CreateGoodHabitCommand command,
        CancellationToken cancellationToken
    )
    {
        var settingsResult = await clock.RequireSettingsAsync(
            userIdentifierProvider.UserId,
            cancellationToken
        );
        if (settingsResult.IsFailure)
        {
            return Result.Failure<HabitId>(settingsResult.Error);
        }

        var today = clock.Today(settingsResult.Value.TimeZoneId);
        var result = Habit.CreateGood(
            HabitId.NewId(),
            userIdentifierProvider.UserId,
            command.Name,
            today,
            clock.UtcNow,
            command.Weekdays,
            command.Times
        );

        if (result.IsFailure)
        {
            return Result.Failure<HabitId>(result.Error);
        }

        await habitsRepository.AddAsync(result.Value, cancellationToken);
        return Result.Success(result.Value.Id);
    }
}
