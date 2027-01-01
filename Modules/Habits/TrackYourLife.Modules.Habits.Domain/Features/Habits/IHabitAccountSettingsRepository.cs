using TrackYourLife.SharedLib.Domain.Ids;

namespace TrackYourLife.Modules.Habits.Domain.Features.Habits;

public interface IHabitAccountSettingsRepository
{
    Task<HabitAccountSettings?> GetByUserIdAsync(
        UserId userId,
        CancellationToken cancellationToken = default
    );

    Task AddAsync(HabitAccountSettings settings, CancellationToken cancellationToken = default);

    void Update(HabitAccountSettings settings);
}
