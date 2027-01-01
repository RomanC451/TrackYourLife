using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using TrackYourLife.Modules.Habits.Domain.Features.Habits;
using TrackYourLife.Modules.Habits.Infrastructure.Data.Constants;

namespace TrackYourLife.Modules.Habits.Infrastructure.Data.Habits;

internal sealed class HabitCheckOffReadModelConfiguration
    : IEntityTypeConfiguration<HabitCheckOffReadModel>
{
    public void Configure(EntityTypeBuilder<HabitCheckOffReadModel> builder)
    {
        builder.ToTable(TableNames.HabitCheckOffs);
        builder.HasKey(x => x.Id);
        builder.Property(x => x.HabitId).IsRequired();
        builder.Property(x => x.LocalDate).IsRequired();
        builder.Property(x => x.Time).IsRequired();
        builder.Property(x => x.CheckedOffAtUtc).IsRequired();
    }
}
