using Microsoft.EntityFrameworkCore;
using TrackYourLife.Modules.GuitarTabs.Domain.Features.GuitarTabDevices;
using TrackYourLife.Modules.GuitarTabs.Domain.Features.GuitarTabPlaybackSettings;
using TrackYourLife.SharedLib.Domain.Ids;

namespace TrackYourLife.Modules.GuitarTabs.Infrastructure.Data.GuitarTabPlaybackSettings;

internal sealed class GuitarTabPlaybackSettingsQuery(GuitarTabsReadDbContext dbContext)
    : IGuitarTabPlaybackSettingsQuery
{
    public async Task<GuitarTabPlaybackSettingReadModel?> GetByUserDeviceAndUrlAsync(
        UserId userId,
        GuitarTabDeviceId deviceId,
        string tabUrl,
        CancellationToken cancellationToken = default
    )
    {
        return await dbContext.GuitarTabPlaybackSettings.FirstOrDefaultAsync(
            setting =>
                setting.UserId == userId
                && setting.DeviceId == deviceId
                && setting.TabUrl == tabUrl,
            cancellationToken
        );
    }
}
