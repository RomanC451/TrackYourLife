using TrackYourLife.Modules.GuitarTabs.Domain.Features.GuitarPracticeSessions;
using TrackYourLife.SharedLib.Application.Abstraction;

namespace TrackYourLife.Modules.GuitarTabs.Application.Features.GuitarPracticeSessions.Commands.UpdatePracticeSessionCurrentTab;

internal sealed class UpdatePracticeSessionCurrentTabCommandHandler(
    IGuitarPracticeSessionsRepository guitarPracticeSessionsRepository,
    IUserIdentifierProvider userIdentifierProvider,
    IDateTimeProvider dateTimeProvider
) : ICommandHandler<UpdatePracticeSessionCurrentTabCommand>
{
    public async Task<Result> Handle(
        UpdatePracticeSessionCurrentTabCommand request,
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

        var updateResult = session.UpdateCurrentTab(
            request.TabUrl,
            request.SongName,
            request.ArtistName,
            dateTimeProvider.UtcNow
        );

        if (updateResult.IsFailure)
        {
            return updateResult;
        }

        guitarPracticeSessionsRepository.Update(session);

        return Result.Success();
    }
}
