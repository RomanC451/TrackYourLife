using TrackYourLife.Modules.Reading.Application.Features.Reading.Queries.GetReadingShorts;
using TrackYourLife.Modules.Reading.Contracts.Dtos;

namespace TrackYourLife.Modules.Reading.Presentation.Features.Reading.Queries;

internal sealed record GetReadingShortsRequest(IReadOnlyList<Guid>? ExcludeIds);

internal sealed class GetReadingShorts(ISender sender) : Endpoint<GetReadingShortsRequest, IResult>
{
    public override void Configure()
    {
        Post("/shorts");
        Group<ReadingGroup>();
        Description(x => x.Produces<ReadingShortsBatchDto>(StatusCodes.Status200OK));
    }

    public override async Task<IResult> ExecuteAsync(
        GetReadingShortsRequest req,
        CancellationToken ct
    )
    {
        return await Result
            .Create(new GetReadingShortsQuery(req.ExcludeIds))
            .BindAsync(query => sender.Send(query, ct))
            .ToActionResultAsync();
    }
}
