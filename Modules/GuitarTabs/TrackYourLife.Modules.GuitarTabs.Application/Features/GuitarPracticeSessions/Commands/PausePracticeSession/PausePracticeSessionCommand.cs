using TrackYourLife.Modules.GuitarTabs.Application.Features.GuitarPracticeSessions.Models;
using TrackYourLife.Modules.GuitarTabs.Domain.Features.GuitarPracticeSessions;

namespace TrackYourLife.Modules.GuitarTabs.Application.Features.GuitarPracticeSessions.Commands.PausePracticeSession;

public sealed record PausePracticeSessionCommand(GuitarPracticeSessionId Id)
    : ICommand<GuitarPracticeSessionResponse>;
