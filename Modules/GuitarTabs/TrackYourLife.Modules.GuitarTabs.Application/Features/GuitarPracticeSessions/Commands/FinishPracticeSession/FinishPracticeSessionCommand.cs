using TrackYourLife.Modules.GuitarTabs.Domain.Features.GuitarPracticeSessions;

namespace TrackYourLife.Modules.GuitarTabs.Application.Features.GuitarPracticeSessions.Commands.FinishPracticeSession;

public sealed record FinishPracticeSessionCommand(
    GuitarPracticeSessionId Id,
    int? DurationSeconds,
    DateOnly? SessionDate
) : ICommand;
