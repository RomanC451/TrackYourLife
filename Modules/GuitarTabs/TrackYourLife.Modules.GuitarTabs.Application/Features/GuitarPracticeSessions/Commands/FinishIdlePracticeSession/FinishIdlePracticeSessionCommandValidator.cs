using FluentValidation;

namespace TrackYourLife.Modules.GuitarTabs.Application.Features.GuitarPracticeSessions.Commands.FinishIdlePracticeSession;

internal sealed class FinishIdlePracticeSessionCommandValidator
    : AbstractValidator<FinishIdlePracticeSessionCommand>
{
    public FinishIdlePracticeSessionCommandValidator() { }
}
