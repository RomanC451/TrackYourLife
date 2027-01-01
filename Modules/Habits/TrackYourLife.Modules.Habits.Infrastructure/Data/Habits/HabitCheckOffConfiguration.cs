using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using TrackYourLife.Modules.Habits.Domain.Features.Habits;
using TrackYourLife.Modules.Habits.Infrastructure.Data.Constants;

namespace TrackYourLife.Modules.Habits.Infrastructure.Data.Habits;

internal sealed class HabitCheckOffConfiguration : IEntityTypeConfiguration<HabitCheckOff>
{
    public void Configure(EntityTypeBuilder<HabitCheckOff> builder)
    {
        builder.ToTable(TableNames.HabitCheckOffs);
        builder.HasKey(x => x.Id);
        builder.Property(x => x.HabitId).IsRequired();
        builder.Property(x => x.LocalDate).IsRequired();
        builder.Property(x => x.Time).IsRequired();
        builder.Property(x => x.CheckedOffAtUtc).IsRequired();
        builder.HasIndex(x => new { x.HabitId, x.LocalDate, x.Time }).IsUnique();
    }
}
