using TrackYourLife.Modules.GuitarTabs.Application.Features.GuitarPracticeSessions.Commands.PausePracticeSession;
using TrackYourLife.Modules.GuitarTabs.Domain.Features.GuitarPracticeSessions;
using TrackYourLife.SharedLib.Application.Abstraction;
using TrackYourLife.SharedLib.Domain.Ids;

namespace TrackYourLife.Modules.GuitarTabs.Application.UnitTests.Features.GuitarPracticeSessions.Commands.PausePracticeSession;

public sealed class PausePracticeSessionCommandHandlerTests
{
    private static readonly UserId UserId = UserId.NewId();
    private static readonly DateTime StartedOn = new(2026, 12, 5, 10, 0, 0, DateTimeKind.Utc);

    private readonly IGuitarPracticeSessionsRepository _repository;
    private readonly IUserIdentifierProvider _userIdentifierProvider;
    private readonly IDateTimeProvider _dateTimeProvider;
    private readonly PausePracticeSessionCommandHandler _handler;

    public PausePracticeSessionCommandHandlerTests()
    {
        _repository = Substitute.For<IGuitarPracticeSessionsRepository>();
        _userIdentifierProvider = Substitute.For<IUserIdentifierProvider>();
        _dateTimeProvider = Substitute.For<IDateTimeProvider>();
        _userIdentifierProvider.UserId.Returns(UserId);
        _dateTimeProvider.UtcNow.Returns(StartedOn.AddMinutes(2));
        _handler = new PausePracticeSessionCommandHandler(
            _repository,
            _userIdentifierProvider,
            _dateTimeProvider
        );
    }

    [Fact]
    public async Task Handle_PausesRunningSession()
    {
        var session = CreateSession();
        _repository.GetByIdAsync(session.Id, Arg.Any<CancellationToken>()).Returns(session);

        var result = await _handler.Handle(
            new PausePracticeSessionCommand(session.Id),
            CancellationToken.None
        );

        result.IsSuccess.Should().BeTrue();
        result.Value.IsRunning.Should().BeFalse();
        result.Value.AccumulatedSeconds.Should().Be(120);
        result.Value.ServerDurationSeconds.Should().Be(120);
        result.Value.PausedOnUtc.Should().Be(StartedOn.AddMinutes(2));
        session.IsRunning.Should().BeFalse();
        _repository.Received(1).Update(session);
    }

    [Fact]
    public async Task Handle_WhenNotFound_Fails()
    {
        var id = GuitarPracticeSessionId.NewId();
        _repository
            .GetByIdAsync(id, Arg.Any<CancellationToken>())
            .Returns((GuitarPracticeSession?)null);

        var result = await _handler.Handle(
            new PausePracticeSessionCommand(id),
            CancellationToken.None
        );

        result.IsFailure.Should().BeTrue();
        result.Error.Should().Be(GuitarPracticeSessionErrors.NotFound(id));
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
