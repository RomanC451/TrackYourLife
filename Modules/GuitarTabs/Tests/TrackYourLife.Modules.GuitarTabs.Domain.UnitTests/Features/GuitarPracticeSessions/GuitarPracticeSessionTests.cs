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
