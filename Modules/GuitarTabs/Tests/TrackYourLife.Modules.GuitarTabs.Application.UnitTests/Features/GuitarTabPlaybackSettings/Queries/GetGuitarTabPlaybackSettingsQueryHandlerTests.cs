using TrackYourLife.Modules.GuitarTabs.Application.Features.GuitarTabPlaybackSettings.Queries.GetGuitarTabPlaybackSettings;
using TrackYourLife.Modules.GuitarTabs.Domain.Features.GuitarTabDevices;
using TrackYourLife.Modules.GuitarTabs.Domain.Features.GuitarTabPlaybackSettings;
using TrackYourLife.SharedLib.Application.Abstraction;
using TrackYourLife.SharedLib.Domain.Ids;

namespace TrackYourLife.Modules.GuitarTabs.Application.UnitTests.Features.GuitarTabPlaybackSettings.Queries;

public sealed class GetGuitarTabPlaybackSettingsQueryHandlerTests
{
    private const string TabUrl =
        "https://tabs.ultimate-guitar.com/tab/bosquito/viu-chords-5059138";

    private readonly IUserIdentifierProvider _userIdentifierProvider;
    private readonly IGuitarTabPlaybackSettingsQuery _query;
    private readonly GetGuitarTabPlaybackSettingsQueryHandler _handler;

    public GetGuitarTabPlaybackSettingsQueryHandlerTests()
    {
        _userIdentifierProvider = Substitute.For<IUserIdentifierProvider>();
        _query = Substitute.For<IGuitarTabPlaybackSettingsQuery>();
        _handler = new GetGuitarTabPlaybackSettingsQueryHandler(
            _userIdentifierProvider,
            _query
        );
    }

    [Fact]
    public async Task Handle_WhenNoSettingsExist_ReturnsDefaults()
    {
        var userId = UserId.NewId();
        var deviceId = Guid.NewGuid();
        _userIdentifierProvider.UserId.Returns(userId);
        _query
            .GetByUserDeviceAndUrlAsync(
                userId,
                Arg.Any<GuitarTabDeviceId>(),
                TabUrl,
                Arg.Any<CancellationToken>()
            )
            .Returns((GuitarTabPlaybackSettingReadModel?)null);

        var result = await _handler.Handle(
            new GetGuitarTabPlaybackSettingsQuery(deviceId, TabUrl),
            CancellationToken.None
        );

        result.IsSuccess.Should().BeTrue();
        result.Value.Speed.Should().Be(GuitarTabPlaybackSetting.DefaultSpeed);
        result.Value.Semitones.Should().Be(GuitarTabPlaybackSetting.DefaultSemitones);
        result.Value.UseFlats.Should().Be(GuitarTabPlaybackSetting.DefaultUseFlats);
        result.Value.Autoscroll.Should().Be(GuitarTabPlaybackSetting.DefaultAutoscroll);
        result.Value.SyncVideo.Should().Be(GuitarTabPlaybackSetting.DefaultSyncVideo);
        result.Value.TabUrl.Should().Be(TabUrl);
    }

    [Fact]
    public async Task Handle_WhenSettingsExist_ReturnsStoredValues()
    {
        var userId = UserId.NewId();
        var deviceId = GuitarTabDeviceId.NewId();
        _userIdentifierProvider.UserId.Returns(userId);
        _query
            .GetByUserDeviceAndUrlAsync(
                userId,
                Arg.Is<GuitarTabDeviceId>(id => id.Value == deviceId.Value),
                TabUrl,
                Arg.Any<CancellationToken>()
            )
            .Returns(
                new GuitarTabPlaybackSettingReadModel(
                    GuitarTabPlaybackSettingId.NewId(),
                    userId,
                    deviceId,
                    TabUrl,
                    1.2m,
                    -1,
                    true,
                    false,
                    false,
                    DateTime.UtcNow,
                    null
                )
            );

        var result = await _handler.Handle(
            new GetGuitarTabPlaybackSettingsQuery(deviceId.Value, TabUrl),
            CancellationToken.None
        );

        result.IsSuccess.Should().BeTrue();
        result.Value.Speed.Should().Be(1.2m);
        result.Value.Semitones.Should().Be(-1);
        result.Value.UseFlats.Should().BeTrue();
        result.Value.Autoscroll.Should().BeFalse();
        result.Value.SyncVideo.Should().BeFalse();
    }
}
