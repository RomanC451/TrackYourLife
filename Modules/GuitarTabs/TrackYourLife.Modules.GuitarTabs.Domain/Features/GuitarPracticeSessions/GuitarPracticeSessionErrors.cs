using TrackYourLife.SharedLib.Domain.Errors;

namespace TrackYourLife.Modules.GuitarTabs.Domain.Features.GuitarPracticeSessions;

public static class GuitarPracticeSessionErrors
{
    public static readonly Func<GuitarPracticeSessionId, Error> NotFound = id =>
        Error.NotFound(id, nameof(GuitarPracticeSession));

    public static readonly Func<GuitarPracticeSessionId, Error> NotOwned = id =>
        Error.NotOwned(id, nameof(GuitarPracticeSession));

    public static readonly Error ActiveSessionExists = new(
        "GuitarPracticeSession.ActiveSessionExists",
        "You already have an active guitar practice session.",
        409
    );

    public static readonly Error SessionAlreadyFinished = new(
        "GuitarPracticeSession.AlreadyFinished",
        "This guitar practice session has already been finished.",
        400
    );

    public static readonly Error SessionNotActive = new(
        "GuitarPracticeSession.NotActive",
        "This guitar practice session is not active.",
        400
    );
}
