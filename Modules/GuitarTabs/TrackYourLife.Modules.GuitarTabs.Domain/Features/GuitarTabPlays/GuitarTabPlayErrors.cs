using TrackYourLife.SharedLib.Domain.Errors;

namespace TrackYourLife.Modules.GuitarTabs.Domain.Features.GuitarTabPlays;

public static class GuitarTabPlayErrors
{
    public static readonly Func<GuitarTabPlayId, Error> NotFound = id =>
        Error.NotFound(id, nameof(GuitarTabPlay));

    public static readonly Func<GuitarTabPlayId, Error> NotOwned = id =>
        Error.NotOwned(id, nameof(GuitarTabPlay));

    public static readonly Error AlreadyEnded = new(
        "GuitarTabPlay.AlreadyEnded",
        "This guitar tab play has already ended.",
        400
    );
}
