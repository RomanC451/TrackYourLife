using TrackYourLife.Modules.GuitarTabs.Application.Features.GuitarTabPlaybackSettings.Models;

namespace TrackYourLife.Modules.GuitarTabs.Application.Features.GuitarTabPlaybackSettings.Queries.GetGuitarTabPlaybackSettings;

public sealed record GetGuitarTabPlaybackSettingsQuery(Guid DeviceId, string Url)
    : IQuery<GuitarTabPlaybackSettingsResponse>;
