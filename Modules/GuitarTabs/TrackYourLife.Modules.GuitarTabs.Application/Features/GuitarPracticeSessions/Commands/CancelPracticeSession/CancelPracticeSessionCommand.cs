using TrackYourLife.Modules.GuitarTabs.Domain.Features.GuitarPracticeSessions;

namespace TrackYourLife.Modules.GuitarTabs.Application.Features.GuitarPracticeSessions.Commands.CancelPracticeSession;

public sealed record CancelPracticeSessionCommand(GuitarPracticeSessionId Id) : ICommand;
