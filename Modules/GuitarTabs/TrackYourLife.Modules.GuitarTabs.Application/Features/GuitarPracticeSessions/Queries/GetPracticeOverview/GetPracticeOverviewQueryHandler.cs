using TrackYourLife.Modules.GuitarTabs.Application.Features.GuitarPracticeSessions.Models;
using TrackYourLife.Modules.GuitarTabs.Domain.Features.GuitarPracticeSessions;
using TrackYourLife.SharedLib.Application.Abstraction;

namespace TrackYourLife.Modules.GuitarTabs.Application.Features.GuitarPracticeSessions.Queries.GetPracticeOverview;

internal sealed class GetPracticeOverviewQueryHandler(
    IGuitarPracticeSessionsQuery guitarPracticeSessionsQuery,
    IUserIdentifierProvider userIdentifierProvider
) : IQueryHandler<GetPracticeOverviewQuery, GuitarPracticeOverviewResponse>
{
    public async Task<Result<GuitarPracticeOverviewResponse>> Handle(
        GetPracticeOverviewQuery request,
        CancellationToken cancellationToken
    )
    {
        var userId = userIdentifierProvider.UserId;

        var completed = await guitarPracticeSessionsQuery.GetCompletedByUserIdAndDateRangeAsync(
            userId,
            request.StartDate,
            request.EndDate,
            cancellationToken
        );

        var active = await guitarPracticeSessionsQuery.GetActiveByUserIdAsync(
            userId,
            cancellationToken
        );

        var totalDurationSeconds = completed.Sum(session => ResolveDurationSeconds(session));

        return Result.Success(
            new GuitarPracticeOverviewResponse(
                completed.Count,
                totalDurationSeconds,
                active is not null
            )
        );
    }

    private static long ResolveDurationSeconds(GuitarPracticeSessionReadModel session)
    {
        if (session.DurationSeconds.HasValue)
        {
            return session.DurationSeconds.Value;
        }

        if (session.FinishedOnUtc.HasValue)
        {
            return (long)(session.FinishedOnUtc.Value - session.StartedOnUtc).TotalSeconds;
        }

        return 0;
    }
}
