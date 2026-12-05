namespace TrackYourLife.Modules.GuitarTabs.Application.Features.GuitarTabPlays.Models;

public sealed record GuitarTabMostPlayedResponse(
    string TabUrl,
    string SongName,
    string ArtistName,
    int PlayCount,
    long TotalDurationSeconds
);
