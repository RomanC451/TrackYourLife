using TrackYourLife.SharedLib.Domain.Ids;
using TrackYourLife.SharedLib.Domain.Primitives;

namespace TrackYourLife.Modules.Habits.Domain.Features.Habits;

public sealed record HabitReadModel(
    HabitId Id,
    UserId UserId,
    string Name,
    HabitKind Kind,
    DateOnly CreatedOnLocalDate,
    DateTime CreatedOnUtc,
    DateTime? ModifiedOnUtc
) : IReadModel<HabitId>
{
    public ICollection<HabitScheduleReadModel> Schedules { get; init; } = [];
    public ICollection<HabitCheckOffReadModel> CheckOffs { get; init; } = [];
    public ICollection<HabitSlipReadModel> Slips { get; init; } = [];
}
