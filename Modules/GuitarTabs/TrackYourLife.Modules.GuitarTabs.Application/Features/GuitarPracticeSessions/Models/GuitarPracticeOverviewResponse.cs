namespace TrackYourLife.Modules.GuitarTabs.Application.Features.GuitarPracticeSessions.Models;

public sealed record GuitarPracticeOverviewResponse(
    int TotalSessions,
    long TotalDurationSeconds,
    bool HasActiveSession
);
