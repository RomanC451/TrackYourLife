using Google.Apis.Auth;
using Microsoft.Extensions.Options;
using TrackYourLife.Modules.Users.Application.Core.Abstraction.Authentication;
using TrackYourLife.Modules.Users.Domain.Features.Users;
using TrackYourLife.Modules.Users.Infrastructure.Options;
using TrackYourLife.SharedLib.Domain.Results;

namespace TrackYourLife.Modules.Users.Infrastructure.Authentication;

internal sealed class GoogleIdTokenValidator(IOptions<GoogleAuthOptions> options)
    : IGoogleIdTokenValidator
{
    public async Task<Result<GoogleIdentity>> ValidateAsync(
        string idToken,
        CancellationToken cancellationToken
    )
    {
        var clientId = options.Value.ClientId;

        if (string.IsNullOrWhiteSpace(clientId))
        {
            return Result.Failure<GoogleIdentity>(UserErrors.Google.NotConfigured);
        }

        try
        {
            var payload = await GoogleJsonWebSignature.ValidateAsync(
                idToken,
                new GoogleJsonWebSignature.ValidationSettings { Audience = [clientId] }
            );

            if (
                string.IsNullOrWhiteSpace(payload.Subject)
                || string.IsNullOrWhiteSpace(payload.Email)
            )
            {
                return Result.Failure<GoogleIdentity>(UserErrors.Google.InvalidToken);
            }

            return Result.Success(
                new GoogleIdentity(
                    payload.Subject,
                    payload.Email,
                    payload.EmailVerified,
                    payload.GivenName,
                    payload.FamilyName
                )
            );
        }
        catch (InvalidJwtException)
        {
            return Result.Failure<GoogleIdentity>(UserErrors.Google.InvalidToken);
        }
    }
}
