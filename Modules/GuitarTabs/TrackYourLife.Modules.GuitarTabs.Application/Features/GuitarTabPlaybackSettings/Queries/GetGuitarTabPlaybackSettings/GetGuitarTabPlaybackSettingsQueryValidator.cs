using FluentValidation;
using TrackYourLife.Modules.GuitarTabs.Application.Features.GuitarTabSearch;
using TrackYourLife.Modules.GuitarTabs.Domain.Features.GuitarTabPlaybackSettings;

namespace TrackYourLife.Modules.GuitarTabs.Application.Features.GuitarTabPlaybackSettings.Queries.GetGuitarTabPlaybackSettings;

internal sealed class GetGuitarTabPlaybackSettingsQueryValidator
    : AbstractValidator<GetGuitarTabPlaybackSettingsQuery>
{
    public GetGuitarTabPlaybackSettingsQueryValidator()
    {
        RuleFor(query => query.DeviceId).NotEmpty().WithMessage("Device id is required.");

        RuleFor(query => query.Url)
            .NotEmpty()
            .WithMessage("A tab URL is required.")
            .MaximumLength(GuitarTabPlaybackSetting.TabUrlMaxLength)
            .Must(url => UltimateGuitarTabUrl.TryCreate(url, out _))
            .WithMessage("Only a public Ultimate Guitar tab page can be opened.");
    }
}
