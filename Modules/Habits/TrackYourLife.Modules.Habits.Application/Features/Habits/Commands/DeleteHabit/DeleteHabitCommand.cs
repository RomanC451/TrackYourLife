using TrackYourLife.Modules.Habits.Domain.Features.Habits;

namespace TrackYourLife.Modules.Habits.Application.Features.Habits.Commands.DeleteHabit;

public sealed record DeleteHabitCommand(HabitId Id) : ICommand;
