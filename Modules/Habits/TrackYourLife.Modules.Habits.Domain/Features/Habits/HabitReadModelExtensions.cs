namespace TrackYourLife.Modules.Habits.Domain.Features.Habits;

public static class HabitReadModelExtensions
{
    public static Habit ToHabit(this HabitReadModel readModel) => Habit.FromReadModel(readModel);
}
