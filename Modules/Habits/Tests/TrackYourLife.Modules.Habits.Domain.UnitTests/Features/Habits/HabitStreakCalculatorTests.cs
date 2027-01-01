using TrackYourLife.Modules.Habits.Domain.Features.Habits;
using TrackYourLife.SharedLib.Domain.Ids;

namespace TrackYourLife.Modules.Habits.Domain.UnitTests.Features.Habits;

public class HabitStreakCalculatorTests
{
    private static readonly UserId UserId = UserId.NewId();
    private static readonly TimeOnly Morning = new(8, 0);
    private static readonly TimeOnly Evening = new(20, 0);
    private static readonly DayOfWeek[] EveryDay =
    [
        DayOfWeek.Monday,
        DayOfWeek.Tuesday,
        DayOfWeek.Wednesday,
        DayOfWeek.Thursday,
        DayOfWeek.Friday,
        DayOfWeek.Saturday,
        DayOfWeek.Sunday,
    ];

    [Fact]
    public void CreateGood_RejectsDuplicateClockTimes()
    {
        var result = Habit.CreateGood(
            HabitId.NewId(),
            UserId,
            "Meditate",
            new DateOnly(2027, 1, 1),
            DateTime.UtcNow,
            EveryDay,
            [Morning, Morning]
        );

        result.IsFailure.Should().BeTrue();
        result.Error.Should().Be(HabitErrors.DuplicateClockTime);
    }

    [Fact]
    public void CurrentStreak_IncludesTodayOnlyAfterEveryTimeIsChecked()
    {
        var today = new DateOnly(2027, 1, 3);
        var habit = CreateDailyHabit(today.AddDays(-2), [Morning, Evening]);

        habit.CheckOff(today.AddDays(-2), Morning, DateTime.UtcNow).IsSuccess.Should().BeTrue();
        habit.CheckOff(today.AddDays(-2), Evening, DateTime.UtcNow).IsSuccess.Should().BeTrue();
        habit.CheckOff(today.AddDays(-1), Morning, DateTime.UtcNow).IsSuccess.Should().BeTrue();
        habit.CheckOff(today.AddDays(-1), Evening, DateTime.UtcNow).IsSuccess.Should().BeTrue();
        habit.CheckOff(today, Morning, DateTime.UtcNow).IsSuccess.Should().BeTrue();

        var beforeEvening = HabitStreakCalculator.Calculate(habit, today);
        beforeEvening.Current.Should().Be(2);

        habit.CheckOff(today, Evening, DateTime.UtcNow).IsSuccess.Should().BeTrue();
        var afterEvening = HabitStreakCalculator.Calculate(habit, today);
        afterEvening.Current.Should().Be(3);
        afterEvening.Best.Should().Be(3);
    }

    [Fact]
    public void MissedScheduledDay_ResetsCurrentStreak()
    {
        var today = new DateOnly(2027, 1, 4);
        var habit = CreateDailyHabit(today.AddDays(-3), [Morning]);

        habit.CheckOff(today.AddDays(-3), Morning, DateTime.UtcNow);
        habit.CheckOff(today.AddDays(-1), Morning, DateTime.UtcNow);

        var streaks = HabitStreakCalculator.Calculate(habit, today);
        streaks.Current.Should().Be(1);
        streaks.Best.Should().Be(1);
    }

    [Fact]
    public void UnscheduledWeekdays_DoNotBreakTheStreak()
    {
        var friday = new DateOnly(2027, 1, 1);
        var monday = new DateOnly(2027, 1, 4);
        var habit = Habit
            .CreateGood(
                HabitId.NewId(),
                UserId,
                "Weekday stretch",
                friday,
                DateTime.UtcNow,
                [DayOfWeek.Friday, DayOfWeek.Monday],
                [Morning]
            )
            .Value;

        habit.CheckOff(friday, Morning, DateTime.UtcNow);
        habit.CheckOff(monday, Morning, DateTime.UtcNow);

        var streaks = HabitStreakCalculator.Calculate(habit, monday);
        streaks.Current.Should().Be(2);
    }

    [Fact]
    public void UndoTodaysCheckOffs_RemovesOnlyToday()
    {
        var today = new DateOnly(2027, 1, 2);
        var habit = CreateDailyHabit(today.AddDays(-1), [Morning]);
        habit.CheckOff(today.AddDays(-1), Morning, DateTime.UtcNow);
        habit.CheckOff(today, Morning, DateTime.UtcNow);

        habit.UndoTodaysCheckOffs(today).IsSuccess.Should().BeTrue();

        habit.CheckOffs.Should().ContainSingle(c => c.LocalDate == today.AddDays(-1));
        HabitStreakCalculator.Calculate(habit, today).Current.Should().Be(1);
    }

    [Fact]
    public void UndoLatestSlip_RestoresPreviousSlip()
    {
        var created = new DateTime(2027, 1, 1, 8, 0, 0, DateTimeKind.Utc);
        var habit = Habit
            .CreateBad(
                HabitId.NewId(),
                UserId,
                "Smoking",
                new DateOnly(2027, 1, 1),
                created,
                lastSlipAtUtc: null,
                lastSlipLocalDate: null
            )
            .Value;

        var first = created.AddHours(2);
        var second = created.AddHours(5);
        habit.RecordSlip(first, new DateOnly(2027, 1, 1), second).IsSuccess.Should().BeTrue();
        habit.RecordSlip(second, new DateOnly(2027, 1, 1), second).IsSuccess.Should().BeTrue();

        habit.UndoLatestSlip().IsSuccess.Should().BeTrue();
        habit.TimerStartedAtUtc().Should().Be(first);
    }

    private static Habit CreateDailyHabit(DateOnly createdOn, TimeOnly[] times) =>
        Habit
            .CreateGood(
                HabitId.NewId(),
                UserId,
                "Daily",
                createdOn,
                DateTime.UtcNow,
                EveryDay,
                times
            )
            .Value;
}
