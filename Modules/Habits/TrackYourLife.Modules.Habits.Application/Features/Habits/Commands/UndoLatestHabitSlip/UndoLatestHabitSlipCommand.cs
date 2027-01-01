using TrackYourLife.Modules.Habits.Domain.Features.Habits;

namespace TrackYourLife.Modules.Habits.Application.Features.Habits.Commands.UndoLatestHabitSlip;

public sealed record UndoLatestHabitSlipCommand(HabitId Id) : ICommand;
