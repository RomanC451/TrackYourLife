using TrackYourLife.Modules.GuitarTabs.Domain.Features.GuitarPracticeSessions;

namespace TrackYourLife.Modules.GuitarTabs.Application.Features.GuitarPracticeSessions.Commands.StartPracticeSession;

public sealed record StartPracticeSessionCommand(
    GuitarPracticeSourceKind SourceKind,
    Guid? PlaylistId,
    string SourceLabel,
    string CurrentTabUrl,
    string SongName,
    string ArtistName
) : ICommand<GuitarPracticeSessionId>;
