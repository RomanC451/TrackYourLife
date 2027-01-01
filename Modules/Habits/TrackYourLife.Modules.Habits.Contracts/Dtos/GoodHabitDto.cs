namespace TrackYourLife.Modules.Habits.Contracts.Dtos;

public sealed record GoodHabitDto(
    Guid Id,
    string Name,
    IReadOnlyList<DayOfWeek> Weekdays,
    IReadOnlyList<TimeOnly> Times,
    IReadOnlyList<TimeOnly> TodaysTimes,
    IReadOnlyList<TimeOnly> TodaysCheckedTimes,
    bool ScheduledToday,
    bool CompletedToday,
    int CurrentStreak,
    int BestStreak,
    IReadOnlyList<HabitHistoryDayDto> History
);
