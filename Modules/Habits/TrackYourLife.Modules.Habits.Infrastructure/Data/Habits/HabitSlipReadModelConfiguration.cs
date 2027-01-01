using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using TrackYourLife.Modules.Habits.Domain.Features.Habits;
using TrackYourLife.Modules.Habits.Infrastructure.Data.Constants;

namespace TrackYourLife.Modules.Habits.Infrastructure.Data.Habits;

internal sealed class HabitSlipReadModelConfiguration : IEntityTypeConfiguration<HabitSlipReadModel>
{
    public void Configure(EntityTypeBuilder<HabitSlipReadModel> builder)
    {
        builder.ToTable(TableNames.HabitSlips);
        builder.HasKey(x => x.Id);
        builder.Property(x => x.HabitId).IsRequired();
        builder.Property(x => x.SlippedAtUtc).IsRequired();
        builder.Property(x => x.LocalDate).IsRequired();
    }
}
