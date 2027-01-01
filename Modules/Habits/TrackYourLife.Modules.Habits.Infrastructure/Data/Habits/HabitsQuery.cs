using Microsoft.EntityFrameworkCore;
using TrackYourLife.Modules.Habits.Domain.Features.Habits;
using TrackYourLife.SharedLib.Domain.Ids;

namespace TrackYourLife.Modules.Habits.Infrastructure.Data.Habits;

internal sealed class HabitsQuery(HabitsReadDbContext context) : IHabitsQuery
{
    public async Task<IReadOnlyList<HabitReadModel>> GetByUserIdAsync(
        UserId userId,
        CancellationToken cancellationToken = default
    ) =>
        await context
            .Habits.Include(h => h.Schedules)
            .ThenInclude(s => s.Times)
            .Include(h => h.CheckOffs)
            .Include(h => h.Slips)
            .Where(h => h.UserId == userId)
            .OrderBy(h => h.CreatedOnUtc)
            .ToListAsync(cancellationToken);

    public Task<HabitAccountSettingsReadModel?> GetSettingsByUserIdAsync(
        UserId userId,
        CancellationToken cancellationToken = default
    ) =>
        context.HabitAccountSettings.FirstOrDefaultAsync(
            s => s.UserId == userId,
            cancellationToken
        );
}
