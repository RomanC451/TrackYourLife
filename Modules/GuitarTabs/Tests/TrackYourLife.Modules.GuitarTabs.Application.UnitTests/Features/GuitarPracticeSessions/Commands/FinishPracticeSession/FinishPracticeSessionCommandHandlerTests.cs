using TrackYourLife.Modules.GuitarTabs.Application.Features.GuitarPracticeSessions.Commands.FinishPracticeSession;
using TrackYourLife.Modules.GuitarTabs.Domain.Features.GuitarPracticeSessions;
using TrackYourLife.SharedLib.Application.Abstraction;
using TrackYourLife.SharedLib.Domain.Ids;

namespace TrackYourLife.Modules.GuitarTabs.Application.UnitTests.Features.GuitarPracticeSessions.Commands.FinishPracticeSession;

public sealed class FinishPracticeSessionCommandHandlerTests
{
    private static readonly UserId UserId = UserId.NewId();
    private static readonly DateTime StartedOn = new(2026, 12, 5, 10, 0, 0, DateTimeKind.Utc);

    private readonly IGuitarPracticeSessionsRepository _repository;
    private readonly IUserIdentifierProvider _userIdentifierProvider;
    private readonly IDateTimeProvider _dateTimeProvider;
    private readonly FinishPracticeSessionCommandHandler _handler;

    public FinishPracticeSessionCommandHandlerTests()
    {
        _repository = Substitute.For<IGuitarPracticeSessionsRepository>();
        _userIdentifierProvider = Substitute.For<IUserIdentifierProvider>();
        _dateTimeProvider = Substitute.For<IDateTimeProvider>();
        _userIdentifierProvider.UserId.Returns(UserId);
        _handler = new FinishPracticeSessionCommandHandler(
            _repository,
            _userIdentifierProvider,
            _dateTimeProvider
        );
    }

    [Fact]
    public async Task Handle_UsesServerResolvedDuration_IgnoringClientValue()
    {
        var session = CreateSession();
        session.Pause(StartedOn.AddMinutes(5));
        var finishedOn = StartedOn.AddMinutes(6);
        _dateTimeProvider.UtcNow.Returns(finishedOn);
        _repository.GetByIdAsync(session.Id, Arg.Any<CancellationToken>()).Returns(session);

        var result = await _handler.Handle(
            new FinishPracticeSessionCommand(session.Id, DurationSeconds: 9999, SessionDate: null),
            CancellationToken.None
        );

        result.IsSuccess.Should().BeTrue();
        session.DurationSeconds.Should().Be(300);
        session.IsActive.Should().BeFalse();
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
