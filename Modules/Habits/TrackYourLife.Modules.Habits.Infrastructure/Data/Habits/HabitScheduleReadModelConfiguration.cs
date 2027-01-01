using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using TrackYourLife.Modules.Habits.Domain.Features.Habits;
using TrackYourLife.Modules.Habits.Infrastructure.Data.Constants;

namespace TrackYourLife.Modules.Habits.Infrastructure.Data.Habits;

internal sealed class HabitScheduleReadModelConfiguration
    : IEntityTypeConfiguration<HabitScheduleReadModel>
{
    public void Configure(EntityTypeBuilder<HabitScheduleReadModel> builder)
    {
        builder.ToTable(TableNames.HabitSchedules);
        builder.HasKey(x => x.Id);
        builder.Property(x => x.HabitId).IsRequired();
        builder.Property(x => x.EffectiveFrom).IsRequired();
        builder.Property(x => x.Weekdays).IsRequired();
        builder.HasMany(x => x.Times).WithOne().HasForeignKey(x => x.HabitScheduleId);
    }
}
