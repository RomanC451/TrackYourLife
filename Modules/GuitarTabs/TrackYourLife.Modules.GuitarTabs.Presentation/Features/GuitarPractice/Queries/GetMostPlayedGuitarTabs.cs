using System.ComponentModel;
using TrackYourLife.Modules.GuitarTabs.Application.Features.GuitarTabPlays.Models;
using TrackYourLife.Modules.GuitarTabs.Application.Features.GuitarTabPlays.Queries.GetMostPlayedGuitarTabs;

namespace TrackYourLife.Modules.GuitarTabs.Presentation.Features.GuitarPractice.Queries;

internal sealed record GetMostPlayedGuitarTabsRequest
{
    [QueryParam]
    public DateOnly StartDate { get; init; }

    [QueryParam]
    public DateOnly EndDate { get; init; }

    [QueryParam]
    [DefaultValue(10)]
    public int Limit { get; init; } = 10;
}

internal sealed class GetMostPlayedGuitarTabs(ISender sender)
    : Endpoint<GetMostPlayedGuitarTabsRequest, IResult>
{
    public override void Configure()
    {
        Get("/most-played");
        Group<GuitarPracticeGroup>();
        Description(builder =>
            builder
                .Produces<IReadOnlyList<GuitarTabMostPlayedResponse>>(StatusCodes.Status200OK)
                .ProducesProblemFE<ProblemDetails>(StatusCodes.Status400BadRequest)
        );
    }

    public override async Task<IResult> ExecuteAsync(
        GetMostPlayedGuitarTabsRequest req,
        CancellationToken ct
    )
    {
        return await Result
            .Create(new GetMostPlayedGuitarTabsQuery(req.StartDate, req.EndDate, req.Limit))
            .BindAsync(query => sender.Send(query, ct))
            .ToActionResultAsync(items => items);
    }
}
