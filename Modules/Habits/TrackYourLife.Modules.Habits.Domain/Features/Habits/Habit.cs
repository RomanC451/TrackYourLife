using TrackYourLife.SharedLib.Domain.Errors;
using TrackYourLife.SharedLib.Domain.Ids;
using TrackYourLife.SharedLib.Domain.Primitives;
using TrackYourLife.SharedLib.Domain.Results;
using TrackYourLife.SharedLib.Domain.Utils;

namespace TrackYourLife.Modules.Habits.Domain.Features.Habits;

public sealed class Habit : AggregateRoot<HabitId>, IAuditableEntity
{
    public UserId UserId { get; private set; } = UserId.Empty;
    public string Name { get; private set; } = string.Empty;
    public HabitKind Kind { get; private set; }
    public DateOnly CreatedOnLocalDate { get; private set; }
    public DateTime CreatedOnUtc { get; private set; }
    public DateTime? ModifiedOnUtc { get; private set; }
    public List<HabitSchedule> Schedules { get; private set; } = [];
    public List<HabitCheckOff> CheckOffs { get; private set; } = [];
    public List<HabitSlip> Slips { get; private set; } = [];

    private Habit() { }

    private Habit(
        HabitId id,
        UserId userId,
        string name,
        HabitKind kind,
        DateOnly createdOnLocalDate,
        DateTime createdOnUtc
    )
        : base(id)
    {
        UserId = userId;
        Name = name;
        Kind = kind;
        CreatedOnLocalDate = createdOnLocalDate;
        CreatedOnUtc = createdOnUtc;
    }

    public static Result<Habit> CreateGood(
        HabitId id,
        UserId userId,
        string name,
        DateOnly createdOnLocalDate,
        DateTime createdOnUtc,
        IReadOnlyCollection<DayOfWeek> weekdays,
        IReadOnlyCollection<TimeOnly> times
    )
    {
        var habitResult = CreateCore(id, userId, name, HabitKind.Good, createdOnLocalDate, createdOnUtc);
        if (habitResult.IsFailure)
        {
            return habitResult;
        }

        var habit = habitResult.Value;
        var scheduleResult = HabitSchedule.Create(habit.Id, createdOnLocalDate, weekdays, times);
        if (scheduleResult.IsFailure)
        {
            return Result.Failure<Habit>(scheduleResult.Error);
        }

        habit.Schedules.Add(scheduleResult.Value);
        return Result.Success(habit);
    }

    public static Result<Habit> CreateBad(
        HabitId id,
        UserId userId,
        string name,
        DateOnly createdOnLocalDate,
        DateTime createdOnUtc,
        DateTime? lastSlipAtUtc,
        DateOnly? lastSlipLocalDate
    )
    {
        var habitResult = CreateCore(id, userId, name, HabitKind.Bad, createdOnLocalDate, createdOnUtc);
        if (habitResult.IsFailure)
        {
            return habitResult;
        }

        var habit = habitResult.Value;
        if (lastSlipAtUtc is null)
        {
            return Result.Success(habit);
        }

        if (lastSlipAtUtc > createdOnUtc)
        {
            return Result.Failure<Habit>(HabitErrors.SlipOutOfRange);
        }

        habit.Slips.Add(
            HabitSlip.Create(habit.Id, lastSlipAtUtc.Value, lastSlipLocalDate ?? createdOnLocalDate)
        );
        return Result.Success(habit);
    }

    public Result Rename(string name)
    {
        var result = Ensure.NotEmpty(
            name,
            DomainErrors.ArgumentError.Empty(nameof(Habit), nameof(name))
        );
        if (result.IsFailure)
        {
            return result;
        }

        Name = name.Trim();
        ModifiedOnUtc = DateTime.UtcNow;
        return Result.Success();
    }

    public Result UpdateGoodSchedule(
        DateOnly today,
        IReadOnlyCollection<DayOfWeek> weekdays,
        IReadOnlyCollection<TimeOnly> times
    )
    {
        if (Kind != HabitKind.Good)
        {
            return Result.Failure(HabitErrors.WrongKind);
        }

        var current = ScheduleOn(today);
        if (current is not null && current.SameAs(weekdays, times) && current.EffectiveFrom == today)
        {
            return Result.Success();
        }

        if (current is not null && current.SameAs(weekdays, times))
        {
            return Result.Success();
        }

        var scheduleResult = HabitSchedule.Create(Id, today, weekdays, times);
        if (scheduleResult.IsFailure)
        {
            return Result.Failure(scheduleResult.Error);
        }

        var existingToday = Schedules.FirstOrDefault(s => s.EffectiveFrom == today);
        if (existingToday is not null)
        {
            Schedules.Remove(existingToday);
        }

        Schedules.Add(scheduleResult.Value);
        ModifiedOnUtc = DateTime.UtcNow;
        return Result.Success();
    }

    public Result CheckOff(DateOnly today, TimeOnly time, DateTime utcNow)
    {
        if (Kind != HabitKind.Good)
        {
            return Result.Failure(HabitErrors.WrongKind);
        }

        var schedule = ScheduleOn(today);
        if (schedule is null || !schedule.Weekdays.Includes(today))
        {
            return Result.Failure(HabitErrors.NotScheduledToday);
        }

        if (!schedule.GetClockTimes().Contains(time))
        {
            return Result.Failure(HabitErrors.UnknownClockTime);
        }

        if (CheckOffs.Any(c => c.LocalDate == today && c.Time == time))
        {
            return Result.Success();
        }

        CheckOffs.Add(HabitCheckOff.Create(Id, today, time, utcNow));
        ModifiedOnUtc = DateTime.UtcNow;
        return Result.Success();
    }

