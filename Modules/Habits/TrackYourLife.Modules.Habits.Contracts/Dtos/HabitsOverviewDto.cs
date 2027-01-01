namespace TrackYourLife.Modules.Habits.Contracts.Dtos;

public sealed record HabitsOverviewDto(
    string TimeZoneId,
    DateOnly Today,
    IReadOnlyList<GoodHabitDto> GoodHabits,
    IReadOnlyList<BadHabitDto> BadHabits
);
