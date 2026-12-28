using TrackYourLife.Modules.GuitarTabs.Application.Features.GuitarPracticeSessions.Commands.StartPracticeSession;
using TrackYourLife.Modules.GuitarTabs.Domain.Features.GuitarPracticeSessions;
using TrackYourLife.SharedLib.Application.Abstraction;
using TrackYourLife.SharedLib.Domain.Ids;

namespace TrackYourLife.Modules.GuitarTabs.Application.UnitTests.Features.GuitarPracticeSessions.Commands.StartPracticeSession;

public sealed class StartPracticeSessionCommandHandlerTests
{
    private static readonly UserId UserId = UserId.NewId();
    private static readonly DateTime StartedOn = new(2026, 12, 5, 10, 0, 0, DateTimeKind.Utc);

    private readonly IGuitarPracticeSessionsRepository _repository;
    private readonly IUserIdentifierProvider _userIdentifierProvider;
    private readonly IDateTimeProvider _dateTimeProvider;
    private readonly StartPracticeSessionCommandHandler _handler;

    public StartPracticeSessionCommandHandlerTests()
    {
        _repository = Substitute.For<IGuitarPracticeSessionsRepository>();
        _userIdentifierProvider = Substitute.For<IUserIdentifierProvider>();
        _dateTimeProvider = Substitute.For<IDateTimeProvider>();
        _userIdentifierProvider.UserId.Returns(UserId);
        _dateTimeProvider.UtcNow.Returns(StartedOn);
        _handler = new StartPracticeSessionCommandHandler(
            _repository,
            _userIdentifierProvider,
            _dateTimeProvider
        );
    }

    [Fact]
    public async Task Handle_WhenNoActiveSession_StartsSession()
    {
        _repository
            .GetActiveByUserIdAsync(UserId, Arg.Any<CancellationToken>())
            .Returns((GuitarPracticeSession?)null);

        var result = await _handler.Handle(CreateCommand(), CancellationToken.None);

        result.IsSuccess.Should().BeTrue();
        await _repository
            .Received(1)
            .AddAsync(Arg.Any<GuitarPracticeSession>(), Arg.Any<CancellationToken>());
    }

    [Fact]
    public async Task Handle_WhenActiveSessionExists_ReturnsConflict()
    {
        var session = CreateSession();
        _repository.GetActiveByUserIdAsync(UserId, Arg.Any<CancellationToken>()).Returns(session);

        var result = await _handler.Handle(CreateCommand(), CancellationToken.None);

        result.IsFailure.Should().BeTrue();
        result.Error.Should().Be(GuitarPracticeSessionErrors.ActiveSessionExists);
        await _repository
            .DidNotReceive()
            .AddAsync(Arg.Any<GuitarPracticeSession>(), Arg.Any<CancellationToken>());
    }

    [Fact]
    public async Task Handle_WhenExistingSessionIsIdle_FinishesItAndStartsNewSession()
    {
        var session = CreateSession();
        session.Pause(StartedOn.AddMinutes(1));
        var idleOn = StartedOn.AddMinutes(1 + GuitarPracticeSession.IdleFinishMinutes);
        _dateTimeProvider.UtcNow.Returns(idleOn);
        _repository.GetActiveByUserIdAsync(UserId, Arg.Any<CancellationToken>()).Returns(session);

        var result = await _handler.Handle(CreateCommand(), CancellationToken.None);

        result.IsSuccess.Should().BeTrue();
        session.IsActive.Should().BeFalse();
        _repository.Received(1).Update(session);
        await _repository
            .Received(1)
            .AddAsync(Arg.Any<GuitarPracticeSession>(), Arg.Any<CancellationToken>());
    }

    private static StartPracticeSessionCommand CreateCommand() =>
        new(
            GuitarPracticeSourceKind.Favorites,
            null,
            "Favorites",
            "https://tabs.example/song",
            "Song",
            "Artist"
        );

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
