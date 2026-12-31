using FluentValidation;
using TrackYourLife.Modules.GuitarTabs.Domain.Features.GuitarTabDevices;

namespace TrackYourLife.Modules.GuitarTabs.Application.Features.GuitarTabDevices.Commands.CreateGuitarTabDevice;

internal sealed class CreateGuitarTabDeviceCommandValidator
    : AbstractValidator<CreateGuitarTabDeviceCommand>
{
    public CreateGuitarTabDeviceCommandValidator()
    {
        RuleFor(command => command.DeviceId).NotEmpty().WithMessage("Device id is required.");

        RuleFor(command => command.Name)
            .NotEmpty()
            .WithMessage("Name is required.")
            .MaximumLength(GuitarTabDevice.NameMaxLength)
            .WithMessage($"Name must be at most {GuitarTabDevice.NameMaxLength} characters.");
    }
}
