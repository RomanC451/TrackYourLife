namespace TrackYourLife.Modules.GuitarTabs.Presentation.Features.GuitarTabPlays;

internal sealed class GuitarTabPlaysGroup : Group
{
    public GuitarTabPlaysGroup()
    {
        Configure(
            ApiRoutes.GuitarTabPlays,
            endpoint =>
            {
                endpoint.Description(builder =>
                    builder.ProducesProblem(StatusCodes.Status401Unauthorized)
                );
            }
        );
    }
}
