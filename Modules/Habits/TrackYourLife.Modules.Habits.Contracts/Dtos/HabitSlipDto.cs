namespace TrackYourLife.Modules.Habits.Contracts.Dtos;

public sealed record HabitSlipDto(Guid Id, DateTime SlippedAtUtc, DateOnly LocalDate);
