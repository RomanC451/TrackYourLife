using TrackYourLife.Modules.GuitarTabs.Domain.Features.GuitarTabPlays;

namespace TrackYourLife.Modules.GuitarTabs.Application.Features.GuitarTabPlays.Commands.StartGuitarTabPlay;

public sealed record StartGuitarTabPlayCommand(
    string TabUrl,
    string SongName,
    string ArtistName,
    Guid? PracticeSessionId
) : ICommand<GuitarTabPlayId>;
