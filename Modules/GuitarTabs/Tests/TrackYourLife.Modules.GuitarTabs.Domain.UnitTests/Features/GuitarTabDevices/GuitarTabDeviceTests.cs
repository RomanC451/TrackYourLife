using TrackYourLife.Modules.GuitarTabs.Domain.Features.GuitarTabDevices;
using TrackYourLife.SharedLib.Domain.Ids;

namespace TrackYourLife.Modules.GuitarTabs.Domain.UnitTests.Features.GuitarTabDevices;

public sealed class GuitarTabDeviceTests
{
    private static readonly UserId UserId = UserId.NewId();
    private static readonly DateTime CreatedOn = new(2026, 11, 1, 12, 0, 0, DateTimeKind.Utc);

    [Fact]
    public void Create_WithTheRefreshTokenDeviceId_StoresThatIdAndName()
    {
        var deviceId = GuitarTabDeviceId.NewId();

        var result = GuitarTabDevice.Create(deviceId, UserId, "  Laptop  ", CreatedOn);

        result.IsSuccess.Should().BeTrue();
        result.Value.Id.Should().Be(deviceId);
        result.Value.Name.Should().Be("Laptop");
    }

    [Theory]
    [InlineData("")]
    [InlineData("   ")]
    public void Create_WithEmptyName_Fails(string name)
    {
        var result = GuitarTabDevice.Create(
            GuitarTabDeviceId.NewId(),
            UserId,
            name,
            CreatedOn
        );

        result.IsFailure.Should().BeTrue();
    }
}
