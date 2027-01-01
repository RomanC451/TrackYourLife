using TrackYourLife.SharedLib.Domain.Results;

namespace TrackYourLife.Modules.Habits.Domain.Features.Habits;

public static class HabitTimeZones
{
    public static Result Validate(string? timeZoneId)
    {
        if (string.IsNullOrWhiteSpace(timeZoneId))
        {
            return Result.Failure(HabitErrors.InvalidTimeZone);
        }

        try
        {
            _ = TimeZoneInfo.FindSystemTimeZoneById(timeZoneId.Trim());
            return Result.Success();
        }
        catch (TimeZoneNotFoundException)
        {
            return Result.Failure(HabitErrors.InvalidTimeZone);
        }
        catch (InvalidTimeZoneException)
        {
            return Result.Failure(HabitErrors.InvalidTimeZone);
        }
    }

    public static TimeZoneInfo Get(string timeZoneId) =>
        TimeZoneInfo.FindSystemTimeZoneById(timeZoneId);

    public static DateOnly LocalDate(DateTime utc, string timeZoneId)
    {
        var utcSpecified = DateTime.SpecifyKind(utc, DateTimeKind.Utc);
        var local = TimeZoneInfo.ConvertTimeFromUtc(utcSpecified, Get(timeZoneId));
        return DateOnly.FromDateTime(local);
    }

    public static DateTime ToUtc(DateTime localUnspecified, string timeZoneId)
    {
        var unspecified = DateTime.SpecifyKind(localUnspecified, DateTimeKind.Unspecified);
        return TimeZoneInfo.ConvertTimeToUtc(unspecified, Get(timeZoneId));
    }
}
