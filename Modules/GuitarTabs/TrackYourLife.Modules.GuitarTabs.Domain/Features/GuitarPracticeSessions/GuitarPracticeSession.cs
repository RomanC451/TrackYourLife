using TrackYourLife.Modules.GuitarTabs.Domain.Features.GuitarPlaylists;
using TrackYourLife.SharedLib.Domain.Errors;
using TrackYourLife.SharedLib.Domain.Ids;
using TrackYourLife.SharedLib.Domain.Primitives;
using TrackYourLife.SharedLib.Domain.Results;
using TrackYourLife.SharedLib.Domain.Utils;

namespace TrackYourLife.Modules.GuitarTabs.Domain.Features.GuitarPracticeSessions;

public sealed class GuitarPracticeSession : AggregateRoot<GuitarPracticeSessionId>, IAuditableEntity
{
    public const int SourceLabelMaxLength = 120;
    public const int TabUrlMaxLength = 500;
    public const int SongNameMaxLength = 200;
    public const int ArtistNameMaxLength = 200;
    public const int IdleFinishMinutes = 10;

    public UserId UserId { get; private set; } = UserId.Empty;
    public GuitarPracticeSourceKind SourceKind { get; private set; }
    public GuitarPlaylistId? PlaylistId { get; private set; }
    public string SourceLabel { get; private set; } = string.Empty;
    public string CurrentTabUrl { get; private set; } = string.Empty;
    public string CurrentSongName { get; private set; } = string.Empty;
    public string CurrentArtistName { get; private set; } = string.Empty;
    public DateTime StartedOnUtc { get; private set; }
    public DateTime? FinishedOnUtc { get; private set; }
    public DateOnly? SessionDate { get; private set; }
    public int? DurationSeconds { get; private set; }
    public int AccumulatedSeconds { get; private set; }
    public DateTime? RunningSinceUtc { get; private set; }
    public DateTime LastActivityOnUtc { get; private set; }
    public DateTime? PausedOnUtc { get; private set; }
    public DateTime CreatedOnUtc { get; private set; }
    public DateTime? ModifiedOnUtc { get; private set; }

    public bool IsActive => !FinishedOnUtc.HasValue;

    public bool IsRunning => IsActive && RunningSinceUtc.HasValue;

    private GuitarPracticeSession() { }

    private GuitarPracticeSession(
        GuitarPracticeSessionId id,
        UserId userId,
        GuitarPracticeSourceKind sourceKind,
        GuitarPlaylistId? playlistId,
        string sourceLabel,
        string currentTabUrl,
        string currentSongName,
        string currentArtistName,
        DateTime startedOnUtc
    )
        : base(id)
    {
        UserId = userId;
        SourceKind = sourceKind;
        PlaylistId = playlistId;
        SourceLabel = sourceLabel;
        CurrentTabUrl = currentTabUrl;
        CurrentSongName = currentSongName;
        CurrentArtistName = currentArtistName;
        StartedOnUtc = startedOnUtc;
        CreatedOnUtc = startedOnUtc;
        AccumulatedSeconds = 0;
        RunningSinceUtc = startedOnUtc;
        LastActivityOnUtc = startedOnUtc;
        PausedOnUtc = null;
    }

