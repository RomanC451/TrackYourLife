using FluentValidation;

namespace TrackYourLife.Modules.GuitarTabs.Application.Features.GuitarPracticeSessions.Commands.PausePracticeSession;

internal sealed class PausePracticeSessionCommandValidator
    : AbstractValidator<PausePracticeSessionCommand>
{
    public PausePracticeSessionCommandValidator()
    {
        RuleFor(command => command.Id).NotEmpty();
    }
}
