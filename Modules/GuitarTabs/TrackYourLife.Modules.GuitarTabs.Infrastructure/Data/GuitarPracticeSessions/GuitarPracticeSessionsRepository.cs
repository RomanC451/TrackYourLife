using Microsoft.EntityFrameworkCore;
using TrackYourLife.Modules.GuitarTabs.Domain.Features.GuitarPracticeSessions;
using TrackYourLife.SharedLib.Domain.Ids;
using TrackYourLife.SharedLib.Infrastructure.Data;

namespace TrackYourLife.Modules.GuitarTabs.Infrastructure.Data.GuitarPracticeSessions;

internal sealed class GuitarPracticeSessionsRepository(GuitarTabsWriteDbContext dbContext)
    : GenericRepository<GuitarPracticeSession, GuitarPracticeSessionId>(
        dbContext.GuitarPracticeSessions
    ),
        IGuitarPracticeSessionsRepository
{
    public Task<GuitarPracticeSession?> GetActiveByUserIdAsync(
        UserId userId,
        CancellationToken cancellationToken = default
    ) =>
        query.FirstOrDefaultAsync(
            session => session.UserId == userId && session.FinishedOnUtc == null,
            cancellationToken
        );
}
