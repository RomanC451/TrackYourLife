using TrackYourLife.Modules.GuitarTabs.Application.Features.GuitarPracticeSessions.Models;
using TrackYourLife.Modules.GuitarTabs.Domain.Features.GuitarPracticeSessions;
using TrackYourLife.SharedLib.Application.Abstraction;

namespace TrackYourLife.Modules.GuitarTabs.Application.Features.GuitarPracticeSessions.Queries.GetPracticeSessionHistory;

internal sealed class GetPracticeSessionHistoryQueryHandler(
    IGuitarPracticeSessionsQuery guitarPracticeSessionsQuery,
    IUserIdentifierProvider userIdentifierProvider,
    IDateTimeProvider dateTimeProvider
) : IQueryHandler<GetPracticeSessionHistoryQuery, IReadOnlyList<GuitarPracticeSessionResponse>>
{
    public async Task<Result<IReadOnlyList<GuitarPracticeSessionResponse>>> Handle(
        GetPracticeSessionHistoryQuery request,
        CancellationToken cancellationToken
    )
    {
        var sessions = await guitarPracticeSessionsQuery.GetFinishedByUserIdAsync(
            userIdentifierProvider.UserId,
            cancellationToken
        );

        var nowUtc = dateTimeProvider.UtcNow;
        IReadOnlyList<GuitarPracticeSessionResponse> response = sessions
            .Select(session => session.ToResponse(nowUtc))
            .ToList();

        return Result.Success(response);
    }
}
