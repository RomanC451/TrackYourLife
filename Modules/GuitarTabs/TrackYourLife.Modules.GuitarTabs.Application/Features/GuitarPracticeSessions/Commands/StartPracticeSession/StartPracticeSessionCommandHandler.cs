using TrackYourLife.Modules.GuitarTabs.Domain.Features.GuitarPlaylists;
using TrackYourLife.Modules.GuitarTabs.Domain.Features.GuitarPracticeSessions;
using TrackYourLife.SharedLib.Application.Abstraction;

namespace TrackYourLife.Modules.GuitarTabs.Application.Features.GuitarPracticeSessions.Commands.StartPracticeSession;

internal sealed class StartPracticeSessionCommandHandler(
    IGuitarPracticeSessionsRepository guitarPracticeSessionsRepository,
    IUserIdentifierProvider userIdentifierProvider,
    IDateTimeProvider dateTimeProvider
) : ICommandHandler<StartPracticeSessionCommand, GuitarPracticeSessionId>
{
    public async Task<Result<GuitarPracticeSessionId>> Handle(
        StartPracticeSessionCommand request,
        CancellationToken cancellationToken
    )
    {
        var existingActive = await guitarPracticeSessionsRepository.GetActiveByUserIdAsync(
            userIdentifierProvider.UserId,
            cancellationToken
        );

        var nowUtc = dateTimeProvider.UtcNow;

        if (existingActive is not null)
        {
            if (!existingActive.ShouldIdleFinish(nowUtc))
            {
                return Result.Failure<GuitarPracticeSessionId>(
                    GuitarPracticeSessionErrors.ActiveSessionExists
                );
            }

            var finishResult = existingActive.Finish(DateOnly.FromDateTime(nowUtc), nowUtc);
            if (finishResult.IsFailure)
            {
                return Result.Failure<GuitarPracticeSessionId>(finishResult.Error);
            }

            guitarPracticeSessionsRepository.Update(existingActive);
        }

        GuitarPlaylistId? playlistId = request.PlaylistId.HasValue
            ? GuitarPlaylistId.Create(request.PlaylistId.Value)
            : null;

        var id = GuitarPracticeSessionId.NewId();
        var startResult = GuitarPracticeSession.Start(
            id,
            userIdentifierProvider.UserId,
            request.SourceKind,
            playlistId,
            request.SourceLabel,
            request.CurrentTabUrl,
            request.SongName,
            request.ArtistName,
            nowUtc
        );

        if (startResult.IsFailure)
        {
            return Result.Failure<GuitarPracticeSessionId>(startResult.Error);
        }

        await guitarPracticeSessionsRepository.AddAsync(startResult.Value, cancellationToken);

        return Result.Success(id);
    }
}
