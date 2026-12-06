using TrackYourLife.Modules.GuitarTabs.Domain.Features.GuitarPracticeSessions;
using TrackYourLife.SharedLib.Domain.Errors;
using TrackYourLife.SharedLib.Domain.Ids;
using TrackYourLife.SharedLib.Domain.Primitives;
using TrackYourLife.SharedLib.Domain.Results;
using TrackYourLife.SharedLib.Domain.Utils;

namespace TrackYourLife.Modules.GuitarTabs.Domain.Features.GuitarTabPlays;

public sealed class GuitarTabPlay : Entity<GuitarTabPlayId>, IAuditableEntity
{
    public const int TabUrlMaxLength = 500;
    public const int SongNameMaxLength = 200;
    public const int ArtistNameMaxLength = 200;

    /// <summary>
    /// Plays shorter than this are discarded and do not count toward most-played.
    /// </summary>
    public const int MinCountedDurationSeconds = 30;

    public UserId UserId { get; private set; } = UserId.Empty;
    public string TabUrl { get; private set; } = string.Empty;
    public string SongName { get; private set; } = string.Empty;
    public string ArtistName { get; private set; } = string.Empty;
    public GuitarPracticeSessionId? PracticeSessionId { get; private set; }
    public DateTime StartedOnUtc { get; private set; }
    public DateTime? EndedOnUtc { get; private set; }
    public int? DurationSeconds { get; private set; }
    public DateTime CreatedOnUtc { get; private set; }
    public DateTime? ModifiedOnUtc { get; private set; }

    private GuitarTabPlay()
        : base() { }

    private GuitarTabPlay(
        GuitarTabPlayId id,
        UserId userId,
        string tabUrl,
        string songName,
        string artistName,
        GuitarPracticeSessionId? practiceSessionId,
        DateTime startedOnUtc
    )
        : base(id)
    {
        UserId = userId;
        TabUrl = tabUrl;
        SongName = songName;
        ArtistName = artistName;
        PracticeSessionId = practiceSessionId;
        StartedOnUtc = startedOnUtc;
        CreatedOnUtc = startedOnUtc;
    }

    public static Result<GuitarTabPlay> Start(
        GuitarTabPlayId id,
        UserId userId,
        string tabUrl,
        string songName,
        string artistName,
        GuitarPracticeSessionId? practiceSessionId,
        DateTime startedOnUtc
    )
    {
        var result = Result.FirstFailureOrSuccess(
            Ensure.NotEmptyId(
                id,
                DomainErrors.ArgumentError.Empty(nameof(GuitarTabPlay), nameof(id))
            ),
            Ensure.NotEmptyId(
                userId,
                DomainErrors.ArgumentError.Empty(nameof(GuitarTabPlay), nameof(userId))
            ),
            Ensure.NotEmpty(
                tabUrl,
                DomainErrors.ArgumentError.Empty(nameof(GuitarTabPlay), nameof(tabUrl))
            ),
            Ensure.NotEmpty(
                songName,
                DomainErrors.ArgumentError.Empty(nameof(GuitarTabPlay), nameof(songName))
            ),
            Ensure.NotEmpty(
                artistName,
                DomainErrors.ArgumentError.Empty(nameof(GuitarTabPlay), nameof(artistName))
            ),
            Ensure.NotEmpty(
                startedOnUtc,
                DomainErrors.ArgumentError.Empty(nameof(GuitarTabPlay), nameof(startedOnUtc))
            )
        );

        if (result.IsFailure)
        {
            return Result.Failure<GuitarTabPlay>(result.Error);
        }

        if (practiceSessionId is not null && practiceSessionId.Value == Guid.Empty)
        {
            return Result.Failure<GuitarTabPlay>(
                DomainErrors.ArgumentError.Empty(nameof(GuitarTabPlay), nameof(practiceSessionId))
            );
        }

        var trimmedTabUrl = tabUrl.Trim();
        var trimmedSongName = songName.Trim();
        var trimmedArtistName = artistName.Trim();

        if (
            trimmedTabUrl.Length > TabUrlMaxLength
            || trimmedSongName.Length > SongNameMaxLength
            || trimmedArtistName.Length > ArtistNameMaxLength
        )
        {
            return Result.Failure<GuitarTabPlay>(
                DomainErrors.ArgumentError.Invalid(nameof(GuitarTabPlay), nameof(tabUrl))
            );
        }

        return Result.Success(
            new GuitarTabPlay(
                id,
                userId,
                trimmedTabUrl,
                trimmedSongName,
                trimmedArtistName,
                practiceSessionId,
                startedOnUtc
            )
        );
    }

    public Result End(DateTime endedOnUtc, int? durationSeconds = null)
    {
        if (EndedOnUtc.HasValue)
        {
            return Result.Failure(GuitarTabPlayErrors.AlreadyEnded);
        }

        var result = Ensure.NotEmpty(
            endedOnUtc,
            DomainErrors.ArgumentError.Empty(nameof(GuitarTabPlay), nameof(endedOnUtc))
        );

        if (result.IsFailure)
        {
            return result;
        }

        if (durationSeconds is < 0)
        {
            return Result.Failure(
                DomainErrors.ArgumentError.Negative(nameof(GuitarTabPlay), nameof(durationSeconds))
            );
        }

        EndedOnUtc = endedOnUtc;
        DurationSeconds = durationSeconds;
        ModifiedOnUtc = endedOnUtc;

        return Result.Success();
    }
}
