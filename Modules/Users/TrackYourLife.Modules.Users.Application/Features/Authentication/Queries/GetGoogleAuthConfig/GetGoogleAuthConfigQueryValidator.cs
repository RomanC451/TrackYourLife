using FluentValidation;

namespace TrackYourLife.Modules.Users.Application.Features.Authentication.Queries.GetGoogleAuthConfig;

public sealed class GetGoogleAuthConfigQueryValidator : AbstractValidator<GetGoogleAuthConfigQuery>
{
    public GetGoogleAuthConfigQueryValidator()
    {
        // No validation rules needed as the query has no parameters
    }
}
