using TrackYourLife.Modules.GuitarTabs.Domain.Features.GuitarPracticeSessions;
using TrackYourLife.Modules.GuitarTabs.Domain.Features.GuitarTabPlays;
using TrackYourLife.SharedLib.Application.Abstraction;

namespace TrackYourLife.Modules.GuitarTabs.Application.Features.GuitarTabPlays.Commands.StartGuitarTabPlay;

internal sealed class StartGuitarTabPlayCommandHandler(
    IGuitarTabPlaysRepository guitarTabPlaysRepository,
    IGuitarPracticeSessionsRepository guitarPracticeSessionsRepository,
    IUserIdentifierProvider userIdentifierProvider,
    IDateTimeProvider dateTimeProvider
) : ICommandHandler<StartGuitarTabPlayCommand, GuitarTabPlayId>
{
    public async Task<Result<GuitarTabPlayId>> Handle(
        StartGuitarTabPlayCommand request,
        CancellationToken cancellationToken
    )
    {
        GuitarPracticeSessionId? practiceSessionId = null;

        if (request.PracticeSessionId.HasValue)
        {
            practiceSessionId = GuitarPracticeSessionId.Create(request.PracticeSessionId.Value);
            var session = await guitarPracticeSessionsRepository.GetByIdAsync(
                practiceSessionId,
                cancellationToken
            );

            if (session is null)
            {
                return Result.Failure<GuitarTabPlayId>(
                    GuitarPracticeSessionErrors.NotFound(practiceSessionId)
                );
            }

            if (session.UserId != userIdentifierProvider.UserId)
            {
                return Result.Failure<GuitarTabPlayId>(
                    GuitarPracticeSessionErrors.NotOwned(practiceSessionId)
                );
            }
        }

        var id = GuitarTabPlayId.NewId();
        var startResult = GuitarTabPlay.Start(
            id,
            userIdentifierProvider.UserId,
            request.TabUrl,
            request.SongName,
            request.ArtistName,
            practiceSessionId,
            dateTimeProvider.UtcNow
        );

        if (startResult.IsFailure)
        {
            return Result.Failure<GuitarTabPlayId>(startResult.Error);
        }

        await guitarTabPlaysRepository.AddAsync(startResult.Value, cancellationToken);

        return Result.Success(id);
    }
}
