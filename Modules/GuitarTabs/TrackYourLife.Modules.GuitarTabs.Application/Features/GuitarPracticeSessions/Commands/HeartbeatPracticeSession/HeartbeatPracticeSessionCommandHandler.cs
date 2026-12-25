using TrackYourLife.Modules.GuitarTabs.Application.Features.GuitarPracticeSessions.Models;
using TrackYourLife.Modules.GuitarTabs.Domain.Features.GuitarPracticeSessions;
using TrackYourLife.SharedLib.Application.Abstraction;

namespace TrackYourLife.Modules.GuitarTabs.Application.Features.GuitarPracticeSessions.Commands.HeartbeatPracticeSession;

internal sealed class HeartbeatPracticeSessionCommandHandler(
    IGuitarPracticeSessionsRepository guitarPracticeSessionsRepository,
    IUserIdentifierProvider userIdentifierProvider,
    IDateTimeProvider dateTimeProvider
) : ICommandHandler<HeartbeatPracticeSessionCommand, GuitarPracticeSessionResponse>
{
    public async Task<Result<GuitarPracticeSessionResponse>> Handle(
        HeartbeatPracticeSessionCommand request,
        CancellationToken cancellationToken
    )
    {
        var session = await guitarPracticeSessionsRepository.GetByIdAsync(
            request.Id,
            cancellationToken
        );

        if (session is null)
        {
            return Result.Failure<GuitarPracticeSessionResponse>(
                GuitarPracticeSessionErrors.NotFound(request.Id)
            );
        }

        if (session.UserId != userIdentifierProvider.UserId)
        {
            return Result.Failure<GuitarPracticeSessionResponse>(
                GuitarPracticeSessionErrors.NotOwned(request.Id)
            );
        }

        var nowUtc = dateTimeProvider.UtcNow;

        if (session.ShouldIdleFinish(nowUtc))
        {
            var sessionDate = DateOnly.FromDateTime(nowUtc);
            var finishResult = session.Finish(sessionDate, nowUtc);
            if (finishResult.IsFailure)
            {
                return Result.Failure<GuitarPracticeSessionResponse>(finishResult.Error);
            }

            guitarPracticeSessionsRepository.Update(session);
            return Result.Failure<GuitarPracticeSessionResponse>(
                GuitarPracticeSessionErrors.SessionNotActive
            );
        }

        var heartbeatResult = session.Heartbeat(nowUtc);

        if (heartbeatResult.IsFailure)
        {
            return Result.Failure<GuitarPracticeSessionResponse>(heartbeatResult.Error);
        }

        guitarPracticeSessionsRepository.Update(session);

        return Result.Success(session.ToResponse(nowUtc));
    }
}
