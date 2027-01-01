using Microsoft.EntityFrameworkCore;
using TrackYourLife.Modules.Habits.Domain.Features.Habits;

namespace TrackYourLife.Modules.Habits.Infrastructure.Data.Habits;

internal sealed class HabitsRepository(HabitsWriteDbContext context) : IHabitsRepository
{
    public Task<Habit?> GetByIdAsync(HabitId id, CancellationToken cancellationToken = default) =>
        context
            .Habits.Include(h => h.Schedules)
            .ThenInclude(s => s.Times)
            .Include(h => h.CheckOffs)
            .Include(h => h.Slips)
            .FirstOrDefaultAsync(h => h.Id == id, cancellationToken);

    public async Task AddAsync(Habit habit, CancellationToken cancellationToken = default) =>
        await context.Habits.AddAsync(habit, cancellationToken);

    public void Update(Habit habit) => context.Habits.Update(habit);

    public void Remove(Habit habit) => context.Habits.Remove(habit);
}
