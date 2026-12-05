using TrackYourLife.Modules.GuitarTabs.Application.Features.GuitarPracticeSessions.Models;
using TrackYourLife.Modules.GuitarTabs.Application.Features.GuitarPracticeSessions.Queries.GetPracticeSessionHistory;

namespace TrackYourLife.Modules.GuitarTabs.Presentation.Features.GuitarPracticeSessions.Queries;

internal sealed class GetPracticeSessionHistory(ISender sender) : EndpointWithoutRequest<IResult>
{
    public override void Configure()
    {
        Get("");
        Group<GuitarPracticeSessionsGroup>();
        Description(builder =>
            builder.Produces<IReadOnlyList<GuitarPracticeSessionResponse>>(StatusCodes.Status200OK)
        );
    }

    public override async Task<IResult> ExecuteAsync(CancellationToken ct)
    {
        return await Result
            .Create(new GetPracticeSessionHistoryQuery())
            .BindAsync(query => sender.Send(query, ct))
            .ToActionResultAsync(sessions => sessions);
    }
}
