using TrackYourLife.Modules.GuitarTabs.Domain.Features.GuitarPracticeSessions;
using TrackYourLife.SharedLib.Application.Abstraction;

namespace TrackYourLife.Modules.GuitarTabs.Application.Features.GuitarPracticeSessions.Commands.FinishPracticeSession;

internal sealed class FinishPracticeSessionCommandHandler(
    IGuitarPracticeSessionsRepository guitarPracticeSessionsRepository,
    IUserIdentifierProvider userIdentifierProvider,
    IDateTimeProvider dateTimeProvider
) : ICommandHandler<FinishPracticeSessionCommand>
{
    public async Task<Result> Handle(
        FinishPracticeSessionCommand request,
        CancellationToken cancellationToken
    )
    {
        var session = await guitarPracticeSessionsRepository.GetByIdAsync(
            request.Id,
            cancellationToken
        );

        if (session is null)
        {
            return Result.Failure(GuitarPracticeSessionErrors.NotFound(request.Id));
        }

        if (session.UserId != userIdentifierProvider.UserId)
        {
            return Result.Failure(GuitarPracticeSessionErrors.NotOwned(request.Id));
        }

        var finishedOnUtc = dateTimeProvider.UtcNow;
        var sessionDate = request.SessionDate ?? DateOnly.FromDateTime(finishedOnUtc);
        // Server clock is authoritative; fold-on-finish sets DurationSeconds.
        var finishResult = session.Finish(sessionDate, finishedOnUtc);

        if (finishResult.IsFailure)
        {
            return finishResult;
        }

        guitarPracticeSessionsRepository.Update(session);

        return Result.Success();
    }
}
