using TrackYourLife.Modules.GuitarTabs.Application.Features.GuitarPracticeSessions.Commands.StartPracticeSession;
using TrackYourLife.Modules.GuitarTabs.Domain.Features.GuitarPracticeSessions;
using TrackYourLife.SharedLib.Contracts.Shared;

namespace TrackYourLife.Modules.GuitarTabs.Presentation.Features.GuitarPracticeSessions.Commands;

internal sealed record StartPracticeSessionRequest(
    GuitarPracticeSourceKind SourceKind,
    Guid? PlaylistId,
    string SourceLabel,
    string CurrentTabUrl,
    string SongName,
    string ArtistName
);

internal sealed class StartPracticeSession(ISender sender)
    : Endpoint<StartPracticeSessionRequest, IResult>
{
    public override void Configure()
    {
        Post("");
        Group<GuitarPracticeSessionsGroup>();
        Description(builder =>
            builder
                .Produces<IdResponse>(StatusCodes.Status201Created)
                .ProducesProblemFE<ProblemDetails>(StatusCodes.Status400BadRequest)
                .ProducesProblemFE<ProblemDetails>(StatusCodes.Status409Conflict)
        );
    }

    public override async Task<IResult> ExecuteAsync(
        StartPracticeSessionRequest req,
        CancellationToken ct
    )
    {
        return await Result
            .Create(
                new StartPracticeSessionCommand(
                    req.SourceKind,
                    req.PlaylistId,
                    req.SourceLabel,
                    req.CurrentTabUrl,
                    req.SongName,
                    req.ArtistName
                )
            )
            .BindAsync(command => sender.Send(command, ct))
            .ToCreatedActionResultAsync(id => $"/{ApiRoutes.GuitarPracticeSessions}/{id.Value}");
    }
}
