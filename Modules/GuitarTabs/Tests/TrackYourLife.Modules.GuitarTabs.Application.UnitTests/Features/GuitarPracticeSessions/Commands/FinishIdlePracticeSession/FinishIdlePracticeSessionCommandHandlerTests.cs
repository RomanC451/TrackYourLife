using TrackYourLife.Modules.GuitarTabs.Application.Features.GuitarPracticeSessions.Commands.FinishIdlePracticeSession;
using TrackYourLife.Modules.GuitarTabs.Domain.Features.GuitarPracticeSessions;
using TrackYourLife.SharedLib.Application.Abstraction;
using TrackYourLife.SharedLib.Domain.Ids;

namespace TrackYourLife.Modules.GuitarTabs.Application.UnitTests.Features.GuitarPracticeSessions.Commands.FinishIdlePracticeSession;

public sealed class FinishIdlePracticeSessionCommandHandlerTests
{
    private static readonly UserId UserId = UserId.NewId();
    private static readonly DateTime StartedOn = new(2026, 12, 5, 10, 0, 0, DateTimeKind.Utc);

    private readonly IGuitarPracticeSessionsRepository _repository;
    private readonly IUserIdentifierProvider _userIdentifierProvider;
    private readonly IDateTimeProvider _dateTimeProvider;
    private readonly FinishIdlePracticeSessionCommandHandler _handler;

    public FinishIdlePracticeSessionCommandHandlerTests()
    {
        _repository = Substitute.For<IGuitarPracticeSessionsRepository>();
        _userIdentifierProvider = Substitute.For<IUserIdentifierProvider>();
        _dateTimeProvider = Substitute.For<IDateTimeProvider>();
        _userIdentifierProvider.UserId.Returns(UserId);
        _handler = new FinishIdlePracticeSessionCommandHandler(
            _repository,
            _userIdentifierProvider,
            _dateTimeProvider
        );
    }

    [Fact]
    public async Task Handle_WhenNoActiveSession_SucceedsWithoutUpdate()
    {
        _dateTimeProvider.UtcNow.Returns(StartedOn);
        _repository
            .GetActiveByUserIdAsync(UserId, Arg.Any<CancellationToken>())
            .Returns((GuitarPracticeSession?)null);

        var result = await _handler.Handle(
            new FinishIdlePracticeSessionCommand(),
            CancellationToken.None
        );

        result.IsSuccess.Should().BeTrue();
        _repository.DidNotReceive().Update(Arg.Any<GuitarPracticeSession>());
    }

    [Fact]
    public async Task Handle_WhenSessionIsStillActive_LeavesItRunning()
    {
        var session = CreateSession();
        _dateTimeProvider.UtcNow.Returns(StartedOn.AddMinutes(2));
        _repository.GetActiveByUserIdAsync(UserId, Arg.Any<CancellationToken>()).Returns(session);

        var result = await _handler.Handle(
            new FinishIdlePracticeSessionCommand(),
            CancellationToken.None
        );

        result.IsSuccess.Should().BeTrue();
        session.IsActive.Should().BeTrue();
        session.IsRunning.Should().BeTrue();
        _repository.DidNotReceive().Update(Arg.Any<GuitarPracticeSession>());
    }

    [Fact]
    public async Task Handle_WhenIdleExpired_FinishesAndUpdates()
    {
        var session = CreateSession();
        session.Pause(StartedOn.AddMinutes(1));
        var idleOn = StartedOn.AddMinutes(1 + GuitarPracticeSession.IdleFinishMinutes);
        _dateTimeProvider.UtcNow.Returns(idleOn);
        _repository.GetActiveByUserIdAsync(UserId, Arg.Any<CancellationToken>()).Returns(session);

        var result = await _handler.Handle(
            new FinishIdlePracticeSessionCommand(),
            CancellationToken.None
        );

        result.IsSuccess.Should().BeTrue();
        session.IsActive.Should().BeFalse();
        session.DurationSeconds.Should().Be(60);
        _repository.Received(1).Update(session);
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
