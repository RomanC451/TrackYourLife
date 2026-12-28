using TrackYourLife.Modules.GuitarTabs.Domain.Features.GuitarPracticeSessions;
using TrackYourLife.SharedLib.Application.Abstraction;

namespace TrackYourLife.Modules.GuitarTabs.Application.Features.GuitarPracticeSessions.Commands.FinishIdlePracticeSession;

internal sealed class FinishIdlePracticeSessionCommandHandler(
    IGuitarPracticeSessionsRepository guitarPracticeSessionsRepository,
    IUserIdentifierProvider userIdentifierProvider,
    IDateTimeProvider dateTimeProvider
) : ICommandHandler<FinishIdlePracticeSessionCommand>
{
    public async Task<Result> Handle(
        FinishIdlePracticeSessionCommand request,
        CancellationToken cancellationToken
    )
    {
        var session = await guitarPracticeSessionsRepository.GetActiveByUserIdAsync(
            userIdentifierProvider.UserId,
            cancellationToken
        );

        if (session is null)
        {
            return Result.Success();
        }

        var nowUtc = dateTimeProvider.UtcNow;
        if (!session.ShouldIdleFinish(nowUtc))
        {
            return Result.Success();
        }

        var sessionDate = DateOnly.FromDateTime(nowUtc);
        var finishResult = session.Finish(sessionDate, nowUtc);
        if (finishResult.IsFailure)
        {
            return finishResult;
        }

        guitarPracticeSessionsRepository.Update(session);

        return Result.Success();
    }
}
