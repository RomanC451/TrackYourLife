using TrackYourLife.SharedLib.Domain.Primitives;

namespace TrackYourLife.Modules.Habits.Domain.Features.Habits;

public sealed record HabitScheduleTimeReadModel(
    HabitScheduleTimeId Id,
    HabitScheduleId HabitScheduleId,
    TimeOnly Time
) : IReadModel<HabitScheduleTimeId>;