    public Result UndoCheckOff(DateOnly today, TimeOnly time)
    {
        if (Kind != HabitKind.Good)
        {
            return Result.Failure(HabitErrors.WrongKind);
        }

        var existing = CheckOffs.FirstOrDefault(c => c.LocalDate == today && c.Time == time);
        if (existing is null)
        {
            return Result.Success();
        }

        CheckOffs.Remove(existing);
        ModifiedOnUtc = DateTime.UtcNow;
        return Result.Success();
    }

    public Result UndoTodaysCheckOffs(DateOnly today)
    {
        if (Kind != HabitKind.Good)
        {
            return Result.Failure(HabitErrors.WrongKind);
        }

        CheckOffs.RemoveAll(c => c.LocalDate == today);
        ModifiedOnUtc = DateTime.UtcNow;
        return Result.Success();
    }

    public Result RecordSlip(DateTime slippedAtUtc, DateOnly localDate, DateTime utcNow)
    {
        if (Kind != HabitKind.Bad)
        {
            return Result.Failure(HabitErrors.WrongKind);
        }

        if (slippedAtUtc < CreatedOnUtc || slippedAtUtc > utcNow)
        {
            return Result.Failure(HabitErrors.SlipOutOfRange);
        }

        Slips.Add(HabitSlip.Create(Id, slippedAtUtc, localDate));
        ModifiedOnUtc = DateTime.UtcNow;
        return Result.Success();
    }

    public Result UndoLatestSlip()
    {
        if (Kind != HabitKind.Bad)
        {
            return Result.Failure(HabitErrors.WrongKind);
        }

        var latest = LatestSlip();
        if (latest is null)
        {
            return Result.Failure(HabitErrors.NoSlipToUndo);
        }

        Slips.Remove(latest);
        ModifiedOnUtc = DateTime.UtcNow;
        return Result.Success();
    }

    public static Habit FromReadModel(HabitReadModel readModel)
    {
        var habit = new Habit(
            readModel.Id,
            readModel.UserId,
            readModel.Name,
            readModel.Kind,
            readModel.CreatedOnLocalDate,
            readModel.CreatedOnUtc
        )
        {
            ModifiedOnUtc = readModel.ModifiedOnUtc,
        };

        foreach (var schedule in readModel.Schedules)
        {
            var times = schedule
                .Times.Select(t => HabitScheduleTime.Create(schedule.Id, t.Time))
                .ToList();
            habit.Schedules.Add(
                HabitSchedule.Rehydrate(
                    schedule.Id,
                    schedule.HabitId,
                    schedule.EffectiveFrom,
                    schedule.Weekdays,
                    times
                )
            );
        }

        foreach (var checkOff in readModel.CheckOffs)
        {
            habit.CheckOffs.Add(
                HabitCheckOff.Create(
                    checkOff.HabitId,
                    checkOff.LocalDate,
                    checkOff.Time,
                    checkOff.CheckedOffAtUtc
                )
            );
        }

        foreach (var slip in readModel.Slips)
        {
            habit.Slips.Add(HabitSlip.Create(slip.HabitId, slip.SlippedAtUtc, slip.LocalDate));
        }

        return habit;
    }

    public HabitSchedule? ScheduleOn(DateOnly date) =>
        Schedules
            .Where(s => s.EffectiveFrom <= date)
            .OrderByDescending(s => s.EffectiveFrom)
            .FirstOrDefault();

    public HabitSlip? LatestSlip() =>
        Slips.OrderByDescending(s => s.SlippedAtUtc).ThenByDescending(s => s.Id.Value).FirstOrDefault();

    public DateTime TimerStartedAtUtc() => LatestSlip()?.SlippedAtUtc ?? CreatedOnUtc;

    public bool IsDayComplete(DateOnly date)
    {
        var schedule = ScheduleOn(date);
        if (schedule is null || !schedule.Weekdays.Includes(date))
        {
            return false;
        }

        var checkedTimes = CheckOffs.Where(c => c.LocalDate == date).Select(c => c.Time).ToHashSet();
        return schedule.GetClockTimes().All(checkedTimes.Contains);
    }

    private static Result<Habit> CreateCore(
        HabitId id,
        UserId userId,
        string name,
        HabitKind kind,
        DateOnly createdOnLocalDate,
        DateTime createdOnUtc
    )
    {
        var result = Result.FirstFailureOrSuccess(
            Ensure.NotEmptyId(id, DomainErrors.ArgumentError.Empty(nameof(Habit), nameof(id))),
            Ensure.NotEmptyId(
                userId,
                DomainErrors.ArgumentError.Empty(nameof(Habit), nameof(userId))
            ),
            Ensure.NotEmpty(name, DomainErrors.ArgumentError.Empty(nameof(Habit), nameof(name))),
            Ensure.IsInEnum(kind, DomainErrors.ArgumentError.Invalid(nameof(Habit), nameof(kind)))
        );

        if (result.IsFailure)
        {
            return Result.Failure<Habit>(result.Error);
        }

        return Result.Success(
            new Habit(id, userId, name.Trim(), kind, createdOnLocalDate, createdOnUtc)
        );
    }
}
