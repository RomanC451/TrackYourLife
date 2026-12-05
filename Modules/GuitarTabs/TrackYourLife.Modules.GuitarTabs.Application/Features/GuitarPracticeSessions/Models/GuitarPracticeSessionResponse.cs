using TrackYourLife.Modules.GuitarTabs.Domain.Features.GuitarPracticeSessions;

namespace TrackYourLife.Modules.GuitarTabs.Application.Features.GuitarPracticeSessions.Models;

public sealed record GuitarPracticeSessionResponse(
    Guid Id,
    GuitarPracticeSourceKind SourceKind,
    Guid? PlaylistId,
    string SourceLabel,
    string CurrentTabUrl,
    string CurrentSongName,
    string CurrentArtistName,
    DateTime StartedOnUtc,
    DateTime? FinishedOnUtc,
    DateOnly? SessionDate,
    int? DurationSeconds,
    bool IsActive
);
