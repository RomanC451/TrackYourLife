using TrackYourLife.SharedLib.Domain.Primitives;

namespace TrackYourLife.Modules.Habits.Domain.Features.Habits;

public sealed record HabitScheduleReadModel(
    HabitScheduleId Id,
    HabitId HabitId,
    DateOnly EffectiveFrom,
    HabitWeekdays Weekdays
) : IReadModel<HabitScheduleId>
{
    public ICollection<HabitScheduleTimeReadModel> Times { get; init; } = [];
}
