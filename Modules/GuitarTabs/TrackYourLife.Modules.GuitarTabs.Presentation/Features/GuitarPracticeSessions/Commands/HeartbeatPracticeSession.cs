using TrackYourLife.Modules.GuitarTabs.Application.Features.GuitarPracticeSessions.Commands.HeartbeatPracticeSession;
using TrackYourLife.Modules.GuitarTabs.Application.Features.GuitarPracticeSessions.Models;
using TrackYourLife.Modules.GuitarTabs.Domain.Features.GuitarPracticeSessions;

namespace TrackYourLife.Modules.GuitarTabs.Presentation.Features.GuitarPracticeSessions.Commands;

internal sealed class HeartbeatPracticeSession(ISender sender) : EndpointWithoutRequest<IResult>
{
    public override void Configure()
    {
        Post("{id:guid}/heartbeat");
        Group<GuitarPracticeSessionsGroup>();
        Description(builder =>
            builder
                .Produces<GuitarPracticeSessionResponse>(StatusCodes.Status200OK)
                .ProducesProblemFE<ProblemDetails>(StatusCodes.Status400BadRequest)
                .ProducesProblemFE<ProblemDetails>(StatusCodes.Status404NotFound)
        );
    }

    public override async Task<IResult> ExecuteAsync(CancellationToken ct)
    {
        var id = GuitarPracticeSessionId.Create(Route<Guid>("id"));

        return await Result
            .Create(new HeartbeatPracticeSessionCommand(id))
            .BindAsync(command => sender.Send(command, ct))
            .ToActionResultAsync(session => session);
    }
}
