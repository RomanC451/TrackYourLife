namespace TrackYourLife.Modules.GuitarTabs.Application.Features.GuitarTabPlaybackSettings.Commands.SaveGuitarTabPlaybackSettings;

public sealed record SaveGuitarTabPlaybackSettingsCommand(
    Guid DeviceId,
    string TabUrl,
    decimal Speed,
    int Semitones,
    bool UseFlats,
    bool Autoscroll,
    bool SyncVideo
) : ICommand;
