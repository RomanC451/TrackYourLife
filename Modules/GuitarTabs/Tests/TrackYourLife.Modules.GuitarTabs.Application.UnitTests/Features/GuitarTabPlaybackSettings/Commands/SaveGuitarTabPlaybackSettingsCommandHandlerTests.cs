using TrackYourLife.Modules.GuitarTabs.Application.Features.GuitarTabPlaybackSettings.Commands.SaveGuitarTabPlaybackSettings;
using TrackYourLife.Modules.GuitarTabs.Domain.Features.GuitarTabDevices;
using TrackYourLife.Modules.GuitarTabs.Domain.Features.GuitarTabPlaybackSettings;
using TrackYourLife.SharedLib.Application.Abstraction;
using TrackYourLife.SharedLib.Domain.Ids;

namespace TrackYourLife.Modules.GuitarTabs.Application.UnitTests.Features.GuitarTabPlaybackSettings.Commands;

public sealed class SaveGuitarTabPlaybackSettingsCommandHandlerTests
{
    private const string TabUrl =
        "https://tabs.ultimate-guitar.com/tab/bosquito/viu-chords-5059138";

    private readonly IUserIdentifierProvider _userIdentifierProvider;
    private readonly IGuitarTabPlaybackSettingsRepository _repository;
    private readonly IDateTimeProvider _dateTimeProvider;
    private readonly SaveGuitarTabPlaybackSettingsCommandHandler _handler;

    public SaveGuitarTabPlaybackSettingsCommandHandlerTests()
    {
        _userIdentifierProvider = Substitute.For<IUserIdentifierProvider>();
        _repository = Substitute.For<IGuitarTabPlaybackSettingsRepository>();
        _dateTimeProvider = Substitute.For<IDateTimeProvider>();
        _handler = new SaveGuitarTabPlaybackSettingsCommandHandler(
            _userIdentifierProvider,
            _repository,
            _dateTimeProvider
        );
    }

    [Fact]
    public async Task Handle_WhenNoRowExists_AddsSettingsForThatTabAndDevice()
    {
        var userId = UserId.NewId();
        var deviceId = Guid.NewGuid();
        var utc = new DateTime(2026, 12, 31, 12, 0, 0, DateTimeKind.Utc);
        _userIdentifierProvider.UserId.Returns(userId);
        _dateTimeProvider.UtcNow.Returns(utc);
        _repository
            .GetByUserDeviceAndUrlAsync(
                userId,
                Arg.Any<GuitarTabDeviceId>(),
                TabUrl,
                Arg.Any<CancellationToken>()
            )
            .Returns((GuitarTabPlaybackSetting?)null);

        var result = await _handler.Handle(
            new SaveGuitarTabPlaybackSettingsCommand(
                deviceId,
                TabUrl,
                0.8m,
                2,
                true,
                false,
                true
            ),
            CancellationToken.None
        );

        result.IsSuccess.Should().BeTrue();
        await _repository
            .Received(1)
            .AddAsync(
                Arg.Is<GuitarTabPlaybackSetting>(setting =>
                    setting.UserId == userId
                    && setting.DeviceId.Value == deviceId
                    && setting.TabUrl == TabUrl
                    && setting.Speed == 0.8m
                    && setting.Semitones == 2
                    && setting.UseFlats
                    && !setting.Autoscroll
                    && setting.SyncVideo
                ),
                Arg.Any<CancellationToken>()
            );
    }

    [Fact]
    public async Task Handle_WhenRowExists_UpdatesOnlyThatTabAndDevice()
    {
        var userId = UserId.NewId();
        var deviceId = GuitarTabDeviceId.NewId();
        var utc = new DateTime(2026, 12, 31, 12, 0, 0, DateTimeKind.Utc);
        var existing = GuitarTabPlaybackSetting
            .Create(
                GuitarTabPlaybackSettingId.NewId(),
                userId,
                deviceId,
                TabUrl,
                0.2m,
                0,
                false,
                true,
                true,
                utc
            )
            .Value;
        _userIdentifierProvider.UserId.Returns(userId);
        _dateTimeProvider.UtcNow.Returns(utc.AddMinutes(1));
        _repository
            .GetByUserDeviceAndUrlAsync(
                userId,
                Arg.Is<GuitarTabDeviceId>(id => id.Value == deviceId.Value),
                TabUrl,
                Arg.Any<CancellationToken>()
            )
            .Returns(existing);

        var result = await _handler.Handle(
            new SaveGuitarTabPlaybackSettingsCommand(
                deviceId.Value,
                TabUrl,
                1.1m,
                -3,
                true,
                false,
                false
            ),
            CancellationToken.None
        );

        result.IsSuccess.Should().BeTrue();
        existing.Speed.Should().Be(1.1m);
        existing.Semitones.Should().Be(-3);
        existing.UseFlats.Should().BeTrue();
        existing.Autoscroll.Should().BeFalse();
        existing.SyncVideo.Should().BeFalse();
        _repository.Received(1).Update(existing);
        await _repository
            .DidNotReceive()
            .AddAsync(Arg.Any<GuitarTabPlaybackSetting>(), Arg.Any<CancellationToken>());
    }
}
