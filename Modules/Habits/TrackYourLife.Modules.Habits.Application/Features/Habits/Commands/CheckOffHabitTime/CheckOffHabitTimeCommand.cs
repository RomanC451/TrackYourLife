using TrackYourLife.Modules.Habits.Domain.Features.Habits;

namespace TrackYourLife.Modules.Habits.Application.Features.Habits.Commands.CheckOffHabitTime;

public sealed record CheckOffHabitTimeCommand(HabitId Id, TimeOnly Time) : ICommand;
