using TrackYourLife.Modules.GuitarTabs.Application.Features.GuitarPracticeSessions.Models;
using TrackYourLife.Modules.GuitarTabs.Domain.Features.GuitarPracticeSessions;
using TrackYourLife.SharedLib.Application.Abstraction;

namespace TrackYourLife.Modules.GuitarTabs.Application.Features.GuitarPracticeSessions.Queries.GetActivePracticeSession;

internal sealed class GetActivePracticeSessionQueryHandler(
    IGuitarPracticeSessionsQuery guitarPracticeSessionsQuery,
    IUserIdentifierProvider userIdentifierProvider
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

        return Result.Success(session?.ToResponse());
    }
}
