using TrackYourLife.Modules.GuitarTabs.Application.Features.GuitarTabPlaybackSettings.Commands.SaveGuitarTabPlaybackSettings;

namespace TrackYourLife.Modules.GuitarTabs.Presentation.Features.GuitarTabPlaybackSettings.Commands;

internal sealed record SaveGuitarTabPlaybackSettingsRequest(
    Guid DeviceId,
    string TabUrl,
    decimal Speed,
    int Semitones,
    bool UseFlats,
    bool Autoscroll,
    bool SyncVideo
);

internal sealed class SaveGuitarTabPlaybackSettings(ISender sender)
    : Endpoint<SaveGuitarTabPlaybackSettingsRequest, IResult>
{
    public override void Configure()
    {
        Put("");
        Group<GuitarTabPlaybackSettingsGroup>();
        Description(builder =>
            builder
                .Produces(StatusCodes.Status204NoContent)
                .ProducesProblemFE<ProblemDetails>(StatusCodes.Status400BadRequest)
        );
    }

    public override async Task<IResult> ExecuteAsync(
        SaveGuitarTabPlaybackSettingsRequest req,
        CancellationToken ct
    )
    {
        return await Result
            .Create(
                new SaveGuitarTabPlaybackSettingsCommand(
                    req.DeviceId,
                    req.TabUrl,
                    req.Speed,
                    req.Semitones,
                    req.UseFlats,
                    req.Autoscroll,
                    req.SyncVideo
                )
            )
            .BindAsync(command => sender.Send(command, ct))
            .ToActionResultAsync();
    }
}
