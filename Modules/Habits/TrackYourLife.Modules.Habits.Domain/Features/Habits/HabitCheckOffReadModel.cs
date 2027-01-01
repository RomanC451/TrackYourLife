using TrackYourLife.SharedLib.Domain.Primitives;

namespace TrackYourLife.Modules.Habits.Domain.Features.Habits;

public sealed record HabitCheckOffReadModel(
    HabitCheckOffId Id,
    HabitId HabitId,
    DateOnly LocalDate,
    TimeOnly Time,
    DateTime CheckedOffAtUtc
) : IReadModel<HabitCheckOffId>;
