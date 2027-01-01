using TrackYourLife.Modules.Habits.Domain.Features.Habits;

namespace TrackYourLife.Modules.Habits.Application.Features.Habits.Commands.CreateBadHabit;

public sealed record CreateBadHabitCommand(string Name, DateTime? LastSlipAtUtc) : ICommand<HabitId>;
