using TrackYourLife.Modules.Habits.Application.Services;
using TrackYourLife.Modules.Habits.Domain.Features.Habits;
using TrackYourLife.SharedLib.Application.Abstraction;

namespace TrackYourLife.Modules.Habits.Application.Features.Habits.Commands.RecordHabitSlip;

internal sealed class RecordHabitSlipCommandHandler(
    IHabitsRepository habitsRepository,
    HabitAccountClock clock,
    IUserIdentifierProvider userIdentifierProvider
) : ICommandHandler<RecordHabitSlipCommand>
{
    public async Task<Result> Handle(
        RecordHabitSlipCommand command,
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

        var slippedAt = command.SlippedAtUtc is null
            ? clock.UtcNow
            : DateTime.SpecifyKind(command.SlippedAtUtc.Value, DateTimeKind.Utc);

        // datetime-local inputs drop seconds, so a slip chosen in the creation
        // minute can land just before CreatedOnUtc. Treat that minute as creation.
        if (
            slippedAt < habit.CreatedOnUtc
            && habit.CreatedOnUtc - slippedAt < TimeSpan.FromMinutes(1)
            && slippedAt <= clock.UtcNow
        )
        {
            slippedAt = habit.CreatedOnUtc;
        }

        var localDate = HabitTimeZones.LocalDate(slippedAt, settingsResult.Value.TimeZoneId);
        var result = habit.RecordSlip(slippedAt, localDate, clock.UtcNow);
        if (result.IsFailure)
        {
            return result;
        }

        habitsRepository.Update(habit);
        return Result.Success();
    }
}
