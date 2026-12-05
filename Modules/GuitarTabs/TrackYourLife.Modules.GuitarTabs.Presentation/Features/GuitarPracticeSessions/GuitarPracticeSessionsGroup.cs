namespace TrackYourLife.Modules.GuitarTabs.Presentation.Features.GuitarPracticeSessions;

internal sealed class GuitarPracticeSessionsGroup : Group
{
    public GuitarPracticeSessionsGroup()
    {
        Configure(
            ApiRoutes.GuitarPracticeSessions,
            endpoint =>
            {
                endpoint.Description(builder =>
                    builder.ProducesProblem(StatusCodes.Status401Unauthorized)
                );
            }
        );
    }
}
