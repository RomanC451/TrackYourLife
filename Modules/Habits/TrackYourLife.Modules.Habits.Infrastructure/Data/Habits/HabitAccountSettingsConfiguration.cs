using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using TrackYourLife.Modules.Habits.Domain.Features.Habits;
using TrackYourLife.Modules.Habits.Infrastructure.Data.Constants;

namespace TrackYourLife.Modules.Habits.Infrastructure.Data.Habits;

internal sealed class HabitAccountSettingsConfiguration
    : IEntityTypeConfiguration<HabitAccountSettings>
{
    public void Configure(EntityTypeBuilder<HabitAccountSettings> builder)
    {
        builder.ToTable(TableNames.HabitAccountSettings);
        builder.HasKey(x => x.Id);
        builder.Property(x => x.UserId).IsRequired();
        builder.Property(x => x.TimeZoneId).HasMaxLength(100).IsRequired();
        builder.HasIndex(x => x.UserId).IsUnique();
    }
}
