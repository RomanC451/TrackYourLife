using TrackYourLife.SharedLib.Domain.Ids;

namespace TrackYourLife.Modules.GuitarTabs.Domain.Features.GuitarPracticeSessions;

public interface IGuitarPracticeSessionsRepository
{
    Task<GuitarPracticeSession?> GetByIdAsync(
        GuitarPracticeSessionId id,
        CancellationToken cancellationToken = default
    );

    Task<GuitarPracticeSession?> GetActiveByUserIdAsync(
        UserId userId,
        CancellationToken cancellationToken = default
    );

    Task AddAsync(GuitarPracticeSession session, CancellationToken cancellationToken = default);

    void Update(GuitarPracticeSession session);

    void Remove(GuitarPracticeSession session);
}
