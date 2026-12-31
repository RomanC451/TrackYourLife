using TrackYourLife.Modules.GuitarTabs.Domain.Features.GuitarTabDevices;
using TrackYourLife.Modules.GuitarTabs.Domain.Features.GuitarTabPlaybackSettings;
using TrackYourLife.SharedLib.Domain.Ids;

namespace TrackYourLife.Modules.GuitarTabs.Domain.UnitTests.Features.GuitarTabPlaybackSettings;

public sealed class GuitarTabPlaybackSettingTests
{
    private static readonly UserId UserId = UserId.NewId();
    private static readonly GuitarTabDeviceId DeviceId = GuitarTabDeviceId.NewId();
    private static readonly DateTime CreatedOn = new(2026, 12, 31, 12, 0, 0, DateTimeKind.Utc);
    private const string TabUrl =
        "https://tabs.ultimate-guitar.com/tab/bosquito/viu-chords-5059138";

    [Fact]
    public void Create_WithValidSettings_StoresTabAndDevice()
    {
        var result = GuitarTabPlaybackSetting.Create(
            GuitarTabPlaybackSettingId.NewId(),
            UserId,
            DeviceId,
            TabUrl,
            0.4m,
            -2,
            true,
            false,
            true,
            CreatedOn
        );

        result.IsSuccess.Should().BeTrue();
        result.Value.UserId.Should().Be(UserId);
        result.Value.DeviceId.Should().Be(DeviceId);
        result.Value.TabUrl.Should().Be(TabUrl);
        result.Value.Speed.Should().Be(0.4m);
        result.Value.Semitones.Should().Be(-2);
        result.Value.UseFlats.Should().BeTrue();
        result.Value.Autoscroll.Should().BeFalse();
        result.Value.SyncVideo.Should().BeTrue();
    }

    [Theory]
    [InlineData(0)]
    [InlineData(20.1)]
    [InlineData(0.25)]
    public void Create_WithSpeedOutsideTheTabSteps_Fails(decimal speed)
    {
        var result = GuitarTabPlaybackSetting.Create(
            GuitarTabPlaybackSettingId.NewId(),
            UserId,
            DeviceId,
            TabUrl,
            speed,
            0,
            false,
            true,
            true,
            CreatedOn
        );

        result.IsFailure.Should().BeTrue();
    }

    [Fact]
    public void UpdateSettings_ReplacesPlaybackValues()
    {
        var setting = GuitarTabPlaybackSetting
            .Create(
                GuitarTabPlaybackSettingId.NewId(),
                UserId,
                DeviceId,
                TabUrl,
                0.2m,
                0,
                false,
                true,
                true,
                CreatedOn
            )
            .Value;

        var result = setting.UpdateSettings(1.5m, 3, true, false, false, CreatedOn.AddMinutes(5));

        result.IsSuccess.Should().BeTrue();
        setting.Speed.Should().Be(1.5m);
        setting.Semitones.Should().Be(3);
        setting.UseFlats.Should().BeTrue();
        setting.Autoscroll.Should().BeFalse();
        setting.SyncVideo.Should().BeFalse();
        setting.TabUrl.Should().Be(TabUrl);
        setting.DeviceId.Should().Be(DeviceId);
    }
}
