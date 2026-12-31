using FluentValidation;
using TrackYourLife.Modules.GuitarTabs.Application.Features.GuitarTabSearch;
using TrackYourLife.Modules.GuitarTabs.Domain.Features.GuitarTabPlaybackSettings;

namespace TrackYourLife.Modules.GuitarTabs.Application.Features.GuitarTabPlaybackSettings.Commands.SaveGuitarTabPlaybackSettings;

internal sealed class SaveGuitarTabPlaybackSettingsCommandValidator
    : AbstractValidator<SaveGuitarTabPlaybackSettingsCommand>
{
    public SaveGuitarTabPlaybackSettingsCommandValidator()
    {
        RuleFor(command => command.DeviceId).NotEmpty().WithMessage("Device id is required.");

        RuleFor(command => command.TabUrl)
            .NotEmpty()
            .WithMessage("A tab URL is required.")
            .MaximumLength(GuitarTabPlaybackSetting.TabUrlMaxLength)
            .Must(url => UltimateGuitarTabUrl.TryCreate(url, out _))
            .WithMessage("Only a public Ultimate Guitar tab page can be opened.");

        RuleFor(command => command.Speed)
            .InclusiveBetween(GuitarTabPlaybackSetting.MinSpeed, GuitarTabPlaybackSetting.MaxSpeed)
            .WithMessage(
                $"Speed must be between {GuitarTabPlaybackSetting.MinSpeed} and {GuitarTabPlaybackSetting.MaxSpeed}."
            );

        RuleFor(command => command.Semitones)
            .InclusiveBetween(
                GuitarTabPlaybackSetting.MinSemitones,
                GuitarTabPlaybackSetting.MaxSemitones
            )
            .WithMessage(
                $"Transpose must be between {GuitarTabPlaybackSetting.MinSemitones} and {GuitarTabPlaybackSetting.MaxSemitones}."
            );
    }
}
