namespace TrackYourLife.Modules.Habits.Contracts.Dtos;

public sealed record BadHabitDto(
    Guid Id,
    string Name,
    DateTime CreatedOnUtc,
    DateTime TimerStartedAtUtc,
    DateTime? LastSlipAtUtc,
    bool CanUndoSlip,
    IReadOnlyList<HabitSlipDto> RecentSlips,
    IReadOnlyList<HabitHistoryDayDto> History
);
