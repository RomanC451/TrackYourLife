using TrackYourLife.Modules.Habits.Domain.Features.Habits;

namespace TrackYourLife.Modules.Habits.Application.Features.Habits.Commands.UpdateGoodHabit;

public sealed record UpdateGoodHabitCommand(
    HabitId Id,
    string Name,
    IReadOnlyList<DayOfWeek> Weekdays,
    IReadOnlyList<TimeOnly> Times
) : ICommand;
