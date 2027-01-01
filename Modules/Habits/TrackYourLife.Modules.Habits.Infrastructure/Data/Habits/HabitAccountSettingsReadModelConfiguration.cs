using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using TrackYourLife.Modules.Habits.Domain.Features.Habits;
using TrackYourLife.Modules.Habits.Infrastructure.Data.Constants;

namespace TrackYourLife.Modules.Habits.Infrastructure.Data.Habits;

internal sealed class HabitAccountSettingsReadModelConfiguration
    : IEntityTypeConfiguration<HabitAccountSettingsReadModel>
{
    public void Configure(EntityTypeBuilder<HabitAccountSettingsReadModel> builder)
    {
        builder.ToTable(TableNames.HabitAccountSettings);
        builder.HasKey(x => x.Id);
        builder.Property(x => x.UserId).IsRequired();
        builder.Property(x => x.TimeZoneId).HasMaxLength(100).IsRequired();
    }
}
