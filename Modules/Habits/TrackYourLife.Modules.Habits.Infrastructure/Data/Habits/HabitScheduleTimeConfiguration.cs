using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using TrackYourLife.Modules.Habits.Domain.Features.Habits;
using TrackYourLife.Modules.Habits.Infrastructure.Data.Constants;

namespace TrackYourLife.Modules.Habits.Infrastructure.Data.Habits;

internal sealed class HabitScheduleTimeConfiguration : IEntityTypeConfiguration<HabitScheduleTime>
{
    public void Configure(EntityTypeBuilder<HabitScheduleTime> builder)
    {
        builder.ToTable(TableNames.HabitScheduleTimes);
        builder.HasKey(x => x.Id);
        builder.Property(x => x.HabitScheduleId).IsRequired();
        builder.Property(x => x.Time).IsRequired();
        builder.HasIndex(x => new { x.HabitScheduleId, x.Time }).IsUnique();
    }
}
