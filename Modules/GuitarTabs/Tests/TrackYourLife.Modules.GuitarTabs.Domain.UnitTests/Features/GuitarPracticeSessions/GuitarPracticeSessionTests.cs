using TrackYourLife.Modules.GuitarTabs.Domain.Features.GuitarPlaylists;
using TrackYourLife.Modules.GuitarTabs.Domain.Features.GuitarPracticeSessions;
using TrackYourLife.SharedLib.Domain.Ids;

namespace TrackYourLife.Modules.GuitarTabs.Domain.UnitTests.Features.GuitarPracticeSessions;

public sealed class GuitarPracticeSessionTests
{
    private static readonly UserId UserId = UserId.NewId();
    private static readonly DateTime StartedOn = new(2026, 12, 5, 10, 0, 0, DateTimeKind.Utc);

    [Fact]
    public void Start_WithFavorites_CreatesActiveSession()
    {
        var id = GuitarPracticeSessionId.NewId();

        var result = GuitarPracticeSession.Start(
            id,
            UserId,
            GuitarPracticeSourceKind.Favorites,
            null,
            "  Favorites  ",
            " https://tabs.example/song ",
            " Song ",
            " Artist ",
            StartedOn
        );

        result.IsSuccess.Should().BeTrue();
        result.Value.Id.Should().Be(id);
        result.Value.SourceKind.Should().Be(GuitarPracticeSourceKind.Favorites);
        result.Value.PlaylistId.Should().BeNull();
        result.Value.SourceLabel.Should().Be("Favorites");
        result.Value.CurrentTabUrl.Should().Be("https://tabs.example/song");
        result.Value.CurrentSongName.Should().Be("Song");
        result.Value.CurrentArtistName.Should().Be("Artist");
        result.Value.IsActive.Should().BeTrue();
        result.Value.FinishedOnUtc.Should().BeNull();
        result.Value.AccumulatedSeconds.Should().Be(0);
        result.Value.IsRunning.Should().BeTrue();
        result.Value.RunningSinceUtc.Should().Be(StartedOn);
        result.Value.LastActivityOnUtc.Should().Be(StartedOn);
        result.Value.PausedOnUtc.Should().BeNull();
    }

    [Fact]
    public void Pause_FoldsRunningTime_AndSetsPausedOnUtc()
    {
        var session = GuitarPracticeSession
            .Start(
                GuitarPracticeSessionId.NewId(),
                UserId,
                GuitarPracticeSourceKind.Favorites,
                null,
                "Favorites",
                "https://tabs.example/song",
                "Song",
                "Artist",
                StartedOn
            )
            .Value;

        var pausedOn = StartedOn.AddMinutes(2);
        var result = session.Pause(pausedOn);

        result.IsSuccess.Should().BeTrue();
        session.IsRunning.Should().BeFalse();
        session.RunningSinceUtc.Should().BeNull();
        session.AccumulatedSeconds.Should().Be(120);
        session.PausedOnUtc.Should().Be(pausedOn);
        session.ResolvedDurationSeconds(pausedOn.AddMinutes(1)).Should().Be(120);
    }

    [Fact]
    public void Resume_ClearsPausedOnUtc_AndStartsRunning()
    {
        var session = GuitarPracticeSession
            .Start(
                GuitarPracticeSessionId.NewId(),
                UserId,
                GuitarPracticeSourceKind.Favorites,
                null,
                "Favorites",
                "https://tabs.example/song",
                "Song",
                "Artist",
                StartedOn
            )
            .Value;

        session.Pause(StartedOn.AddMinutes(1));
        var resumedOn = StartedOn.AddMinutes(3);
        var result = session.Resume(resumedOn);

        result.IsSuccess.Should().BeTrue();
        session.IsRunning.Should().BeTrue();
        session.RunningSinceUtc.Should().Be(resumedOn);
        session.PausedOnUtc.Should().BeNull();
        session.AccumulatedSeconds.Should().Be(60);
    }

    [Fact]
    public void Heartbeat_FoldsAndRestartsRunningSegment()
    {
        var session = GuitarPracticeSession
            .Start(
                GuitarPracticeSessionId.NewId(),
                UserId,
                GuitarPracticeSourceKind.Favorites,
                null,
                "Favorites",
                "https://tabs.example/song",
                "Song",
                "Artist",
                StartedOn
            )
            .Value;

        var heartbeatOn = StartedOn.AddSeconds(45);
        var result = session.Heartbeat(heartbeatOn);

        result.IsSuccess.Should().BeTrue();
        session.AccumulatedSeconds.Should().Be(45);
        session.RunningSinceUtc.Should().Be(heartbeatOn);
        session.ResolvedDurationSeconds(heartbeatOn.AddSeconds(10)).Should().Be(55);
    }

