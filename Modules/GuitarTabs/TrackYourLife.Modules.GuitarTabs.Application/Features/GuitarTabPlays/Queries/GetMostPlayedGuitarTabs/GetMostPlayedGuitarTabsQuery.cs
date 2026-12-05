using TrackYourLife.Modules.GuitarTabs.Application.Features.GuitarTabPlays.Models;

namespace TrackYourLife.Modules.GuitarTabs.Application.Features.GuitarTabPlays.Queries.GetMostPlayedGuitarTabs;

public sealed record GetMostPlayedGuitarTabsQuery(
    DateOnly StartDate,
    DateOnly EndDate,
    int Limit = 10
) : IQuery<IReadOnlyList<GuitarTabMostPlayedResponse>>;
