using TrackYourLife.SharedLib.Domain.Ids;
using TrackYourLife.SharedLib.Domain.Primitives;

namespace TrackYourLife.Modules.GuitarTabs.Domain.Features.GuitarTabDevices;

public sealed record GuitarTabDeviceReadModel(
    GuitarTabDeviceId Id,
    UserId UserId,
    string Name,
    DateTime CreatedOnUtc,
    DateTime? ModifiedOnUtc
) : IReadModel<GuitarTabDeviceId>;
