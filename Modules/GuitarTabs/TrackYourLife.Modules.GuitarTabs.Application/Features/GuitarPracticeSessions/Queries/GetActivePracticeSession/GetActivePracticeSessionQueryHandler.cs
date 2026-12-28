using TrackYourLife.Modules.GuitarTabs.Application.Features.GuitarPracticeSessions.Models;
using TrackYourLife.Modules.GuitarTabs.Domain.Features.GuitarPracticeSessions;
using TrackYourLife.SharedLib.Application.Abstraction;

namespace TrackYourLife.Modules.GuitarTabs.Application.Features.GuitarPracticeSessions.Queries.GetActivePracticeSession;

internal sealed class GetActivePracticeSessionQueryHandler(
    IGuitarPracticeSessionsQuery guitarPracticeSessionsQuery,
    IUserIdentifierProvider userIdentifierProvider,
    IDateTimeProvider dateTimeProvider
) : IQueryHandler<GetActivePracticeSessionQuery, GuitarPracticeSessionResponse?>
{
    public async Task<Result<GuitarPracticeSessionResponse?>> Handle(
        GetActivePracticeSessionQuery request,
        CancellationToken cancellationToken
    )
    {
        var session = await guitarPracticeSessionsQuery.GetActiveByUserIdAsync(
            userIdentifierProvider.UserId,
            cancellationToken
        );

        if (session is null)
        {
            return Result.Success<GuitarPracticeSessionResponse?>(null);
        }

        return Result.Success<GuitarPracticeSessionResponse?>(
            session.ToResponse(dateTimeProvider.UtcNow)
        );
    }
}
