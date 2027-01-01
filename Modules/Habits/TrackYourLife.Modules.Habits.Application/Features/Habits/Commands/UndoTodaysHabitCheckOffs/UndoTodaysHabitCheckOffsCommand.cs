using TrackYourLife.Modules.Habits.Domain.Features.Habits;

namespace TrackYourLife.Modules.Habits.Application.Features.Habits.Commands.UndoTodaysHabitCheckOffs;

public sealed record UndoTodaysHabitCheckOffsCommand(HabitId Id) : ICommand;
