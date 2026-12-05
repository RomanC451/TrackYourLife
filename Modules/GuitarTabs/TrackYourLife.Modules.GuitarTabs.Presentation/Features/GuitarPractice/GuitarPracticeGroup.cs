namespace TrackYourLife.Modules.GuitarTabs.Presentation.Features.GuitarPractice;

internal sealed class GuitarPracticeGroup : Group
{
    public GuitarPracticeGroup()
    {
        Configure(
            ApiRoutes.GuitarPractice,
            endpoint =>
            {
                endpoint.Description(builder =>
                    builder.ProducesProblem(StatusCodes.Status401Unauthorized)
                );
            }
        );
    }
}
