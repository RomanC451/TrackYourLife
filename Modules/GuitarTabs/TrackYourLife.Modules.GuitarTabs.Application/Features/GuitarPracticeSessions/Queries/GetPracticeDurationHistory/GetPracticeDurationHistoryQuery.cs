using TrackYourLife.Modules.GuitarTabs.Application.Features.GuitarPracticeSessions.Models;
using TrackYourLife.Modules.GuitarTabs.Domain.Features.GuitarPracticeSessions;

namespace TrackYourLife.Modules.GuitarTabs.Application.Features.GuitarPracticeSessions.Queries.GetPracticeDurationHistory;

public sealed record GetPracticeDurationHistoryQuery(
    GuitarPracticeOverviewType OverviewType,
    DateOnly StartDate,
    DateOnly EndDate
) : IQuery<IReadOnlyList<GuitarPracticeDurationHistoryItemResponse>>;
