using TrackYourLife.SharedLib.Domain.Errors;
using TrackYourLife.SharedLib.Domain.Results;

namespace TrackYourLife.Modules.Habits.Domain.Features.Habits;

public static class HabitErrors
{
    public static readonly Func<HabitId, Error> NotFound = id => Error.NotFound(id, nameof(Habit));
    public static readonly Func<HabitId, Error> NotOwned = id => Error.NotOwned(id, nameof(Habit));

    public static readonly Error TimeZoneRequired = new(
        "Habit.TimeZoneRequired",
        "Save a timezone before using habits.",
        400
    );

    public static readonly Error InvalidTimeZone = new(
        "Habit.InvalidTimeZone",
        "The timezone is not a valid IANA timezone.",
        400
    );

    public static readonly Error DuplicateClockTime = new(
        "Habit.DuplicateClockTime",
        "The same clock time cannot be used twice on one day.",
        400
    );

    public static readonly Error ClockTimeRequired = new(
        "Habit.ClockTimeRequired",
        "A good habit needs at least one clock time.",
        400
    );

    public static readonly Error WeekdayRequired = new(
        "Habit.WeekdayRequired",
        "A good habit needs at least one weekday.",
        400
    );

    public static readonly Error NotScheduledToday = new(
        "Habit.NotScheduledToday",
        "This habit is not scheduled today.",
        400
    );

    public static readonly Error UnknownClockTime = new(
        "Habit.UnknownClockTime",
        "That clock time is not on today's schedule.",
        400
    );

    public static readonly Error WrongKind = new(
        "Habit.WrongKind",
        "This action is not valid for this habit kind.",
        400
    );

    public static readonly Error SlipOutOfRange = new(
        "Habit.SlipOutOfRange",
        "A slip must be from habit creation through now.",
        400
    );

    public static readonly Error NoSlipToUndo = new(
        "Habit.NoSlipToUndo",
        "There is no slip to undo.",
        400
    );
}
