using TrackYourLife.Modules.Habits.Application.Features.Habits.Queries.GetHabitsOverview;
using TrackYourLife.Modules.Habits.Contracts.Dtos;

namespace TrackYourLife.Modules.Habits.Presentation.Features.Habits.Queries;

internal sealed class GetHabitsOverview(ISender sender) : EndpointWithoutRequest<IResult>
{
    public override void Configure()
    {
        Get("");
        Group<HabitsGroup>();
        Description(x =>
            x.Produces<HabitsOverviewDto>(StatusCodes.Status200OK)
                .ProducesProblemFE<ProblemDetails>(StatusCodes.Status400BadRequest)
        );
    }

    public override async Task<IResult> ExecuteAsync(CancellationToken ct)
    {
        return await Result
            .Create(new GetHabitsOverviewQuery())
            .BindAsync(query => sender.Send(query, ct))
            .ToActionResultAsync(overview => overview);
    }
}
