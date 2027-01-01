namespace TrackYourLife.Modules.Habits.Domain.Features.Habits;

[Flags]
public enum HabitWeekdays
{
    None = 0,
    Monday = 1,
    Tuesday = 2,
    Wednesday = 4,
    Thursday = 8,
    Friday = 16,
    Saturday = 32,
    Sunday = 64,
    EveryDay = Monday | Tuesday | Wednesday | Thursday | Friday | Saturday | Sunday,
}

public static class HabitWeekdaysExtensions
{
    public static HabitWeekdays FromDayOfWeek(DayOfWeek day) =>
        day switch
        {
            DayOfWeek.Monday => HabitWeekdays.Monday,
            DayOfWeek.Tuesday => HabitWeekdays.Tuesday,
            DayOfWeek.Wednesday => HabitWeekdays.Wednesday,
            DayOfWeek.Thursday => HabitWeekdays.Thursday,
            DayOfWeek.Friday => HabitWeekdays.Friday,
            DayOfWeek.Saturday => HabitWeekdays.Saturday,
            DayOfWeek.Sunday => HabitWeekdays.Sunday,
            _ => HabitWeekdays.None,
        };

    public static bool Includes(this HabitWeekdays weekdays, DateOnly date) =>
        weekdays.HasFlag(FromDayOfWeek(date.DayOfWeek));

    public static HabitWeekdays FromDays(IEnumerable<DayOfWeek> days)
    {
        var result = HabitWeekdays.None;
        foreach (var day in days)
        {
            result |= FromDayOfWeek(day);
        }

        return result;
    }

    public static IReadOnlyList<DayOfWeek> ToDays(this HabitWeekdays weekdays)
    {
        var days = new List<DayOfWeek>();
        if (weekdays.HasFlag(HabitWeekdays.Monday))
        {
            days.Add(DayOfWeek.Monday);
        }

        if (weekdays.HasFlag(HabitWeekdays.Tuesday))
        {
            days.Add(DayOfWeek.Tuesday);
        }

        if (weekdays.HasFlag(HabitWeekdays.Wednesday))
        {
            days.Add(DayOfWeek.Wednesday);
        }

        if (weekdays.HasFlag(HabitWeekdays.Thursday))
        {
            days.Add(DayOfWeek.Thursday);
        }

        if (weekdays.HasFlag(HabitWeekdays.Friday))
        {
            days.Add(DayOfWeek.Friday);
        }

        if (weekdays.HasFlag(HabitWeekdays.Saturday))
        {
            days.Add(DayOfWeek.Saturday);
        }

        if (weekdays.HasFlag(HabitWeekdays.Sunday))
        {
            days.Add(DayOfWeek.Sunday);
        }

        return days;
    }
}
