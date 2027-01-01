using TrackYourLife.SharedLib.Domain.Ids;
using TrackYourLife.SharedLib.Domain.Primitives;
using TrackYourLife.SharedLib.Domain.Results;

namespace TrackYourLife.Modules.Habits.Domain.Features.Habits;

public sealed class HabitAccountSettings : Entity<HabitAccountSettingsId>
{
    public UserId UserId { get; private set; } = UserId.Empty;
    public string TimeZoneId { get; private set; } = string.Empty;

    private HabitAccountSettings() { }

    private HabitAccountSettings(HabitAccountSettingsId id, UserId userId, string timeZoneId)
        : base(id)
    {
        UserId = userId;
        TimeZoneId = timeZoneId;
    }

    public static Result<HabitAccountSettings> Create(UserId userId, string timeZoneId)
    {
        var validation = HabitTimeZones.Validate(timeZoneId);
        if (validation.IsFailure)
        {
            return Result.Failure<HabitAccountSettings>(validation.Error);
        }

        return Result.Success(
            new HabitAccountSettings(HabitAccountSettingsId.NewId(), userId, timeZoneId.Trim())
        );
    }

    public Result UpdateTimeZone(string timeZoneId)
    {
        var validation = HabitTimeZones.Validate(timeZoneId);
        if (validation.IsFailure)
        {
            return validation;
        }

        TimeZoneId = timeZoneId.Trim();
        return Result.Success();
    }
}
