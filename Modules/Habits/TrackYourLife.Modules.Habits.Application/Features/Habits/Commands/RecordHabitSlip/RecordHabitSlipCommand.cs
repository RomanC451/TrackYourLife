using TrackYourLife.Modules.Habits.Domain.Features.Habits;

namespace TrackYourLife.Modules.Habits.Application.Features.Habits.Commands.RecordHabitSlip;

public sealed record RecordHabitSlipCommand(HabitId Id, DateTime? SlippedAtUtc) : ICommand;
