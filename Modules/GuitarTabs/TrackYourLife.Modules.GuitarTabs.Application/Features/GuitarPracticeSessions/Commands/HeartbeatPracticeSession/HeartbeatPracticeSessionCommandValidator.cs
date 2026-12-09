using FluentValidation;

namespace TrackYourLife.Modules.GuitarTabs.Application.Features.GuitarPracticeSessions.Commands.HeartbeatPracticeSession;

internal sealed class HeartbeatPracticeSessionCommandValidator
    : AbstractValidator<HeartbeatPracticeSessionCommand>
{
    public HeartbeatPracticeSessionCommandValidator()
    {
        RuleFor(command => command.Id).NotEmpty();
    }
}
