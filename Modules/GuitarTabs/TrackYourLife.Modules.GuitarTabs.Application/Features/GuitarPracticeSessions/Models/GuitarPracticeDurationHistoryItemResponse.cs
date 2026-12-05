namespace TrackYourLife.Modules.GuitarTabs.Application.Features.GuitarPracticeSessions.Models;

public sealed record GuitarPracticeDurationHistoryItemResponse(
    DateOnly Date,
    double Value,
    DateOnly PeriodStart,
    DateOnly PeriodEnd
);
