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
            builder
                .Produces<GuitarPracticeSessionResponse>(StatusCodes.Status200OK)
                .Produces(StatusCodes.Status204NoContent)
        );
    }

    public override async Task<IResult> ExecuteAsync(CancellationToken ct)
    {
        var result = await Result
            .Create(new GetActivePracticeSessionQuery())
            .BindAsync(query => sender.Send(query, ct));

        if (result.IsFailure)
        {
            return Result.Failure(result.Error).ToActionResult();
        }

        // TypedResults.Ok(null) serializes as an empty 200 body, which axios treats as "".
        // Use 204 so "no active session" is unambiguous for the client.
        return result.Value is null ? TypedResults.NoContent() : TypedResults.Ok(result.Value);
    }
}
