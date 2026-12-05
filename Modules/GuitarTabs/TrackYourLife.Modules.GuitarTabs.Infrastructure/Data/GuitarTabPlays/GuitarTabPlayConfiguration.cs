using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using TrackYourLife.Modules.GuitarTabs.Domain.Features.GuitarPracticeSessions;
using TrackYourLife.Modules.GuitarTabs.Domain.Features.GuitarTabPlays;
using TrackYourLife.Modules.GuitarTabs.Infrastructure.Data.Constants;

namespace TrackYourLife.Modules.GuitarTabs.Infrastructure.Data.GuitarTabPlays;

internal sealed class GuitarTabPlayConfiguration : IEntityTypeConfiguration<GuitarTabPlay>
{
    public void Configure(EntityTypeBuilder<GuitarTabPlay> builder)
    {
        builder.ToTable(TableNames.GuitarTabPlay);

        builder.HasKey(play => play.Id);

        builder
            .Property(play => play.Id)
            .HasConversion(id => id.Value, value => GuitarTabPlayId.Create(value));

        builder.Property(play => play.UserId).IsRequired();

        builder
            .Property(play => play.TabUrl)
            .IsRequired()
            .HasMaxLength(GuitarTabPlay.TabUrlMaxLength);

        builder
            .Property(play => play.SongName)
            .IsRequired()
            .HasMaxLength(GuitarTabPlay.SongNameMaxLength);

        builder
            .Property(play => play.ArtistName)
            .IsRequired()
            .HasMaxLength(GuitarTabPlay.ArtistNameMaxLength);

        builder
            .Property(play => play.PracticeSessionId)
            .HasConversion(
                id => id == null ? (Guid?)null : id.Value,
                value => value == null ? null : GuitarPracticeSessionId.Create(value.Value)
            );

        builder.Property(play => play.StartedOnUtc).IsRequired();

        builder.Property(play => play.EndedOnUtc);

        builder.Property(play => play.DurationSeconds);

        builder.Property(play => play.CreatedOnUtc).IsRequired();

        builder.Property(play => play.ModifiedOnUtc);

        builder.HasIndex(play => play.UserId);

        builder.HasIndex(play => new { play.UserId, play.EndedOnUtc });

        builder.HasIndex(play => play.TabUrl);
    }
}
