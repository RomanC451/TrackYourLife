namespace TrackYourLife.Modules.GuitarTabs.Application.Features.GuitarTabPlaybackSettings.Models;

public sealed record GuitarTabPlaybackSettingsResponse(
    Guid DeviceId,
    string TabUrl,
    decimal Speed,
    int Semitones,
    bool UseFlats,
    bool Autoscroll,
    bool SyncVideo
);
