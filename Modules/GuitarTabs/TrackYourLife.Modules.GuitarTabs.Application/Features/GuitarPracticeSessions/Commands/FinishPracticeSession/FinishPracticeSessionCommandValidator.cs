using FluentValidation;

namespace TrackYourLife.Modules.GuitarTabs.Application.Features.GuitarPracticeSessions.Commands.FinishPracticeSession;

internal sealed class FinishPracticeSessionCommandValidator
    : AbstractValidator<FinishPracticeSessionCommand>
{
    public FinishPracticeSessionCommandValidator()
    {
        RuleFor(command => command.Id).NotEmpty();

        RuleFor(command => command.DurationSeconds)
            .GreaterThanOrEqualTo(0)
            .When(command => command.DurationSeconds.HasValue);
    }
}
