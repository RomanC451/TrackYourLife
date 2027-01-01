namespace TrackYourLife.Modules.Habits.Presentation.Features.Habits;

internal sealed class HabitsGroup : Group
{
    public HabitsGroup()
    {
        Configure(
            ApiRoutes.Habits,
            ep =>
            {
                ep.Description(x => x.ProducesProblem(StatusCodes.Status401Unauthorized));
            }
        );
    }
}
