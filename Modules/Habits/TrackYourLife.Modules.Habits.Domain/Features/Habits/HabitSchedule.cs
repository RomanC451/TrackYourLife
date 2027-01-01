using TrackYourLife.SharedLib.Domain.Primitives;
using TrackYourLife.SharedLib.Domain.Results;

namespace TrackYourLife.Modules.Habits.Domain.Features.Habits;

public sealed class HabitSchedule : Entity<HabitScheduleId>
{
    public HabitId HabitId { get; private set; } = HabitId.Empty;
    public DateOnly EffectiveFrom { get; private set; }
    public HabitWeekdays Weekdays { get; private set; }
    public List<HabitScheduleTime> Times { get; private set; } = [];

    private HabitSchedule() { }

    private HabitSchedule(
        HabitScheduleId id,
        HabitId habitId,
        DateOnly effectiveFrom,
        HabitWeekdays weekdays,
        List<HabitScheduleTime> times
    )
        : base(id)
    {
        HabitId = habitId;
        EffectiveFrom = effectiveFrom;
        Weekdays = weekdays;
        Times = times;
    }

    public IReadOnlyList<TimeOnly> GetClockTimes() =>
        Times.Select(t => t.Time).OrderBy(t => t).ToList();

    public static Result<HabitSchedule> Create(
        HabitId habitId,
        DateOnly effectiveFrom,
        IReadOnlyCollection<DayOfWeek> weekdays,
        IReadOnlyCollection<TimeOnly> times
    )
    {
        var weekdayFlags = HabitWeekdaysExtensions.FromDays(weekdays);
        if (weekdayFlags == HabitWeekdays.None)
        {
            return Result.Failure<HabitSchedule>(HabitErrors.WeekdayRequired);
        }

        if (times.Count == 0)
        {
            return Result.Failure<HabitSchedule>(HabitErrors.ClockTimeRequired);
        }

        if (times.Distinct().Count() != times.Count)
        {
            return Result.Failure<HabitSchedule>(HabitErrors.DuplicateClockTime);
        }

        var scheduleId = HabitScheduleId.NewId();
        var scheduleTimes = times
            .OrderBy(t => t)
            .Select(time => HabitScheduleTime.Create(scheduleId, time))
            .ToList();

        return Result.Success(
            new HabitSchedule(scheduleId, habitId, effectiveFrom, weekdayFlags, scheduleTimes)
        );
    }

    internal static HabitSchedule Rehydrate(
        HabitScheduleId id,
        HabitId habitId,
        DateOnly effectiveFrom,
        HabitWeekdays weekdays,
        List<HabitScheduleTime> times
    ) => new(id, habitId, effectiveFrom, weekdays, times);

    public bool SameAs(IReadOnlyCollection<DayOfWeek> weekdays, IReadOnlyCollection<TimeOnly> times)
    {
        var weekdayFlags = HabitWeekdaysExtensions.FromDays(weekdays);
        var orderedTimes = times.OrderBy(t => t).ToList();
        return Weekdays == weekdayFlags && GetClockTimes().SequenceEqual(orderedTimes);
    }
}
