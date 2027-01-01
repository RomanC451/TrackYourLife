using Microsoft.EntityFrameworkCore;
using TrackYourLife.Modules.Habits.Domain.Features.Habits;
using TrackYourLife.SharedLib.Domain.Ids;

namespace TrackYourLife.Modules.Habits.Infrastructure.Data.Habits;

internal sealed class HabitAccountSettingsRepository(HabitsWriteDbContext context)
    : IHabitAccountSettingsRepository
{
    public Task<HabitAccountSettings?> GetByUserIdAsync(
        UserId userId,
        CancellationToken cancellationToken = default
    ) => context.HabitAccountSettings.FirstOrDefaultAsync(s => s.UserId == userId, cancellationToken);

    public async Task AddAsync(
        HabitAccountSettings settings,
        CancellationToken cancellationToken = default
    ) => await context.HabitAccountSettings.AddAsync(settings, cancellationToken);

    public void Update(HabitAccountSettings settings) =>
        context.HabitAccountSettings.Update(settings);
}
