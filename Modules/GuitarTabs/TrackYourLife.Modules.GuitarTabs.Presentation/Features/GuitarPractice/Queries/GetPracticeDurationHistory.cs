using System.ComponentModel;
using TrackYourLife.Modules.GuitarTabs.Application.Features.GuitarPracticeSessions.Models;
using TrackYourLife.Modules.GuitarTabs.Application.Features.GuitarPracticeSessions.Queries.GetPracticeDurationHistory;
using TrackYourLife.Modules.GuitarTabs.Domain.Features.GuitarPracticeSessions;

namespace TrackYourLife.Modules.GuitarTabs.Presentation.Features.GuitarPractice.Queries;

internal sealed record GetPracticeDurationHistoryRequest
{
    [QueryParam]
    [DefaultValue(GuitarPracticeOverviewType.Daily)]
    public GuitarPracticeOverviewType OverviewType { get; init; } =
        GuitarPracticeOverviewType.Daily;

    [QueryParam]
    public DateOnly StartDate { get; init; }

    [QueryParam]
    public DateOnly EndDate { get; init; }
}

internal sealed class GetPracticeDurationHistory(ISender sender)
    : Endpoint<GetPracticeDurationHistoryRequest, IResult>
{
    public override void Configure()
    {
        Get("/duration-history");
        Group<GuitarPracticeGroup>();
        Description(builder =>
            builder
                .Produces<IReadOnlyList<GuitarPracticeDurationHistoryItemResponse>>(
                    StatusCodes.Status200OK
                )
                .ProducesProblemFE<ProblemDetails>(StatusCodes.Status400BadRequest)
        );
    }

    public override async Task<IResult> ExecuteAsync(
        GetPracticeDurationHistoryRequest req,
        CancellationToken ct
    )
    {
        return await Result
            .Create(
                new GetPracticeDurationHistoryQuery(
                    req.OverviewType,
                    req.StartDate,
                    req.EndDate
                )
            )
            .BindAsync(query => sender.Send(query, ct))
            .ToActionResultAsync(history => history);
    }
}
