using TrackYourLife.Modules.GuitarTabs.Domain.Features.GuitarPlaylists;
using TrackYourLife.SharedLib.Domain.Ids;
using TrackYourLife.SharedLib.Domain.Primitives;

namespace TrackYourLife.Modules.GuitarTabs.Domain.Features.GuitarPracticeSessions;

public sealed record GuitarPracticeSessionReadModel(
    GuitarPracticeSessionId Id,
    UserId UserId,
    GuitarPracticeSourceKind SourceKind,
    GuitarPlaylistId? PlaylistId,
    string SourceLabel,
    string CurrentTabUrl,
    string CurrentSongName,
    string CurrentArtistName,
    DateTime StartedOnUtc,
    DateTime? FinishedOnUtc,
    DateOnly? SessionDate,
    int? DurationSeconds,
    DateTime CreatedOnUtc,
    DateTime? ModifiedOnUtc
) : IReadModel<GuitarPracticeSessionId>
{
    public bool IsActive => !FinishedOnUtc.HasValue;
}
