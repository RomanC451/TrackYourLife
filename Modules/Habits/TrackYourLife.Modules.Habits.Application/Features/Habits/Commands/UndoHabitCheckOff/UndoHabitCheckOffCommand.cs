using TrackYourLife.Modules.Habits.Domain.Features.Habits;

namespace TrackYourLife.Modules.Habits.Application.Features.Habits.Commands.UndoHabitCheckOff;

public sealed record UndoHabitCheckOffCommand(HabitId Id, TimeOnly Time) : ICommand;
