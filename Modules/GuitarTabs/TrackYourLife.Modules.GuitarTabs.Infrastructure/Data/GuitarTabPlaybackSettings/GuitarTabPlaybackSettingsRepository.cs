using Microsoft.EntityFrameworkCore;
using TrackYourLife.Modules.GuitarTabs.Domain.Features.GuitarTabDevices;
using TrackYourLife.Modules.GuitarTabs.Domain.Features.GuitarTabPlaybackSettings;
using TrackYourLife.SharedLib.Domain.Ids;
using TrackYourLife.SharedLib.Infrastructure.Data;

namespace TrackYourLife.Modules.GuitarTabs.Infrastructure.Data.GuitarTabPlaybackSettings;

internal sealed class GuitarTabPlaybackSettingsRepository(GuitarTabsWriteDbContext dbContext)
    : GenericRepository<GuitarTabPlaybackSetting, GuitarTabPlaybackSettingId>(
        dbContext.GuitarTabPlaybackSettings
    ),
        IGuitarTabPlaybackSettingsRepository
{
    public async Task<GuitarTabPlaybackSetting?> GetByUserDeviceAndUrlAsync(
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
