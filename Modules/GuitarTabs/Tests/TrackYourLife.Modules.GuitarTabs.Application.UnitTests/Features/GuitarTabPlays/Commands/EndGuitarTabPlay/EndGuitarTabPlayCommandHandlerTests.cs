using TrackYourLife.Modules.GuitarTabs.Application.Features.GuitarTabPlays.Commands.EndGuitarTabPlay;
using TrackYourLife.Modules.GuitarTabs.Domain.Features.GuitarTabPlays;
using TrackYourLife.SharedLib.Application.Abstraction;
using TrackYourLife.SharedLib.Domain.Ids;

namespace TrackYourLife.Modules.GuitarTabs.Application.UnitTests.Features.GuitarTabPlays.Commands.EndGuitarTabPlay;

public sealed class EndGuitarTabPlayCommandHandlerTests
{
    private static readonly UserId UserId = UserId.NewId();
    private static readonly DateTime StartedOn = new(2026, 12, 5, 11, 0, 0, DateTimeKind.Utc);

    private readonly IGuitarTabPlaysRepository _repository;
    private readonly IUserIdentifierProvider _userIdentifierProvider;
    private readonly IDateTimeProvider _dateTimeProvider;
    private readonly EndGuitarTabPlayCommandHandler _handler;

    public EndGuitarTabPlayCommandHandlerTests()
    {
        _repository = Substitute.For<IGuitarTabPlaysRepository>();
        _userIdentifierProvider = Substitute.For<IUserIdentifierProvider>();
        _dateTimeProvider = Substitute.For<IDateTimeProvider>();
        _userIdentifierProvider.UserId.Returns(UserId);
        _dateTimeProvider.UtcNow.Returns(StartedOn.AddMinutes(2));
        _handler = new EndGuitarTabPlayCommandHandler(
            _repository,
            _userIdentifierProvider,
            _dateTimeProvider
        );
    }

    [Fact]
    public async Task Handle_WhenDurationBelowMinimum_RemovesPlay()
    {
        var play = CreatePlay();
        _repository.GetByIdAsync(play.Id, Arg.Any<CancellationToken>()).Returns(play);

        var result = await _handler.Handle(
            new EndGuitarTabPlayCommand(play.Id, GuitarTabPlay.MinCountedDurationSeconds - 1),
            CancellationToken.None
        );

        result.IsSuccess.Should().BeTrue();
        _repository.Received(1).Remove(play);
        _repository.DidNotReceive().Update(Arg.Any<GuitarTabPlay>());
        play.EndedOnUtc.Should().BeNull();
    }

    [Fact]
    public async Task Handle_WhenDurationMeetsMinimum_EndsPlay()
    {
        var play = CreatePlay();
        _repository.GetByIdAsync(play.Id, Arg.Any<CancellationToken>()).Returns(play);

        var result = await _handler.Handle(
            new EndGuitarTabPlayCommand(play.Id, GuitarTabPlay.MinCountedDurationSeconds),
            CancellationToken.None
        );

        result.IsSuccess.Should().BeTrue();
        _repository.Received(1).Update(play);
        _repository.DidNotReceive().Remove(Arg.Any<GuitarTabPlay>());
        play.DurationSeconds.Should().Be(GuitarTabPlay.MinCountedDurationSeconds);
        play.EndedOnUtc.Should().Be(StartedOn.AddMinutes(2));
    }

    private static GuitarTabPlay CreatePlay() =>
        GuitarTabPlay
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
}
