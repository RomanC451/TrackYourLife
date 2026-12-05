using TrackYourLife.Modules.GuitarTabs.Application.Features.GuitarTabPlays.Commands.StartGuitarTabPlay;
using TrackYourLife.SharedLib.Contracts.Shared;

namespace TrackYourLife.Modules.GuitarTabs.Presentation.Features.GuitarTabPlays.Commands;

internal sealed record StartGuitarTabPlayRequest(
    string TabUrl,
    string SongName,
    string ArtistName,
    Guid? PracticeSessionId
);

internal sealed class StartGuitarTabPlay(ISender sender)
    : Endpoint<StartGuitarTabPlayRequest, IResult>
{
    public override void Configure()
    {
        Post("");
        Group<GuitarTabPlaysGroup>();
        Description(builder =>
            builder
                .Produces<IdResponse>(StatusCodes.Status201Created)
                .ProducesProblemFE<ProblemDetails>(StatusCodes.Status400BadRequest)
                .ProducesProblemFE<ProblemDetails>(StatusCodes.Status404NotFound)
        );
    }

    public override async Task<IResult> ExecuteAsync(
        StartGuitarTabPlayRequest req,
        CancellationToken ct
    )
    {
        return await Result
            .Create(
                new StartGuitarTabPlayCommand(
                    req.TabUrl,
                    req.SongName,
                    req.ArtistName,
                    req.PracticeSessionId
                )
            )
            .BindAsync(command => sender.Send(command, ct))
            .ToCreatedActionResultAsync(id => $"/{ApiRoutes.GuitarTabPlays}/{id.Value}");
    }
}
