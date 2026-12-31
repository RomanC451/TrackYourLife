using TrackYourLife.Modules.GuitarTabs.Domain.Features.GuitarTabDevices;
using TrackYourLife.SharedLib.Domain.Ids;
using TrackYourLife.SharedLib.Domain.Primitives;

namespace TrackYourLife.Modules.GuitarTabs.Domain.Features.GuitarTabPlaybackSettings;

public sealed record GuitarTabPlaybackSettingReadModel(
    GuitarTabPlaybackSettingId Id,
    UserId UserId,
    GuitarTabDeviceId DeviceId,
    string TabUrl,
    decimal Speed,
    int Semitones,
    bool UseFlats,
    bool Autoscroll,
    bool SyncVideo,
    DateTime CreatedOnUtc,
    DateTime? ModifiedOnUtc
) : IReadModel<GuitarTabPlaybackSettingId>;
