using TrackYourLife.SharedLib.Domain.Ids;

namespace TrackYourLife.Modules.Habits.Domain.Features.Habits;

public interface IHabitsQuery
{
    Task<IReadOnlyList<HabitReadModel>> GetByUserIdAsync(
        UserId userId,
        CancellationToken cancellationToken = default
    );

    Task<HabitAccountSettingsReadModel?> GetSettingsByUserIdAsync(
        UserId userId,
        CancellationToken cancellationToken = default
    );
}
