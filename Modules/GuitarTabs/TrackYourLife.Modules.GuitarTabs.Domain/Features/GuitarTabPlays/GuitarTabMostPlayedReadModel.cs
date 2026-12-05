namespace TrackYourLife.Modules.GuitarTabs.Domain.Features.GuitarTabPlays;

public sealed record GuitarTabMostPlayedReadModel(
    string TabUrl,
    string SongName,
    string ArtistName,
    int PlayCount,
    long TotalDurationSeconds
);