    [Fact]
    public void ShouldIdleFinish_WhenPausedBeyondThreshold()
    {
        var session = GuitarPracticeSession
            .Start(
                GuitarPracticeSessionId.NewId(),
                UserId,
                GuitarPracticeSourceKind.Favorites,
                null,
                "Favorites",
                "https://tabs.example/song",
                "Song",
                "Artist",
                StartedOn
            )
            .Value;

        session.Pause(StartedOn.AddMinutes(1));

        session
            .ShouldIdleFinish(StartedOn.AddMinutes(1 + GuitarPracticeSession.IdleFinishMinutes - 1))
            .Should()
            .BeFalse();
        session
            .ShouldIdleFinish(StartedOn.AddMinutes(1 + GuitarPracticeSession.IdleFinishMinutes))
            .Should()
            .BeTrue();
    }

    [Fact]
    public void Finish_UsesAccumulatedServerDuration()
    {
        var session = GuitarPracticeSession
            .Start(
                GuitarPracticeSessionId.NewId(),
                UserId,
                GuitarPracticeSourceKind.Favorites,
                null,
                "Favorites",
                "https://tabs.example/song",
                "Song",
                "Artist",
                StartedOn
            )
            .Value;

        session.Pause(StartedOn.AddMinutes(5));
        session.Resume(StartedOn.AddMinutes(6));
        var finishedOn = StartedOn.AddMinutes(8);
        var result = session.Finish(DateOnly.FromDateTime(finishedOn), finishedOn);

        result.IsSuccess.Should().BeTrue();
        session.DurationSeconds.Should().Be(420); // 5m paused + 2m running
        session.IsRunning.Should().BeFalse();
        session.PausedOnUtc.Should().BeNull();
    }

    [Fact]
    public void Start_WithPlaylistWithoutPlaylistId_Fails()
    {
        var result = GuitarPracticeSession.Start(
            GuitarPracticeSessionId.NewId(),
            UserId,
            GuitarPracticeSourceKind.Playlist,
            null,
            "My Playlist",
            "https://tabs.example/song",
            "Song",
            "Artist",
            StartedOn
        );

        result.IsFailure.Should().BeTrue();
    }

    [Fact]
    public void Finish_MarksSessionCompleted()
    {
        var session = GuitarPracticeSession
            .Start(
                GuitarPracticeSessionId.NewId(),
                UserId,
                GuitarPracticeSourceKind.Favorites,
                null,
                "Favorites",
                "https://tabs.example/song",
                "Song",
                "Artist",
                StartedOn
            )
            .Value;

        var finishedOn = StartedOn.AddMinutes(30);
        var result = session.Finish(DateOnly.FromDateTime(finishedOn), finishedOn, 1800);

        result.IsSuccess.Should().BeTrue();
        session.IsActive.Should().BeFalse();
        session.FinishedOnUtc.Should().Be(finishedOn);
        session.SessionDate.Should().Be(DateOnly.FromDateTime(finishedOn));
        session.DurationSeconds.Should().Be(1800);
    }

    [Fact]
    public void Finish_WhenAlreadyFinished_Fails()
    {
        var session = GuitarPracticeSession
            .Start(
                GuitarPracticeSessionId.NewId(),
                UserId,
                GuitarPracticeSourceKind.Favorites,
                null,
                "Favorites",
                "https://tabs.example/song",
                "Song",
                "Artist",
                StartedOn
            )
            .Value;

        session.Finish(DateOnly.FromDateTime(StartedOn), StartedOn.AddMinutes(10), 600);

        var result = session.Finish(DateOnly.FromDateTime(StartedOn), StartedOn.AddMinutes(20), 700);

        result.IsFailure.Should().BeTrue();
        result.Error.Should().Be(GuitarPracticeSessionErrors.SessionAlreadyFinished);
    }

    [Fact]
    public void UpdateCurrentTab_ReplacesCurrentSong()
    {
        var session = GuitarPracticeSession
            .Start(
                GuitarPracticeSessionId.NewId(),
                UserId,
                GuitarPracticeSourceKind.Playlist,
                GuitarPlaylistId.NewId(),
                "Warmup",
                "https://tabs.example/old",
                "Old Song",
                "Old Artist",
                StartedOn
            )
            .Value;

        var result = session.UpdateCurrentTab(
            " https://tabs.example/new ",
            " New Song ",
            " New Artist ",
            StartedOn.AddMinutes(5)
        );

        result.IsSuccess.Should().BeTrue();
        session.CurrentTabUrl.Should().Be("https://tabs.example/new");
        session.CurrentSongName.Should().Be("New Song");
        session.CurrentArtistName.Should().Be("New Artist");
    }

    [Fact]
    public void UpdateCurrentTab_WhenFinished_Fails()
    {
        var session = GuitarPracticeSession
            .Start(
                GuitarPracticeSessionId.NewId(),
                UserId,
                GuitarPracticeSourceKind.Favorites,
                null,
                "Favorites",
                "https://tabs.example/song",
                "Song",
                "Artist",
                StartedOn
            )
            .Value;

        session.Finish(DateOnly.FromDateTime(StartedOn), StartedOn.AddMinutes(10), 600);

        var result = session.UpdateCurrentTab(
            "https://tabs.example/new",
            "New Song",
            "New Artist",
            StartedOn.AddMinutes(15)
        );

        result.IsFailure.Should().BeTrue();
        result.Error.Should().Be(GuitarPracticeSessionErrors.SessionNotActive);
    }
}
