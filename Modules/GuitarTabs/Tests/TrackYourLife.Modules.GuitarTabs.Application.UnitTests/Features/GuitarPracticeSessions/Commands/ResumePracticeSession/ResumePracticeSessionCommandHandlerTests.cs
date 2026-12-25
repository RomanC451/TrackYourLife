using TrackYourLife.Modules.GuitarTabs.Application.Features.GuitarPracticeSessions.Commands.ResumePracticeSession;
using TrackYourLife.Modules.GuitarTabs.Domain.Features.GuitarPracticeSessions;
using TrackYourLife.SharedLib.Application.Abstraction;
using TrackYourLife.SharedLib.Domain.Ids;

namespace TrackYourLife.Modules.GuitarTabs.Application.UnitTests.Features.GuitarPracticeSessions.Commands.ResumePracticeSession;

public sealed class ResumePracticeSessionCommandHandlerTests
{
    private static readonly UserId UserId = UserId.NewId();
    private static readonly DateTime StartedOn = new(2026, 12, 5, 10, 0, 0, DateTimeKind.Utc);

    private readonly IGuitarPracticeSessionsRepository _repository;
    private readonly IUserIdentifierProvider _userIdentifierProvider;
    private readonly IDateTimeProvider _dateTimeProvider;
    private readonly ResumePracticeSessionCommandHandler _handler;

    public ResumePracticeSessionCommandHandlerTests()
    {
        _repository = Substitute.For<IGuitarPracticeSessionsRepository>();
        _userIdentifierProvider = Substitute.For<IUserIdentifierProvider>();
        _dateTimeProvider = Substitute.For<IDateTimeProvider>();
        _userIdentifierProvider.UserId.Returns(UserId);
        _handler = new ResumePracticeSessionCommandHandler(
            _repository,
            _userIdentifierProvider,
            _dateTimeProvider
        );
    }

    [Fact]
    public async Task Handle_ResumesPausedSession()
    {
        var session = CreateSession();
        session.Pause(StartedOn.AddMinutes(1));
        var resumeOn = StartedOn.AddMinutes(3);
        _dateTimeProvider.UtcNow.Returns(resumeOn);
        _repository.GetByIdAsync(session.Id, Arg.Any<CancellationToken>()).Returns(session);

        var result = await _handler.Handle(
            new ResumePracticeSessionCommand(session.Id),
            CancellationToken.None
        );

        result.IsSuccess.Should().BeTrue();
        result.Value.IsRunning.Should().BeTrue();
        result.Value.AccumulatedSeconds.Should().Be(60);
        result.Value.PausedOnUtc.Should().BeNull();
        session.RunningSinceUtc.Should().Be(resumeOn);
        _repository.Received(1).Update(session);
    }

    [Fact]
    public async Task Handle_WhenIdleExpired_FinishesAndFails()
    {
        var session = CreateSession();
        session.Pause(StartedOn.AddMinutes(1));
        var idleOn = StartedOn.AddMinutes(1 + GuitarPracticeSession.IdleFinishMinutes);
        _dateTimeProvider.UtcNow.Returns(idleOn);
        _repository.GetByIdAsync(session.Id, Arg.Any<CancellationToken>()).Returns(session);

        var result = await _handler.Handle(
            new ResumePracticeSessionCommand(session.Id),
            CancellationToken.None
        );

        result.IsFailure.Should().BeTrue();
        result.Error.Should().Be(GuitarPracticeSessionErrors.SessionNotActive);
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
