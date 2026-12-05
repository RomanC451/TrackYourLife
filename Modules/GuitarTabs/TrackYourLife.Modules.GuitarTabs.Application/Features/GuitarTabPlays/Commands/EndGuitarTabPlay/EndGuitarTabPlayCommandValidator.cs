using FluentValidation;

namespace TrackYourLife.Modules.GuitarTabs.Application.Features.GuitarTabPlays.Commands.EndGuitarTabPlay;

internal sealed class EndGuitarTabPlayCommandValidator : AbstractValidator<EndGuitarTabPlayCommand>
{
    public EndGuitarTabPlayCommandValidator()
    {
        RuleFor(command => command.Id).NotEmpty();

        RuleFor(command => command.DurationSeconds)
            .GreaterThanOrEqualTo(0)
            .When(command => command.DurationSeconds.HasValue);
    }
}
