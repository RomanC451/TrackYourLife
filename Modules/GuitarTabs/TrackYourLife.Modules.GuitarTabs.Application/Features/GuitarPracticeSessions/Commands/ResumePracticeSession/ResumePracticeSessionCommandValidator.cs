using FluentValidation;

namespace TrackYourLife.Modules.GuitarTabs.Application.Features.GuitarPracticeSessions.Commands.ResumePracticeSession;

internal sealed class ResumePracticeSessionCommandValidator
    : AbstractValidator<ResumePracticeSessionCommand>
{
    public ResumePracticeSessionCommandValidator()
    {
        RuleFor(command => command.Id).NotEmpty();
    }
}
