using FluentValidation;
using TrackYourLife.Modules.GuitarTabs.Domain.Features.GuitarPracticeSessions;

namespace TrackYourLife.Modules.GuitarTabs.Application.Features.GuitarPracticeSessions.Commands.UpdatePracticeSessionCurrentTab;

internal sealed class UpdatePracticeSessionCurrentTabCommandValidator
    : AbstractValidator<UpdatePracticeSessionCurrentTabCommand>
{
    public UpdatePracticeSessionCurrentTabCommandValidator()
    {
        RuleFor(command => command.Id).NotEmpty();

        RuleFor(command => command.TabUrl)
            .NotEmpty()
            .MaximumLength(GuitarPracticeSession.TabUrlMaxLength);

        RuleFor(command => command.SongName)
            .NotEmpty()
            .MaximumLength(GuitarPracticeSession.SongNameMaxLength);

        RuleFor(command => command.ArtistName)
            .NotEmpty()
            .MaximumLength(GuitarPracticeSession.ArtistNameMaxLength);
    }
}
