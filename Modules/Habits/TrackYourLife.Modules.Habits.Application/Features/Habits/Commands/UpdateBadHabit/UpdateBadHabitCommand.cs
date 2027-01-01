using TrackYourLife.Modules.Habits.Domain.Features.Habits;

namespace TrackYourLife.Modules.Habits.Application.Features.Habits.Commands.UpdateBadHabit;

public sealed record UpdateBadHabitCommand(HabitId Id, string Name) : ICommand;
