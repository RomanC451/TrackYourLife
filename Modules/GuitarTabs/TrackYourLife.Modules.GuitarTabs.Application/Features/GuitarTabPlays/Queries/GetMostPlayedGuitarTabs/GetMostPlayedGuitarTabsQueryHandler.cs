using TrackYourLife.Modules.GuitarTabs.Application.Features.GuitarTabPlays.Models;
using TrackYourLife.Modules.GuitarTabs.Domain.Features.GuitarTabPlays;
using TrackYourLife.SharedLib.Application.Abstraction;

namespace TrackYourLife.Modules.GuitarTabs.Application.Features.GuitarTabPlays.Queries.GetMostPlayedGuitarTabs;

internal sealed class GetMostPlayedGuitarTabsQueryHandler(
    IGuitarTabPlaysQuery guitarTabPlaysQuery,
    IUserIdentifierProvider userIdentifierProvider
) : IQueryHandler<GetMostPlayedGuitarTabsQuery, IReadOnlyList<GuitarTabMostPlayedResponse>>
{
    public async Task<Result<IReadOnlyList<GuitarTabMostPlayedResponse>>> Handle(
        GetMostPlayedGuitarTabsQuery request,
        CancellationToken cancellationToken
    )
    {
        var mostPlayed = await guitarTabPlaysQuery.GetMostPlayedByUserIdAndDateRangeAsync(
            userIdentifierProvider.UserId,
            request.StartDate,
            request.EndDate,
            request.Limit,
            cancellationToken
        );

        IReadOnlyList<GuitarTabMostPlayedResponse> response = mostPlayed
            .Select(item => new GuitarTabMostPlayedResponse(
                item.TabUrl,
                item.SongName,
                item.ArtistName,
                item.PlayCount,
                item.TotalDurationSeconds
            ))
            .ToList();

        return Result.Success(response);
    }
}
