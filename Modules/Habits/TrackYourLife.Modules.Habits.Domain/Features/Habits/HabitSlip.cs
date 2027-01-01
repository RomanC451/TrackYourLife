using TrackYourLife.SharedLib.Domain.Primitives;

namespace TrackYourLife.Modules.Habits.Domain.Features.Habits;

public sealed class HabitSlip : Entity<HabitSlipId>
{
    public HabitId HabitId { get; private set; } = HabitId.Empty;
    public DateTime SlippedAtUtc { get; private set; }
    public DateOnly LocalDate { get; private set; }

    private HabitSlip() { }

    private HabitSlip(HabitSlipId id, HabitId habitId, DateTime slippedAtUtc, DateOnly localDate)
        : base(id)
    {
        HabitId = habitId;
        SlippedAtUtc = slippedAtUtc;
        LocalDate = localDate;
    }

    public static HabitSlip Create(HabitId habitId, DateTime slippedAtUtc, DateOnly localDate) =>
        new(HabitSlipId.NewId(), habitId, slippedAtUtc, localDate);
}
