using TrackYourLife.Modules.GuitarTabs.Domain.Features.GuitarPracticeSessions;

namespace TrackYourLife.Modules.GuitarTabs.Application.Features.GuitarPracticeSessions.Models;

internal static class GuitarPracticeSessionMappings
{
    public static GuitarPracticeSessionResponse ToResponse(this GuitarPracticeSessionReadModel session) =>
        new(
            session.Id.Value,
            session.SourceKind,
            session.PlaylistId?.Value,
            session.SourceLabel,
            session.CurrentTabUrl,
            session.CurrentSongName,
            session.CurrentArtistName,
            session.StartedOnUtc,
            session.FinishedOnUtc,
            session.SessionDate,
            session.DurationSeconds,
            session.IsActive
        );
}
