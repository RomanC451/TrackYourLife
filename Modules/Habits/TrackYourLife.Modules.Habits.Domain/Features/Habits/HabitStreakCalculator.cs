namespace TrackYourLife.Modules.Habits.Domain.Features.Habits;

public static class HabitStreakCalculator
{
    public static (int Current, int Best) Calculate(Habit habit, DateOnly today)
    {
        if (habit.Kind != HabitKind.Good)
        {
            return (0, 0);
        }

        var current = 0;
        if (IsScheduled(habit, today) && habit.IsDayComplete(today))
        {
            current++;
        }

        for (var day = today.AddDays(-1); day >= habit.CreatedOnLocalDate; day = day.AddDays(-1))
        {
            if (!IsScheduled(habit, day))
            {
                continue;
            }

            if (!habit.IsDayComplete(day))
            {
                break;
            }

            current++;
        }

        var best = 0;
        var running = 0;
        for (var day = habit.CreatedOnLocalDate; day <= today; day = day.AddDays(1))
        {
            if (!IsScheduled(habit, day))
            {
                continue;
            }

            if (day == today && !habit.IsDayComplete(day))
            {
                continue;
            }

            if (habit.IsDayComplete(day))
            {
                running++;
                if (running > best)
                {
                    best = running;
                }
            }
            else
            {
                running = 0;
            }
        }

        if (current > best)
        {
            best = current;
        }

        return (current, best);
    }

    private static bool IsScheduled(Habit habit, DateOnly date)
    {
        var schedule = habit.ScheduleOn(date);
        return schedule is not null && schedule.Weekdays.Includes(date);
    }
}
