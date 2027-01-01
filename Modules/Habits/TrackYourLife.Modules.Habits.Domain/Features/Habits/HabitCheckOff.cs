using TrackYourLife.SharedLib.Domain.Primitives;

namespace TrackYourLife.Modules.Habits.Domain.Features.Habits;

public sealed class HabitCheckOff : Entity<HabitCheckOffId>
{
    public HabitId HabitId { get; private set; } = HabitId.Empty;
    public DateOnly LocalDate { get; private set; }
    public TimeOnly Time { get; private set; }
    public DateTime CheckedOffAtUtc { get; private set; }

    private HabitCheckOff() { }

    private HabitCheckOff(
        HabitCheckOffId id,
        HabitId habitId,
        DateOnly localDate,
        TimeOnly time,
        DateTime checkedOffAtUtc
    )
        : base(id)
    {
        HabitId = habitId;
        LocalDate = localDate;
        Time = time;
        CheckedOffAtUtc = checkedOffAtUtc;
    }

    public static HabitCheckOff Create(
        HabitId habitId,
        DateOnly localDate,
        TimeOnly time,
        DateTime checkedOffAtUtc
    ) => new(HabitCheckOffId.NewId(), habitId, localDate, time, checkedOffAtUtc);
}
