using Microsoft.EntityFrameworkCore;
using TrackYourLife.Modules.GuitarTabs.Domain.Features.GuitarPracticeSessions;
using TrackYourLife.SharedLib.Domain.Ids;

namespace TrackYourLife.Modules.GuitarTabs.Infrastructure.Data.GuitarPracticeSessions;

internal sealed class GuitarPracticeSessionsQuery(GuitarTabsReadDbContext dbContext)
    : IGuitarPracticeSessionsQuery
{
    public Task<GuitarPracticeSessionReadModel?> GetByIdAsync(
        GuitarPracticeSessionId id,
        CancellationToken cancellationToken = default
    ) =>
        dbContext.GuitarPracticeSessions.FirstOrDefaultAsync(
            session => session.Id == id,
            cancellationToken
        );

    public Task<GuitarPracticeSessionReadModel?> GetActiveByUserIdAsync(
        UserId userId,
        CancellationToken cancellationToken = default
    ) =>
        dbContext.GuitarPracticeSessions.FirstOrDefaultAsync(
            session => session.UserId == userId && session.FinishedOnUtc == null,
            cancellationToken
        );

    public async Task<IReadOnlyList<GuitarPracticeSessionReadModel>> GetFinishedByUserIdAsync(
        UserId userId,
        CancellationToken cancellationToken = default
    ) =>
        await dbContext
            .GuitarPracticeSessions.Where(session =>
                session.UserId == userId && session.FinishedOnUtc != null
            )
            .OrderByDescending(session => session.SessionDate)
            .ThenByDescending(session => session.FinishedOnUtc)
            .ToListAsync(cancellationToken);

    public async Task<
        IReadOnlyList<GuitarPracticeSessionReadModel>
    > GetCompletedByUserIdAndDateRangeAsync(
        UserId userId,
        DateOnly startDate,
        DateOnly endDate,
        CancellationToken cancellationToken = default
    )
    {
        var startUtc = startDate.ToDateTime(TimeOnly.MinValue, DateTimeKind.Utc);
        var endUtcExclusive = endDate.AddDays(1).ToDateTime(TimeOnly.MinValue, DateTimeKind.Utc);

        return await dbContext
            .GuitarPracticeSessions.Where(session =>
                session.UserId == userId
                && session.FinishedOnUtc != null
                && (
                    (
                        session.SessionDate != null
                        && session.SessionDate >= startDate
                        && session.SessionDate <= endDate
                    )
                    || (
                        session.SessionDate == null
                        && session.FinishedOnUtc >= startUtc
                        && session.FinishedOnUtc < endUtcExclusive
                    )
                )
            )
            .OrderBy(session => session.SessionDate)
            .ThenBy(session => session.FinishedOnUtc)
            .ToListAsync(cancellationToken);
    }
}
