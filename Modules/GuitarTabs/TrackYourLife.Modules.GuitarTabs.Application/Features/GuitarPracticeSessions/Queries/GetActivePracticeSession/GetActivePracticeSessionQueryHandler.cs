using TrackYourLife.Modules.GuitarTabs.Application.Features.GuitarPracticeSessions.Models;
using TrackYourLife.Modules.GuitarTabs.Domain.Features.GuitarPracticeSessions;
using TrackYourLife.SharedLib.Application.Abstraction;

namespace TrackYourLife.Modules.GuitarTabs.Application.Features.GuitarPracticeSessions.Queries.GetActivePracticeSession;

internal sealed class GetActivePracticeSessionQueryHandler(
    IGuitarPracticeSessionsRepository guitarPracticeSessionsRepository,
    IUserIdentifierProvider userIdentifierProvider,
    IDateTimeProvider dateTimeProvider
) : IQueryHandler<GetActivePracticeSessionQuery, GuitarPracticeSessionResponse?>
{
    public async Task<Result<GuitarPracticeSessionResponse?>> Handle(
        GetActivePracticeSessionQuery request,
        CancellationToken cancellationToken
    )
    {
        var session = await guitarPracticeSessionsRepository.GetActiveByUserIdAsync(
            userIdentifierProvider.UserId,
            cancellationToken
        );

        if (session is null)
        {
            return Result.Success<GuitarPracticeSessionResponse?>(null);
        }

        var nowUtc = dateTimeProvider.UtcNow;

        if (session.ShouldIdleFinish(nowUtc))
        {
            var sessionDate = DateOnly.FromDateTime(nowUtc);
            var finishResult = session.Finish(sessionDate, nowUtc);
            if (finishResult.IsFailure)
            {
                return Result.Failure<GuitarPracticeSessionResponse?>(finishResult.Error);
            }

            guitarPracticeSessionsRepository.Update(session);
            return Result.Success<GuitarPracticeSessionResponse?>(null);
        }

        return Result.Success<GuitarPracticeSessionResponse?>(session.ToResponse(nowUtc));
    }
}
