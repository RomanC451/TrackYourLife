using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using TrackYourLife.Modules.Habits.Domain.Features.Habits;
using TrackYourLife.Modules.Habits.Infrastructure.Data.Constants;

namespace TrackYourLife.Modules.Habits.Infrastructure.Data.Habits;

internal sealed class HabitReadModelConfiguration : IEntityTypeConfiguration<HabitReadModel>
{
    public void Configure(EntityTypeBuilder<HabitReadModel> builder)
    {
        builder.ToTable(TableNames.Habits);
        builder.HasKey(x => x.Id);
        builder.Property(x => x.UserId).IsRequired();
        builder.Property(x => x.Name).HasMaxLength(200).IsRequired();
        builder.Property(x => x.Kind).IsRequired();
        builder.Property(x => x.CreatedOnLocalDate).IsRequired();
        builder.Property(x => x.CreatedOnUtc).IsRequired();
        builder
            .HasMany(x => x.Schedules)
            .WithOne()
            .HasForeignKey(x => x.HabitId);
        builder.HasMany(x => x.CheckOffs).WithOne().HasForeignKey(x => x.HabitId);
        builder.HasMany(x => x.Slips).WithOne().HasForeignKey(x => x.HabitId);
    }
}
