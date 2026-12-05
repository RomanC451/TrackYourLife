using TrackYourLife.Modules.GuitarTabs.Domain.Features.GuitarPracticeSessions;

namespace TrackYourLife.Modules.GuitarTabs.Application.Features.GuitarPracticeSessions.Commands.UpdatePracticeSessionCurrentTab;

public sealed record UpdatePracticeSessionCurrentTabCommand(
    GuitarPracticeSessionId Id,
    string TabUrl,
    string SongName,
    string ArtistName
) : ICommand;
