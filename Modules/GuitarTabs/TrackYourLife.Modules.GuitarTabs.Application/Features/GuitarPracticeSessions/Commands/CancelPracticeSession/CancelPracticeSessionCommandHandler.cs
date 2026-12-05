using TrackYourLife.Modules.GuitarTabs.Domain.Features.GuitarPracticeSessions;
using TrackYourLife.SharedLib.Application.Abstraction;

namespace TrackYourLife.Modules.GuitarTabs.Application.Features.GuitarPracticeSessions.Commands.CancelPracticeSession;

internal sealed class CancelPracticeSessionCommandHandler(
    IGuitarPracticeSessionsRepository guitarPracticeSessionsRepository,
    IUserIdentifierProvider userIdentifierProvider
) : ICommandHandler<CancelPracticeSessionCommand>
{
    public async Task<Result> Handle(
        CancelPracticeSessionCommand request,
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

        if (!session.IsActive)
        {
            return Result.Failure(GuitarPracticeSessionErrors.SessionAlreadyFinished);
        }

        guitarPracticeSessionsRepository.Remove(session);

        return Result.Success();
    }
}
