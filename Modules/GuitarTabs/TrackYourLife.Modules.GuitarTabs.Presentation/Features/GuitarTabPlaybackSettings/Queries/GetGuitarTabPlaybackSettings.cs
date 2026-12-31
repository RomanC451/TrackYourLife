using TrackYourLife.Modules.GuitarTabs.Application.Features.GuitarTabPlaybackSettings.Models;
using TrackYourLife.Modules.GuitarTabs.Application.Features.GuitarTabPlaybackSettings.Queries.GetGuitarTabPlaybackSettings;

namespace TrackYourLife.Modules.GuitarTabs.Presentation.Features.GuitarTabPlaybackSettings.Queries;

internal sealed class GetGuitarTabPlaybackSettingsRequest
{
    [QueryParam]
    public Guid DeviceId { get; init; }

    [QueryParam]
    public string Url { get; init; } = string.Empty;
}

internal sealed class GetGuitarTabPlaybackSettings(ISender sender)
    : Endpoint<GetGuitarTabPlaybackSettingsRequest, IResult>
{
    public override void Configure()
    {
        Get("");
        Group<GuitarTabPlaybackSettingsGroup>();
        Description(builder =>
            builder
                .Produces<GuitarTabPlaybackSettingsResponse>(StatusCodes.Status200OK)
                .ProducesProblemFE<ProblemDetails>(StatusCodes.Status400BadRequest)
        );
    }

    public override async Task<IResult> ExecuteAsync(
        GetGuitarTabPlaybackSettingsRequest req,
        CancellationToken ct
    )
    {
        return await Result
            .Create(new GetGuitarTabPlaybackSettingsQuery(req.DeviceId, req.Url.Trim()))
            .BindAsync(query => sender.Send(query, ct))
            .ToActionResultAsync(response => response);
    }
}
