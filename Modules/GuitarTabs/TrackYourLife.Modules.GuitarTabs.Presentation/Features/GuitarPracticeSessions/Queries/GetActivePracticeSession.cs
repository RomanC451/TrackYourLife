using TrackYourLife.Modules.GuitarTabs.Application.Features.GuitarPracticeSessions.Models;
using TrackYourLife.Modules.GuitarTabs.Application.Features.GuitarPracticeSessions.Queries.GetActivePracticeSession;

namespace TrackYourLife.Modules.GuitarTabs.Presentation.Features.GuitarPracticeSessions.Queries;

internal sealed class GetActivePracticeSession(ISender sender) : EndpointWithoutRequest<IResult>
{
    public override void Configure()
    {
        Get("/active");
        Group<GuitarPracticeSessionsGroup>();
        Description(builder =>
            builder.Produces<GuitarPracticeSessionResponse>(StatusCodes.Status200OK)
        );
    }

    public override async Task<IResult> ExecuteAsync(CancellationToken ct)
    {
        return await Result
            .Create(new GetActivePracticeSessionQuery())
            .BindAsync(query => sender.Send(query, ct))
            .ToActionResultAsync(session => session);
    }
}
