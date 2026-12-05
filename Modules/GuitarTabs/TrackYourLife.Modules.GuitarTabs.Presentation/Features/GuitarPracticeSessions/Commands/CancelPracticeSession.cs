using TrackYourLife.Modules.GuitarTabs.Application.Features.GuitarPracticeSessions.Commands.CancelPracticeSession;
using TrackYourLife.Modules.GuitarTabs.Domain.Features.GuitarPracticeSessions;

namespace TrackYourLife.Modules.GuitarTabs.Presentation.Features.GuitarPracticeSessions.Commands;

internal sealed class CancelPracticeSession(ISender sender) : EndpointWithoutRequest<IResult>
{
    public override void Configure()
    {
        Delete("{id:guid}");
        Group<GuitarPracticeSessionsGroup>();
        Description(builder =>
            builder
                .Produces(StatusCodes.Status204NoContent)
                .ProducesProblemFE<ProblemDetails>(StatusCodes.Status400BadRequest)
                .ProducesProblemFE<ProblemDetails>(StatusCodes.Status404NotFound)
        );
    }

    public override async Task<IResult> ExecuteAsync(CancellationToken ct)
    {
        var id = GuitarPracticeSessionId.Create(Route<Guid>("id"));

        return await Result
            .Create(new CancelPracticeSessionCommand(id))
            .BindAsync(command => sender.Send(command, ct))
            .ToActionResultAsync();
    }
}
