using TrackYourLife.Modules.Habits.Domain.Features.Habits;
using TrackYourLife.SharedLib.Application.Abstraction;
using TrackYourLife.SharedLib.Domain.Ids;
using TrackYourLife.SharedLib.Domain.Results;

namespace TrackYourLife.Modules.Habits.Application.Services;

internal sealed class HabitAccountClock(
    IHabitAccountSettingsRepository settingsRepository,
    IDateTimeProvider dateTimeProvider
)
{
    public DateTime UtcNow => dateTimeProvider.UtcNow;

    public async Task<Result<HabitAccountSettings>> RequireSettingsAsync(
        UserId userId,
        CancellationToken cancellationToken
    )
    {
        var settings = await settingsRepository.GetByUserIdAsync(userId, cancellationToken);
        if (settings is null)
        {
            return Result.Failure<HabitAccountSettings>(HabitErrors.TimeZoneRequired);
        }

        return Result.Success(settings);
    }

    public DateOnly Today(string timeZoneId) => HabitTimeZones.LocalDate(UtcNow, timeZoneId);
}
