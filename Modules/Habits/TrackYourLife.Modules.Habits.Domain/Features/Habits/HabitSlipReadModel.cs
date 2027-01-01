using TrackYourLife.SharedLib.Domain.Primitives;

namespace TrackYourLife.Modules.Habits.Domain.Features.Habits;

public sealed record HabitSlipReadModel(
    HabitSlipId Id,
    HabitId HabitId,
    DateTime SlippedAtUtc,
    DateOnly LocalDate
) : IReadModel<HabitSlipId>;
