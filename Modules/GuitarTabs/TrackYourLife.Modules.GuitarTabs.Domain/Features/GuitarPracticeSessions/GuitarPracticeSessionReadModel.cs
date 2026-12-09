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
    int AccumulatedSeconds,
    DateTime? RunningSinceUtc,
    DateTime LastActivityOnUtc,
    DateTime? PausedOnUtc,
    DateTime CreatedOnUtc,
    DateTime? ModifiedOnUtc
) : IReadModel<GuitarPracticeSessionId>
{
    public bool IsActive => !FinishedOnUtc.HasValue;

    public bool IsRunning => IsActive && RunningSinceUtc.HasValue;

    public int ResolvedDurationSeconds(DateTime nowUtc)
    {
        if (!IsActive)
        {
            return DurationSeconds ?? AccumulatedSeconds;
        }

        if (!RunningSinceUtc.HasValue)
        {
            return AccumulatedSeconds;
        }

        var runningSeconds = (int)
            Math.Max(0, Math.Floor((nowUtc - RunningSinceUtc.Value).TotalSeconds));
        return AccumulatedSeconds + runningSeconds;
    }
}
