namespace TrackYourLife.Modules.Habits.Contracts.Dtos;

public sealed record HabitHistoryDayDto(
    DateOnly Date,
    bool Scheduled,
    bool Completed,
    IReadOnlyList<TimeOnly> CheckedTimes,
    int SlipCount
);
