using FluentValidation;
using TrackYourLife.Modules.GuitarTabs.Domain.Features.GuitarTabPlays;

namespace TrackYourLife.Modules.GuitarTabs.Application.Features.GuitarTabPlays.Commands.StartGuitarTabPlay;

internal sealed class StartGuitarTabPlayCommandValidator
    : AbstractValidator<StartGuitarTabPlayCommand>
{
    public StartGuitarTabPlayCommandValidator()
    {
        RuleFor(command => command.TabUrl)
            .NotEmpty()
            .MaximumLength(GuitarTabPlay.TabUrlMaxLength);

        RuleFor(command => command.SongName)
            .NotEmpty()
            .MaximumLength(GuitarTabPlay.SongNameMaxLength);

        RuleFor(command => command.ArtistName)
            .NotEmpty()
            .MaximumLength(GuitarTabPlay.ArtistNameMaxLength);

        RuleFor(command => command.PracticeSessionId)
            .NotEmpty()
            .When(command => command.PracticeSessionId.HasValue);
    }
}
