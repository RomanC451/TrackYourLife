using TrackYourLife.Modules.GuitarTabs.Domain.Features.GuitarTabDevices;
using TrackYourLife.SharedLib.Domain.Ids;

namespace TrackYourLife.Modules.GuitarTabs.Domain.Features.GuitarTabPlaybackSettings;

public interface IGuitarTabPlaybackSettingsRepository
{
    Task<GuitarTabPlaybackSetting?> GetByUserDeviceAndUrlAsync(
        UserId userId,
        GuitarTabDeviceId deviceId,
        string tabUrl,
        CancellationToken cancellationToken = default
    );

    Task AddAsync(
        GuitarTabPlaybackSetting setting,
        CancellationToken cancellationToken = default
    );

    void Update(GuitarTabPlaybackSetting setting);
}
