using TrackYourLife.Modules.GuitarTabs.Application.Features.GuitarPracticeSessions.Models;

namespace TrackYourLife.Modules.GuitarTabs.Application.Features.GuitarPracticeSessions.Queries.GetPracticeSessionHistory;

public sealed record GetPracticeSessionHistoryQuery
    : IQuery<IReadOnlyList<GuitarPracticeSessionResponse>>;
