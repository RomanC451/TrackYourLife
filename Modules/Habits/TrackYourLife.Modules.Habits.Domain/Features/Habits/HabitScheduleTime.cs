using TrackYourLife.SharedLib.Domain.Primitives;

namespace TrackYourLife.Modules.Habits.Domain.Features.Habits;

public sealed class HabitScheduleTime : Entity<HabitScheduleTimeId>
{
    public HabitScheduleId HabitScheduleId { get; private set; } = HabitScheduleId.Empty;
    public TimeOnly Time { get; private set; }

    private HabitScheduleTime() { }

    private HabitScheduleTime(HabitScheduleTimeId id, HabitScheduleId scheduleId, TimeOnly time)
        : base(id)
    {
        HabitScheduleId = scheduleId;
        Time = time;
    }

    public static HabitScheduleTime Create(HabitScheduleId scheduleId, TimeOnly time) =>
        new(HabitScheduleTimeId.NewId(), scheduleId, time);
}
