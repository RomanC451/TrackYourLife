using TrackYourLife.Modules.GuitarTabs.Application.Features.GuitarTabPlaybackSettings.Models;
using TrackYourLife.Modules.GuitarTabs.Application.Features.GuitarTabSearch;
using TrackYourLife.Modules.GuitarTabs.Domain.Features.GuitarTabDevices;
using TrackYourLife.Modules.GuitarTabs.Domain.Features.GuitarTabPlaybackSettings;
using TrackYourLife.SharedLib.Application.Abstraction;
using TrackYourLife.SharedLib.Domain.Errors;

namespace TrackYourLife.Modules.GuitarTabs.Application.Features.GuitarTabPlaybackSettings.Queries.GetGuitarTabPlaybackSettings;

internal sealed class GetGuitarTabPlaybackSettingsQueryHandler(
    IUserIdentifierProvider userIdentifierProvider,
    IGuitarTabPlaybackSettingsQuery guitarTabPlaybackSettingsQuery
) : IQueryHandler<GetGuitarTabPlaybackSettingsQuery, GuitarTabPlaybackSettingsResponse>
{
    public async Task<Result<GuitarTabPlaybackSettingsResponse>> Handle(
        GetGuitarTabPlaybackSettingsQuery request,
        CancellationToken cancellationToken
    )
    {
        if (!UltimateGuitarTabUrl.TryCreate(request.Url, out var tabUrl))
        {
            return Result.Failure<GuitarTabPlaybackSettingsResponse>(
                DomainErrors.ArgumentError.Invalid(
                    nameof(GetGuitarTabPlaybackSettingsQuery),
                    nameof(request.Url)
                )
            );
        }

        var deviceId = GuitarTabDeviceId.Create(request.DeviceId);
        var setting = await guitarTabPlaybackSettingsQuery.GetByUserDeviceAndUrlAsync(
            userIdentifierProvider.UserId,
            deviceId,
            tabUrl.AbsoluteUri,
            cancellationToken
        );

        if (setting is null)
        {
            return Result.Success(
                new GuitarTabPlaybackSettingsResponse(
                    request.DeviceId,
                    tabUrl.AbsoluteUri,
                    GuitarTabPlaybackSetting.DefaultSpeed,
                    GuitarTabPlaybackSetting.DefaultSemitones,
                    GuitarTabPlaybackSetting.DefaultUseFlats,
                    GuitarTabPlaybackSetting.DefaultAutoscroll,
                    GuitarTabPlaybackSetting.DefaultSyncVideo
                )
            );
        }

        return Result.Success(
            new GuitarTabPlaybackSettingsResponse(
                setting.DeviceId.Value,
                setting.TabUrl,
                setting.Speed,
                setting.Semitones,
                setting.UseFlats,
                setting.Autoscroll,
                setting.SyncVideo
            )
        );
    }
}
