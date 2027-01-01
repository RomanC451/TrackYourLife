using TrackYourLife.Modules.Habits.Contracts.Dtos;
using TrackYourLife.Modules.Habits.Domain.Features.Habits;

namespace TrackYourLife.Modules.Habits.Application.Features.Habits.Queries;

internal static class HabitOverviewMapper
{
    private const int HistoryDays = 14;

    public static GoodHabitDto ToGoodDto(Habit habit, DateOnly today)
    {
        var currentSchedule = habit.ScheduleOn(today) ?? habit.Schedules.OrderBy(s => s.EffectiveFrom).Last();
        var todaysSchedule = habit.ScheduleOn(today);
        var scheduledToday = todaysSchedule is not null && todaysSchedule.Weekdays.Includes(today);
        var todaysTimes = scheduledToday ? todaysSchedule!.GetClockTimes() : [];
        var checkedToday = habit
            .CheckOffs.Where(c => c.LocalDate == today)
            .Select(c => c.Time)
            .OrderBy(t => t)
            .ToList();
        var (current, best) = HabitStreakCalculator.Calculate(habit, today);

        return new GoodHabitDto(
            habit.Id.Value,
            habit.Name,
            currentSchedule.Weekdays.ToDays(),
            currentSchedule.GetClockTimes(),
            todaysTimes,
            checkedToday,
            scheduledToday,
            scheduledToday && habit.IsDayComplete(today),
            current,
            best,
            BuildHistory(habit, today, isGood: true)
        );
    }

    public static BadHabitDto ToBadDto(Habit habit, DateOnly today)
    {
        var latest = habit.LatestSlip();
        var recentSlips = habit
            .Slips.OrderByDescending(s => s.SlippedAtUtc)
            .Take(20)
            .Select(s => new HabitSlipDto(s.Id.Value, s.SlippedAtUtc, s.LocalDate))
            .ToList();

        return new BadHabitDto(
            habit.Id.Value,
            habit.Name,
            habit.CreatedOnUtc,
            habit.TimerStartedAtUtc(),
            latest?.SlippedAtUtc,
            latest is not null,
            recentSlips,
            BuildHistory(habit, today, isGood: false)
        );
    }

    public static HomeGoodHabitDto ToHomeGoodDto(Habit habit, DateOnly today)
    {
        var schedule = habit.ScheduleOn(today);
        if (schedule is null || !schedule.Weekdays.Includes(today))
        {
            return new HomeGoodHabitDto(habit.Id.Value, habit.Name, []);
        }

        var checkedTimes = habit
            .CheckOffs.Where(c => c.LocalDate == today)
            .Select(c => c.Time)
            .ToHashSet();
        var remaining = schedule.GetClockTimes().Where(t => !checkedTimes.Contains(t)).ToList();
        return new HomeGoodHabitDto(habit.Id.Value, habit.Name, remaining);
    }

    private static List<HabitHistoryDayDto> BuildHistory(Habit habit, DateOnly today, bool isGood)
    {
        var start = today.AddDays(-(HistoryDays - 1));
        if (start < habit.CreatedOnLocalDate)
        {
            start = habit.CreatedOnLocalDate;
        }

        var days = new List<HabitHistoryDayDto>();
        for (var day = start; day <= today; day = day.AddDays(1))
        {
            if (isGood)
            {
                var schedule = habit.ScheduleOn(day);
                var scheduled = schedule is not null && schedule.Weekdays.Includes(day);
                var checkedTimes = habit
                    .CheckOffs.Where(c => c.LocalDate == day)
                    .Select(c => c.Time)
                    .OrderBy(t => t)
                    .ToList();
                days.Add(
                    new HabitHistoryDayDto(
                        day,
                        scheduled,
                        scheduled && habit.IsDayComplete(day),
                        checkedTimes,
                        0
                    )
                );
            }
            else
            {
                var slipCount = habit.Slips.Count(s => s.LocalDate == day);
                days.Add(new HabitHistoryDayDto(day, false, slipCount == 0, [], slipCount));
            }
        }

        return days;
    }
}
