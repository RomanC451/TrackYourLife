using TrackYourLife.Modules.GuitarTabs.Application.Features.GuitarTabPlays.Commands.EndGuitarTabPlay;
using TrackYourLife.Modules.GuitarTabs.Domain.Features.GuitarTabPlays;

namespace TrackYourLife.Modules.GuitarTabs.Presentation.Features.GuitarTabPlays.Commands;

internal sealed record EndGuitarTabPlayRequest(int? DurationSeconds);

internal sealed class EndGuitarTabPlay(ISender sender) : Endpoint<EndGuitarTabPlayRequest, IResult>
{
    public override void Configure()
    {
        Post("{id:guid}/end");
        Group<GuitarTabPlaysGroup>();
        Description(builder =>
            builder
                .Produces(StatusCodes.Status204NoContent)
                .ProducesProblemFE<ProblemDetails>(StatusCodes.Status400BadRequest)
                .ProducesProblemFE<ProblemDetails>(StatusCodes.Status404NotFound)
        );
    }

    public override async Task<IResult> ExecuteAsync(
        EndGuitarTabPlayRequest req,
        CancellationToken ct
    )
    {
        var id = GuitarTabPlayId.Create(Route<Guid>("id"));

        return await Result
            .Create(new EndGuitarTabPlayCommand(id, req.DurationSeconds))
            .BindAsync(command => sender.Send(command, ct))
            .ToActionResultAsync();
    }
}
