using TrackYourLife.Modules.GuitarTabs.Application.Features.GuitarPracticeSessions.Models;
using TrackYourLife.Modules.GuitarTabs.Domain.Features.GuitarPracticeSessions;

namespace TrackYourLife.Modules.GuitarTabs.Application.Features.GuitarPracticeSessions.Commands.HeartbeatPracticeSession;

public sealed record HeartbeatPracticeSessionCommand(GuitarPracticeSessionId Id)
    : ICommand<GuitarPracticeSessionResponse>;