    public static Result<GuitarPracticeSession> Start(
        GuitarPracticeSessionId id,
        UserId userId,
        GuitarPracticeSourceKind sourceKind,
        GuitarPlaylistId? playlistId,
        string sourceLabel,
        string currentTabUrl,
        string currentSongName,
        string currentArtistName,
        DateTime startedOnUtc
    )
    {
        var result = Result.FirstFailureOrSuccess(
            Ensure.NotEmptyId(
                id,
                DomainErrors.ArgumentError.Empty(nameof(GuitarPracticeSession), nameof(id))
            ),
            Ensure.NotEmptyId(
                userId,
                DomainErrors.ArgumentError.Empty(nameof(GuitarPracticeSession), nameof(userId))
            ),
            Ensure.IsInEnum(
                sourceKind,
                DomainErrors.ArgumentError.Invalid(nameof(GuitarPracticeSession), nameof(sourceKind))
            ),
            Ensure.NotEmpty(
                sourceLabel,
                DomainErrors.ArgumentError.Empty(nameof(GuitarPracticeSession), nameof(sourceLabel))
            ),
            Ensure.NotEmpty(
                currentTabUrl,
                DomainErrors.ArgumentError.Empty(nameof(GuitarPracticeSession), nameof(currentTabUrl))
            ),
            Ensure.NotEmpty(
                currentSongName,
                DomainErrors.ArgumentError.Empty(
                    nameof(GuitarPracticeSession),
                    nameof(currentSongName)
                )
            ),
            Ensure.NotEmpty(
                currentArtistName,
                DomainErrors.ArgumentError.Empty(
                    nameof(GuitarPracticeSession),
                    nameof(currentArtistName)
                )
            ),
            Ensure.NotEmpty(
                startedOnUtc,
                DomainErrors.ArgumentError.Empty(nameof(GuitarPracticeSession), nameof(startedOnUtc))
            )
        );

        if (result.IsFailure)
        {
            return Result.Failure<GuitarPracticeSession>(result.Error);
        }

        if (sourceKind == GuitarPracticeSourceKind.Playlist)
        {
            if (playlistId is null || playlistId.Value == Guid.Empty)
            {
                return Result.Failure<GuitarPracticeSession>(
                    DomainErrors.ArgumentError.Empty(
                        nameof(GuitarPracticeSession),
                        nameof(playlistId)
                    )
                );
            }
        }
        else
        {
            playlistId = null;
        }

        var trimmedLabel = sourceLabel.Trim();
        var trimmedTabUrl = currentTabUrl.Trim();
        var trimmedSongName = currentSongName.Trim();
        var trimmedArtistName = currentArtistName.Trim();

        if (
            trimmedLabel.Length > SourceLabelMaxLength
            || trimmedTabUrl.Length > TabUrlMaxLength
            || trimmedSongName.Length > SongNameMaxLength
            || trimmedArtistName.Length > ArtistNameMaxLength
        )
        {
            return Result.Failure<GuitarPracticeSession>(
                DomainErrors.ArgumentError.Invalid(
                    nameof(GuitarPracticeSession),
                    nameof(sourceLabel)
                )
            );
        }

        return Result.Success(
            new GuitarPracticeSession(
                id,
                userId,
                sourceKind,
                playlistId,
                trimmedLabel,
                trimmedTabUrl,
                trimmedSongName,
                trimmedArtistName,
                startedOnUtc
            )
        );
    }

    public int ResolvedDurationSeconds(DateTime nowUtc)
    {
        if (!IsActive)
        {
            return DurationSeconds ?? AccumulatedSeconds;
        }

        if (!RunningSinceUtc.HasValue)
        {
            return AccumulatedSeconds;
        }

        var runningSeconds = (int)
            Math.Max(0, Math.Floor((nowUtc - RunningSinceUtc.Value).TotalSeconds));
        return AccumulatedSeconds + runningSeconds;
    }

    public bool ShouldIdleFinish(DateTime nowUtc, int idleMinutes = IdleFinishMinutes)
    {
        if (!IsActive || IsRunning)
        {
            return false;
        }

        var idleSince = PausedOnUtc ?? LastActivityOnUtc;
        return nowUtc - idleSince >= TimeSpan.FromMinutes(idleMinutes);
    }

    public Result Resume(DateTime nowUtc)
    {
        if (!IsActive)
        {
            return Result.Failure(GuitarPracticeSessionErrors.SessionNotActive);
        }

        var result = Ensure.NotEmpty(
            nowUtc,
            DomainErrors.ArgumentError.Empty(nameof(GuitarPracticeSession), nameof(nowUtc))
        );

        if (result.IsFailure)
        {
            return result;
        }

        if (!RunningSinceUtc.HasValue)
        {
            RunningSinceUtc = nowUtc;
        }

        PausedOnUtc = null;
        LastActivityOnUtc = nowUtc;
        ModifiedOnUtc = nowUtc;

        return Result.Success();
    }

    public Result Pause(DateTime nowUtc)
    {
        if (!IsActive)
        {
            return Result.Failure(GuitarPracticeSessionErrors.SessionNotActive);
        }

        var result = Ensure.NotEmpty(
            nowUtc,
            DomainErrors.ArgumentError.Empty(nameof(GuitarPracticeSession), nameof(nowUtc))
        );

        if (result.IsFailure)
        {
            return result;
        }

        FoldRunningSegment(nowUtc);

        if (!PausedOnUtc.HasValue)
        {
            PausedOnUtc = nowUtc;
        }

        LastActivityOnUtc = nowUtc;
        ModifiedOnUtc = nowUtc;

        return Result.Success();
    }

