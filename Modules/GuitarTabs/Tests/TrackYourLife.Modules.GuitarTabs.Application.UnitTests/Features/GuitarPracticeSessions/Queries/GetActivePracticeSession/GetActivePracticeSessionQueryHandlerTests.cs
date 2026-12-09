using TrackYourLife.Modules.GuitarTabs.Application.Features.GuitarPracticeSessions.Queries.GetActivePracticeSession;
using TrackYourLife.Modules.GuitarTabs.Domain.Features.GuitarPracticeSessions;
using TrackYourLife.SharedLib.Application.Abstraction;
using TrackYourLife.SharedLib.Domain.Ids;

namespace TrackYourLife.Modules.GuitarTabs.Application.UnitTests.Features.GuitarPracticeSessions.Queries.GetActivePracticeSession;

public sealed class GetActivePracticeSessionQueryHandlerTests
{
    private static readonly UserId UserId = UserId.NewId();
    private static readonly DateTime StartedOn = new(2026, 12, 5, 10, 0, 0, DateTimeKind.Utc);

    private readonly IGuitarPracticeSessionsRepository _repository;
    private readonly IUserIdentifierProvider _userIdentifierProvider;
    private readonly IDateTimeProvider _dateTimeProvider;
    private readonly GetActivePracticeSessionQueryHandler _handler;

    public GetActivePracticeSessionQueryHandlerTests()
    {
        _repository = Substitute.For<IGuitarPracticeSessionsRepository>();
        _userIdentifierProvider = Substitute.For<IUserIdentifierProvider>();
        _dateTimeProvider = Substitute.For<IDateTimeProvider>();
        _userIdentifierProvider.UserId.Returns(UserId);
        _handler = new GetActivePracticeSessionQueryHandler(
            _repository,
            _userIdentifierProvider,
            _dateTimeProvider
        );
    }

    [Fact]
    public async Task Handle_ReturnsActiveSessionWithServerDuration()
    {
        var session = CreateSession();
        var now = StartedOn.AddMinutes(2);
        _dateTimeProvider.UtcNow.Returns(now);
        _repository.GetActiveByUserIdAsync(UserId, Arg.Any<CancellationToken>()).Returns(session);

        var result = await _handler.Handle(
            new GetActivePracticeSessionQuery(),
            CancellationToken.None
        );

        result.IsSuccess.Should().BeTrue();
        result.Value.Should().NotBeNull();
        result.Value!.IsRunning.Should().BeTrue();
        result.Value.ServerDurationSeconds.Should().Be(120);
        result.Value.AccumulatedSeconds.Should().Be(0);
        _repository.DidNotReceive().Update(Arg.Any<GuitarPracticeSession>());
    }

    [Fact]
    public async Task Handle_WhenIdleExpired_FinishesAndReturnsNull()
    {
        var session = CreateSession();
        session.Pause(StartedOn.AddMinutes(1));
        var idleOn = StartedOn.AddMinutes(1 + GuitarPracticeSession.IdleFinishMinutes);
        _dateTimeProvider.UtcNow.Returns(idleOn);
        _repository.GetActiveByUserIdAsync(UserId, Arg.Any<CancellationToken>()).Returns(session);

        var result = await _handler.Handle(
            new GetActivePracticeSessionQuery(),
            CancellationToken.None
        );

        result.IsSuccess.Should().BeTrue();
        result.Value.Should().BeNull();
        session.IsActive.Should().BeFalse();
        session.DurationSeconds.Should().Be(60);
        _repository.Received(1).Update(session);
    }

    [Fact]
    public async Task Handle_WhenNoActiveSession_ReturnsNull()
    {
        _dateTimeProvider.UtcNow.Returns(StartedOn);
        _repository
            .GetActiveByUserIdAsync(UserId, Arg.Any<CancellationToken>())
            .Returns((GuitarPracticeSession?)null);

        var result = await _handler.Handle(
            new GetActivePracticeSessionQuery(),
            CancellationToken.None
        );

        result.IsSuccess.Should().BeTrue();
        result.Value.Should().BeNull();
    }

    private static GuitarPracticeSession CreateSession() =>
        GuitarPracticeSession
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
}
