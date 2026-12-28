using TrackYourLife.Modules.GuitarTabs.Application.Features.GuitarPracticeSessions.Queries.GetActivePracticeSession;
using TrackYourLife.Modules.GuitarTabs.Domain.Features.GuitarPracticeSessions;
using TrackYourLife.SharedLib.Application.Abstraction;
using TrackYourLife.SharedLib.Domain.Ids;

namespace TrackYourLife.Modules.GuitarTabs.Application.UnitTests.Features.GuitarPracticeSessions.Queries.GetActivePracticeSession;

public sealed class GetActivePracticeSessionQueryHandlerTests
{
    private static readonly UserId UserId = UserId.NewId();
    private static readonly DateTime StartedOn = new(2026, 12, 5, 10, 0, 0, DateTimeKind.Utc);

    private readonly IGuitarPracticeSessionsQuery _query;
    private readonly IUserIdentifierProvider _userIdentifierProvider;
    private readonly IDateTimeProvider _dateTimeProvider;
    private readonly GetActivePracticeSessionQueryHandler _handler;

    public GetActivePracticeSessionQueryHandlerTests()
    {
        _query = Substitute.For<IGuitarPracticeSessionsQuery>();
        _userIdentifierProvider = Substitute.For<IUserIdentifierProvider>();
        _dateTimeProvider = Substitute.For<IDateTimeProvider>();
        _userIdentifierProvider.UserId.Returns(UserId);
        _handler = new GetActivePracticeSessionQueryHandler(
            _query,
            _userIdentifierProvider,
            _dateTimeProvider
        );
    }

    [Fact]
    public async Task Handle_ReturnsActiveSessionWithServerDuration()
    {
        var session = CreateReadModel();
        var now = StartedOn.AddMinutes(2);
        _dateTimeProvider.UtcNow.Returns(now);
        _query.GetActiveByUserIdAsync(UserId, Arg.Any<CancellationToken>()).Returns(session);

        var result = await _handler.Handle(
            new GetActivePracticeSessionQuery(),
            CancellationToken.None
        );

        result.IsSuccess.Should().BeTrue();
        result.Value.Should().NotBeNull();
        result.Value!.IsRunning.Should().BeTrue();
        result.Value.ServerDurationSeconds.Should().Be(120);
        result.Value.AccumulatedSeconds.Should().Be(0);
    }

    [Fact]
    public async Task Handle_WhenNoActiveSession_ReturnsNull()
    {
        _dateTimeProvider.UtcNow.Returns(StartedOn);
        _query
            .GetActiveByUserIdAsync(UserId, Arg.Any<CancellationToken>())
            .Returns((GuitarPracticeSessionReadModel?)null);

        var result = await _handler.Handle(
            new GetActivePracticeSessionQuery(),
            CancellationToken.None
        );

        result.IsSuccess.Should().BeTrue();
        result.Value.Should().BeNull();
    }

    private static GuitarPracticeSessionReadModel CreateReadModel() =>
        new(
            GuitarPracticeSessionId.NewId(),
            UserId,
            GuitarPracticeSourceKind.Favorites,
            null,
            "Favorites",
            "https://tabs.example/song",
            "Song",
            "Artist",
            StartedOn,
            null,
            null,
            null,
            0,
            StartedOn,
            StartedOn,
            null,
            StartedOn,
            null
        );
}
