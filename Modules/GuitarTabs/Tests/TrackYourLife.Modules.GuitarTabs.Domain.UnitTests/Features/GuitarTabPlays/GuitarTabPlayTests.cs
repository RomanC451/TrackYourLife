using TrackYourLife.Modules.GuitarTabs.Domain.Features.GuitarPracticeSessions;
using TrackYourLife.Modules.GuitarTabs.Domain.Features.GuitarTabPlays;
using TrackYourLife.SharedLib.Domain.Ids;

namespace TrackYourLife.Modules.GuitarTabs.Domain.UnitTests.Features.GuitarTabPlays;

public sealed class GuitarTabPlayTests
{
    private static readonly UserId UserId = UserId.NewId();
    private static readonly DateTime StartedOn = new(2026, 12, 5, 11, 0, 0, DateTimeKind.Utc);

    [Fact]
    public void Start_StoresTrimmedTabDetails()
    {
        var id = GuitarTabPlayId.NewId();
        var practiceSessionId = GuitarPracticeSessionId.NewId();

        var result = GuitarTabPlay.Start(
            id,
            UserId,
            " https://tabs.example/song ",
            " Song ",
            " Artist ",
            practiceSessionId,
            StartedOn
        );

        result.IsSuccess.Should().BeTrue();
        result.Value.Id.Should().Be(id);
        result.Value.TabUrl.Should().Be("https://tabs.example/song");
        result.Value.SongName.Should().Be("Song");
        result.Value.ArtistName.Should().Be("Artist");
        result.Value.PracticeSessionId.Should().Be(practiceSessionId);
        result.Value.EndedOnUtc.Should().BeNull();
    }

    [Fact]
    public void End_SetsEndedOnAndDuration()
    {
        var play = GuitarTabPlay
            .Start(
                GuitarTabPlayId.NewId(),
                UserId,
                "https://tabs.example/song",
                "Song",
                "Artist",
                null,
                StartedOn
            )
            .Value;

        var endedOn = StartedOn.AddMinutes(4);
        var result = play.End(endedOn, 240);

        result.IsSuccess.Should().BeTrue();
        play.EndedOnUtc.Should().Be(endedOn);
        play.DurationSeconds.Should().Be(240);
    }

    [Fact]
    public void End_WhenAlreadyEnded_Fails()
    {
        var play = GuitarTabPlay
            .Start(
                GuitarTabPlayId.NewId(),
                UserId,
                "https://tabs.example/song",
                "Song",
                "Artist",
                null,
                StartedOn
            )
            .Value;

        play.End(StartedOn.AddMinutes(2), 120);

        var result = play.End(StartedOn.AddMinutes(3), 130);

        result.IsFailure.Should().BeTrue();
        result.Error.Should().Be(GuitarTabPlayErrors.AlreadyEnded);
    }

    [Theory]
    [InlineData("")]
    [InlineData("   ")]
    public void Start_WithEmptyTabUrl_Fails(string tabUrl)
    {
        var result = GuitarTabPlay.Start(
            GuitarTabPlayId.NewId(),
            UserId,
            tabUrl,
            "Song",
            "Artist",
            null,
            StartedOn
        );

        result.IsFailure.Should().BeTrue();
    }
}
