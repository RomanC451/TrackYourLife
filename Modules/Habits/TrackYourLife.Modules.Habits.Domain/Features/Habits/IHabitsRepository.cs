using TrackYourLife.SharedLib.Domain.Ids;

namespace TrackYourLife.Modules.Habits.Domain.Features.Habits;

public interface IHabitsRepository
{
    Task<Habit?> GetByIdAsync(HabitId id, CancellationToken cancellationToken = default);

    Task AddAsync(Habit habit, CancellationToken cancellationToken = default);

    void Update(Habit habit);

    void Remove(Habit habit);
}
