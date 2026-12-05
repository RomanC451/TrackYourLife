using TrackYourLife.Modules.GuitarTabs.Application.Features.GuitarPracticeSessions.Models;
using TrackYourLife.Modules.GuitarTabs.Application.Features.GuitarPracticeSessions.Queries.GetPracticeOverview;

namespace TrackYourLife.Modules.GuitarTabs.Presentation.Features.GuitarPractice.Queries;

internal sealed record GetPracticeOverviewRequest
{
    [QueryParam]
    public DateOnly StartDate { get; init; }

    [QueryParam]
    public DateOnly EndDate { get; init; }
}

internal sealed class GetPracticeOverview(ISender sender)
    : Endpoint<GetPracticeOverviewRequest, IResult>
{
    public override void Configure()
    {
        Get("/overview");
        Group<GuitarPracticeGroup>();
        Description(builder =>
            builder
                .Produces<GuitarPracticeOverviewResponse>(StatusCodes.Status200OK)
                .ProducesProblemFE<ProblemDetails>(StatusCodes.Status400BadRequest)
        );
    }

    public override async Task<IResult> ExecuteAsync(
        GetPracticeOverviewRequest req,
        CancellationToken ct
    )
    {
        return await Result
            .Create(new GetPracticeOverviewQuery(req.StartDate, req.EndDate))
            .BindAsync(query => sender.Send(query, ct))
            .ToActionResultAsync(overview => overview);
    }
}
