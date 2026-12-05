using TrackYourLife.Modules.GuitarTabs.Application.Features.GuitarPracticeSessions.Models;

namespace TrackYourLife.Modules.GuitarTabs.Application.Features.GuitarPracticeSessions.Queries.GetPracticeOverview;

public sealed record GetPracticeOverviewQuery(DateOnly StartDate, DateOnly EndDate)
    : IQuery<GuitarPracticeOverviewResponse>;
