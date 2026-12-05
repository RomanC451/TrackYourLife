using TrackYourLife.Modules.GuitarTabs.Application.Features.GuitarPracticeSessions.Commands.FinishPracticeSession;
using TrackYourLife.Modules.GuitarTabs.Domain.Features.GuitarPracticeSessions;

namespace TrackYourLife.Modules.GuitarTabs.Presentation.Features.GuitarPracticeSessions.Commands;

internal sealed record FinishPracticeSessionRequest(int? DurationSeconds, DateOnly? SessionDate);

internal sealed class FinishPracticeSession(ISender sender)
    : Endpoint<FinishPracticeSessionRequest, IResult>
{
    public override void Configure()
    {
        Post("{id:guid}/finish");
        Group<GuitarPracticeSessionsGroup>();
        Description(builder =>
            builder
                .Produces(StatusCodes.Status204NoContent)
                .ProducesProblemFE<ProblemDetails>(StatusCodes.Status400BadRequest)
                .ProducesProblemFE<ProblemDetails>(StatusCodes.Status404NotFound)
        );
    }

    public override async Task<IResult> ExecuteAsync(
        FinishPracticeSessionRequest req,
        CancellationToken ct
    )
    {
        var id = GuitarPracticeSessionId.Create(Route<Guid>("id"));

        return await Result
            .Create(new FinishPracticeSessionCommand(id, req.DurationSeconds, req.SessionDate))
            .BindAsync(command => sender.Send(command, ct))
            .ToActionResultAsync();
    }
}
