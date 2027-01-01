namespace TrackYourLife.Modules.Habits.Contracts.Dtos;

public sealed record HabitsHomeDto(
    string? TimeZoneId,
    DateOnly? Today,
    IReadOnlyList<HomeGoodHabitDto> RemainingGoodHabits,
    IReadOnlyList<HomeBadHabitDto> BadHabits
);

public sealed record HomeGoodHabitDto(
    Guid Id,
    string Name,
    IReadOnlyList<TimeOnly> RemainingTimes
);

public sealed record HomeBadHabitDto(Guid Id, string Name, DateTime TimerStartedAtUtc);
