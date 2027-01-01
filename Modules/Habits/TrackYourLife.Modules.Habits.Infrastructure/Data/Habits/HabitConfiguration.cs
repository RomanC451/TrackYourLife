using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using TrackYourLife.Modules.Habits.Domain.Features.Habits;
using TrackYourLife.Modules.Habits.Infrastructure.Data.Constants;

namespace TrackYourLife.Modules.Habits.Infrastructure.Data.Habits;

internal sealed class HabitConfiguration : IEntityTypeConfiguration<Habit>
{
    public void Configure(EntityTypeBuilder<Habit> builder)
    {
        builder.ToTable(TableNames.Habits);
        builder.HasKey(x => x.Id);
        builder.Property(x => x.UserId).IsRequired();
        builder.Property(x => x.Name).HasMaxLength(200).IsRequired();
        builder.Property(x => x.Kind).IsRequired();
        builder.Property(x => x.CreatedOnLocalDate).IsRequired();
        builder.Property(x => x.CreatedOnUtc).IsRequired();
        builder.Property(x => x.ModifiedOnUtc).IsRequired(false);
        builder.HasIndex(x => x.UserId);

        builder
            .HasMany(x => x.Schedules)
            .WithOne()
            .HasForeignKey(x => x.HabitId)
            .OnDelete(DeleteBehavior.Cascade);
        builder
            .HasMany(x => x.CheckOffs)
            .WithOne()
            .HasForeignKey(x => x.HabitId)
            .OnDelete(DeleteBehavior.Cascade);
        builder
            .HasMany(x => x.Slips)
            .WithOne()
            .HasForeignKey(x => x.HabitId)
            .OnDelete(DeleteBehavior.Cascade);

        builder.Navigation(x => x.Schedules).AutoInclude();
        builder.Navigation(x => x.CheckOffs).AutoInclude();
        builder.Navigation(x => x.Slips).AutoInclude();
    }
}
