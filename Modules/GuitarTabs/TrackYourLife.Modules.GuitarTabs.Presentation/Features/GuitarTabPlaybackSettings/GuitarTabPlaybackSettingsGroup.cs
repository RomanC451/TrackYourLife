namespace TrackYourLife.Modules.GuitarTabs.Presentation.Features.GuitarTabPlaybackSettings;

internal sealed class GuitarTabPlaybackSettingsGroup : Group
{
    public GuitarTabPlaybackSettingsGroup()
    {
        Configure(
            ApiRoutes.GuitarTabPlaybackSettings,
            endpoint =>
            {
                endpoint.Description(builder =>
                    builder.ProducesProblem(StatusCodes.Status401Unauthorized)
                );
            }
        );
    }
}
