using TrackYourLife.SharedLib.Domain.Ids;

namespace TrackYourLife.Modules.GuitarTabs.Domain.Features.GuitarPracticeSessions;

public interface IGuitarPracticeSessionsQuery
{
    Task<GuitarPracticeSessionReadModel?> GetByIdAsync(
        GuitarPracticeSessionId id,
        CancellationToken cancellationToken = default
    );

    Task<GuitarPracticeSessionReadModel?> GetActiveByUserIdAsync(
        UserId userId,
        CancellationToken cancellationToken = default
    );

    Task<IReadOnlyList<GuitarPracticeSessionReadModel>> GetFinishedByUserIdAsync(
        UserId userId,
        CancellationToken cancellationToken = default
    );

    Task<IReadOnlyList<GuitarPracticeSessionReadModel>> GetCompletedByUserIdAndDateRangeAsync(
        UserId userId,
        DateOnly startDate,
        DateOnly endDate,
        CancellationToken cancellationToken = default
    );
}
