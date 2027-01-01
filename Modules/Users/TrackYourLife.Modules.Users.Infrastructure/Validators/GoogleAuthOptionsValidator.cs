using FluentValidation;
using TrackYourLife.Modules.Users.Infrastructure.Options;

namespace TrackYourLife.Modules.Users.Infrastructure.Validators;

internal sealed class GoogleAuthOptionsValidator : AbstractValidator<GoogleAuthOptions>
{
    public GoogleAuthOptionsValidator()
    {
        RuleFor(x => x.ClientId).MaximumLength(256);
        RuleFor(x => x.ClientSecret).MaximumLength(256);
    }
}
