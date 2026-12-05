using TrackYourLife.Modules.GuitarTabs.Domain.Features.GuitarPracticeSessions;
using TrackYourLife.SharedLib.Domain.Ids;
using TrackYourLife.SharedLib.Domain.Primitives;

namespace TrackYourLife.Modules.GuitarTabs.Domain.Features.GuitarTabPlays;

public sealed record GuitarTabPlayReadModel(
    GuitarTabPlayId Id,
    UserId UserId,
    string TabUrl,
    string SongName,
    string ArtistName,
    GuitarPracticeSessionId? PracticeSessionId,
    DateTime StartedOnUtc,
    DateTime? EndedOnUtc,
    int? DurationSeconds,
    DateTime CreatedOnUtc,
    DateTime? ModifiedOnUtc
) : IReadModel<GuitarTabPlayId>;
