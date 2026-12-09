using TrackYourLife.Modules.GuitarTabs.Application.Features.GuitarPracticeSessions.Models;
using TrackYourLife.Modules.GuitarTabs.Domain.Features.GuitarPracticeSessions;

namespace TrackYourLife.Modules.GuitarTabs.Application.Features.GuitarPracticeSessions.Commands.ResumePracticeSession;

public sealed record ResumePracticeSessionCommand(GuitarPracticeSessionId Id)
    : ICommand<GuitarPracticeSessionResponse>;
