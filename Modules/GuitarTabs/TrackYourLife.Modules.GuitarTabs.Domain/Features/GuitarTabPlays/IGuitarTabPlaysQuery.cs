using TrackYourLife.SharedLib.Domain.Ids;

namespace TrackYourLife.Modules.GuitarTabs.Domain.Features.GuitarTabPlays;

public interface IGuitarTabPlaysQuery
{
    Task<IReadOnlyList<GuitarTabMostPlayedReadModel>> GetMostPlayedByUserIdAndDateRangeAsync(
        UserId userId,
        DateOnly startDate,
        DateOnly endDate,
        int limit,
        CancellationToken cancellationToken = default
    );
}
