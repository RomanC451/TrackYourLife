using TrackYourLife.Modules.GuitarTabs.Domain.Features.GuitarPracticeSessions;
using TrackYourLife.SharedLib.Application.Abstraction;

namespace TrackYourLife.Modules.GuitarTabs.Application.Features.GuitarPracticeSessions.Commands.PausePracticeSession;

internal sealed class PausePracticeSessionCommandHandler(
    IGuitarPracticeSessionsRepository guitarPracticeSessionsRepository,
    IUserIdentifierProvider userIdentifierProvider,
    IDateTimeProvider dateTimeProvider
) : ICommandHandler<PausePracticeSessionCommand>
{
    public async Task<Result> Handle(
        PausePracticeSessionCommand request,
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

        var pauseResult = session.Pause(dateTimeProvider.UtcNow);

        if (pauseResult.IsFailure)
        {
            return pauseResult;
        }

        guitarPracticeSessionsRepository.Update(session);

        return Result.Success();
    }
}