    public Result Heartbeat(DateTime nowUtc)
    {
        if (!IsActive)
        {
            return Result.Failure(GuitarPracticeSessionErrors.SessionNotActive);
        }

        var result = Ensure.NotEmpty(
            nowUtc,
            DomainErrors.ArgumentError.Empty(nameof(GuitarPracticeSession), nameof(nowUtc))
        );

        if (result.IsFailure)
        {
            return result;
        }

        if (RunningSinceUtc.HasValue)
        {
            FoldRunningSegment(nowUtc);
            RunningSinceUtc = nowUtc;
        }

        LastActivityOnUtc = nowUtc;
        ModifiedOnUtc = nowUtc;

        return Result.Success();
    }

    public Result Finish(DateOnly sessionDate, DateTime finishedOnUtc, int? durationSeconds = null)
    {
        if (!IsActive)
        {
            return Result.Failure(GuitarPracticeSessionErrors.SessionAlreadyFinished);
        }

        var result = Result.FirstFailureOrSuccess(
            Ensure.NotEmpty(
                sessionDate,
                DomainErrors.ArgumentError.Empty(nameof(GuitarPracticeSession), nameof(sessionDate))
            ),
            Ensure.NotEmpty(
                finishedOnUtc,
                DomainErrors.ArgumentError.Empty(nameof(GuitarPracticeSession), nameof(finishedOnUtc))
            )
        );

        if (result.IsFailure)
        {
            return result;
        }

        if (durationSeconds is < 0)
        {
            return Result.Failure(
                DomainErrors.ArgumentError.Negative(
                    nameof(GuitarPracticeSession),
                    nameof(durationSeconds)
                )
            );
        }

        FoldRunningSegment(finishedOnUtc);

        SessionDate = sessionDate;
        FinishedOnUtc = finishedOnUtc;
        DurationSeconds = durationSeconds ?? AccumulatedSeconds;
        RunningSinceUtc = null;
        PausedOnUtc = null;
        LastActivityOnUtc = finishedOnUtc;
        ModifiedOnUtc = finishedOnUtc;

        return Result.Success();
    }

    public Result UpdateCurrentTab(
        string tabUrl,
        string songName,
        string artistName,
        DateTime modifiedOnUtc
    )
    {
        if (!IsActive)
        {
            return Result.Failure(GuitarPracticeSessionErrors.SessionNotActive);
        }

        var result = Result.FirstFailureOrSuccess(
            Ensure.NotEmpty(
                tabUrl,
                DomainErrors.ArgumentError.Empty(nameof(GuitarPracticeSession), nameof(tabUrl))
            ),
            Ensure.NotEmpty(
                songName,
                DomainErrors.ArgumentError.Empty(nameof(GuitarPracticeSession), nameof(songName))
            ),
            Ensure.NotEmpty(
                artistName,
                DomainErrors.ArgumentError.Empty(nameof(GuitarPracticeSession), nameof(artistName))
            ),
            Ensure.NotEmpty(
                modifiedOnUtc,
                DomainErrors.ArgumentError.Empty(nameof(GuitarPracticeSession), nameof(modifiedOnUtc))
            )
        );

        if (result.IsFailure)
        {
            return result;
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
            return Result.Failure(
                DomainErrors.ArgumentError.Invalid(nameof(GuitarPracticeSession), nameof(tabUrl))
            );
        }

        CurrentTabUrl = trimmedTabUrl;
        CurrentSongName = trimmedSongName;
        CurrentArtistName = trimmedArtistName;
        LastActivityOnUtc = modifiedOnUtc;
        ModifiedOnUtc = modifiedOnUtc;

        return Result.Success();
    }

    private void FoldRunningSegment(DateTime nowUtc)
    {
        if (!RunningSinceUtc.HasValue)
        {
            return;
        }

        var runningSeconds = (int)
            Math.Max(0, Math.Floor((nowUtc - RunningSinceUtc.Value).TotalSeconds));
        AccumulatedSeconds += runningSeconds;
        RunningSinceUtc = null;
    }
}
