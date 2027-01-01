using TrackYourLife.Modules.Habits.Application.Services;
using TrackYourLife.Modules.Habits.Domain.Features.Habits;
using TrackYourLife.SharedLib.Application.Abstraction;

namespace TrackYourLife.Modules.Habits.Application.Features.Habits.Commands.CreateBadHabit;

internal sealed class CreateBadHabitCommandHandler(
    IHabitsRepository habitsRepository,
    HabitAccountClock clock,
    IUserIdentifierProvider userIdentifierProvider
) : ICommandHandler<CreateBadHabitCommand, HabitId>
{
    public async Task<Result<HabitId>> Handle(
        CreateBadHabitCommand command,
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

        DateTime? lastSlipUtc = command.LastSlipAtUtc is null
            ? null
            : DateTime.SpecifyKind(command.LastSlipAtUtc.Value, DateTimeKind.Utc);

        if (lastSlipUtc > clock.UtcNow)
        {
            return Result.Failure<HabitId>(HabitErrors.SlipOutOfRange);
        }

        var today = clock.Today(settingsResult.Value.TimeZoneId);
        DateOnly? lastSlipLocal = lastSlipUtc is null
            ? null
            : HabitTimeZones.LocalDate(lastSlipUtc.Value, settingsResult.Value.TimeZoneId);

        var result = Habit.CreateBad(
            HabitId.NewId(),
            userIdentifierProvider.UserId,
            command.Name,
            today,
            clock.UtcNow,
            lastSlipUtc,
            lastSlipLocal
        );

        if (result.IsFailure)
        {
            return Result.Failure<HabitId>(result.Error);
        }

        await habitsRepository.AddAsync(result.Value, cancellationToken);
        return Result.Success(result.Value.Id);
    }
}
