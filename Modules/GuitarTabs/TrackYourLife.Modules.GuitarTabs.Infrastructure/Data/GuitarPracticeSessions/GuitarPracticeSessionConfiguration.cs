using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using TrackYourLife.Modules.GuitarTabs.Domain.Features.GuitarPlaylists;
using TrackYourLife.Modules.GuitarTabs.Domain.Features.GuitarPracticeSessions;
using TrackYourLife.Modules.GuitarTabs.Infrastructure.Data.Constants;

namespace TrackYourLife.Modules.GuitarTabs.Infrastructure.Data.GuitarPracticeSessions;

internal sealed class GuitarPracticeSessionConfiguration
    : IEntityTypeConfiguration<GuitarPracticeSession>
{
    public void Configure(EntityTypeBuilder<GuitarPracticeSession> builder)
    {
        builder.ToTable(TableNames.GuitarPracticeSession);

        builder.HasKey(session => session.Id);

        builder
            .Property(session => session.Id)
            .HasConversion(id => id.Value, value => GuitarPracticeSessionId.Create(value));

        builder.Property(session => session.UserId).IsRequired();

        builder.Property(session => session.SourceKind).IsRequired();

        builder
            .Property(session => session.PlaylistId)
            .HasConversion(
                id => id == null ? (Guid?)null : id.Value,
                value => value == null ? null : GuitarPlaylistId.Create(value.Value)
            );

        builder
            .Property(session => session.SourceLabel)
            .IsRequired()
            .HasMaxLength(GuitarPracticeSession.SourceLabelMaxLength);

        builder
            .Property(session => session.CurrentTabUrl)
            .IsRequired()
            .HasMaxLength(GuitarPracticeSession.TabUrlMaxLength);

        builder
            .Property(session => session.CurrentSongName)
            .IsRequired()
            .HasMaxLength(GuitarPracticeSession.SongNameMaxLength);

        builder
            .Property(session => session.CurrentArtistName)
            .IsRequired()
            .HasMaxLength(GuitarPracticeSession.ArtistNameMaxLength);

        builder.Property(session => session.StartedOnUtc).IsRequired();

        builder.Property(session => session.FinishedOnUtc);

        builder.Property(session => session.SessionDate);

        builder.Property(session => session.DurationSeconds);

        builder.Property(session => session.AccumulatedSeconds).IsRequired();

        builder.Property(session => session.RunningSinceUtc);

        builder.Property(session => session.LastActivityOnUtc).IsRequired();

        builder.Property(session => session.PausedOnUtc);

        builder.Property(session => session.CreatedOnUtc).IsRequired();

        builder.Property(session => session.ModifiedOnUtc);

        builder.Ignore(session => session.IsActive);

        builder.Ignore(session => session.IsRunning);

        builder.HasIndex(session => session.UserId);

        builder.HasIndex(session => new { session.UserId, session.FinishedOnUtc });
    }
}
