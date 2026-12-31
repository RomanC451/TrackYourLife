using TrackYourLife.Modules.GuitarTabs.Domain.Features.GuitarTabDevices;
using TrackYourLife.SharedLib.Domain.Ids;

namespace TrackYourLife.Modules.GuitarTabs.Domain.Features.GuitarTabPlaybackSettings;

public interface IGuitarTabPlaybackSettingsQuery
{
    Task<GuitarTabPlaybackSettingReadModel?> GetByUserDeviceAndUrlAsync(
        UserId userId,
        GuitarTabDeviceId deviceId,
        string tabUrl,
        CancellationToken cancellationToken = default
    );
}
