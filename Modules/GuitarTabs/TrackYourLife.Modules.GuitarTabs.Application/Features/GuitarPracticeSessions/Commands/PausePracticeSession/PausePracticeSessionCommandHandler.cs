using TrackYourLife.Modules.GuitarTabs.Application.Features.GuitarPracticeSessions.Models;
using TrackYourLife.Modules.GuitarTabs.Domain.Features.GuitarPracticeSessions;
using TrackYourLife.SharedLib.Application.Abstraction;

namespace TrackYourLife.Modules.GuitarTabs.Application.Features.GuitarPracticeSessions.Commands.PausePracticeSession;

internal sealed class PausePracticeSessionCommandHandler(
    IGuitarPracticeSessionsRepository guitarPracticeSessionsRepository,
    IUserIdentifierProvider userIdentifierProvider,
    IDateTimeProvider dateTimeProvider
) : ICommandHandler<PausePracticeSessionCommand, GuitarPracticeSessionResponse>
{
    public async Task<Result<GuitarPracticeSessionResponse>> Handle(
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
        var pauseResult = session.Pause(nowUtc);

        if (pauseResult.IsFailure)
        {
            return Result.Failure<GuitarPracticeSessionResponse>(pauseResult.Error);
        }

        guitarPracticeSessionsRepository.Update(session);

        return Result.Success(session.ToResponse(nowUtc));
    }
}
