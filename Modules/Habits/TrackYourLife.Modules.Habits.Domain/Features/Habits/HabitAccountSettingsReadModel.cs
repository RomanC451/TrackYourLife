using TrackYourLife.SharedLib.Domain.Ids;
using TrackYourLife.SharedLib.Domain.Primitives;

namespace TrackYourLife.Modules.Habits.Domain.Features.Habits;

public sealed record HabitAccountSettingsReadModel(
    HabitAccountSettingsId Id,
    UserId UserId,
    string TimeZoneId
) : IReadModel<HabitAccountSettingsId>;
