using TrackYourLife.Modules.Habits.Domain.Features.Habits;

namespace TrackYourLife.Modules.Habits.Application.Features.Habits.Commands.CreateGoodHabit;

public sealed record CreateGoodHabitCommand(
    string Name,
    IReadOnlyList<DayOfWeek> Weekdays,
    IReadOnlyList<TimeOnly> Times
) : ICommand<HabitId>;
