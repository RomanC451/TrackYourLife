using TrackYourLife.Modules.GuitarTabs.Application.Features.GuitarPracticeSessions.Commands.UpdatePracticeSessionCurrentTab;
using TrackYourLife.Modules.GuitarTabs.Domain.Features.GuitarPracticeSessions;

namespace TrackYourLife.Modules.GuitarTabs.Presentation.Features.GuitarPracticeSessions.Commands;

internal sealed record UpdatePracticeSessionCurrentTabRequest(
    string TabUrl,
    string SongName,
    string ArtistName
);

internal sealed class UpdatePracticeSessionCurrentTab(ISender sender)
    : Endpoint<UpdatePracticeSessionCurrentTabRequest, IResult>
{
    public override void Configure()
    {
        Put("{id:guid}/current-tab");
        Group<GuitarPracticeSessionsGroup>();
        Description(builder =>
            builder
                .Produces(StatusCodes.Status204NoContent)
                .ProducesProblemFE<ProblemDetails>(StatusCodes.Status400BadRequest)
                .ProducesProblemFE<ProblemDetails>(StatusCodes.Status404NotFound)
        );
    }

    public override async Task<IResult> ExecuteAsync(
        UpdatePracticeSessionCurrentTabRequest req,
        CancellationToken ct
    )
    {
        var id = GuitarPracticeSessionId.Create(Route<Guid>("id"));

        return await Result
            .Create(
                new UpdatePracticeSessionCurrentTabCommand(
                    id,
                    req.TabUrl,
                    req.SongName,
                    req.ArtistName
                )
            )
            .BindAsync(command => sender.Send(command, ct))
            .ToActionResultAsync();
    }
}
