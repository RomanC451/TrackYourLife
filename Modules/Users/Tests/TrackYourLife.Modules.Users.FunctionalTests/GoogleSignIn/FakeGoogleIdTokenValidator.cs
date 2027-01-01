using TrackYourLife.Modules.Users.Application.Core.Abstraction.Authentication;
using TrackYourLife.Modules.Users.Domain.Features.Users;
using TrackYourLife.SharedLib.Domain.Results;

namespace TrackYourLife.Modules.Users.FunctionalTests.GoogleSignIn;

internal sealed class FakeGoogleIdTokenValidator : IGoogleIdTokenValidator
{
    public const string TokenPrefix = "google-test|";

    public Task<Result<GoogleIdentity>> ValidateAsync(
        string idToken,
        CancellationToken cancellationToken
    )
    {
        if (
            !idToken.StartsWith(TokenPrefix, StringComparison.Ordinal)
            || idToken.Split('|')
                is not [_, var subject, var email, var givenName, var familyName, var verified]
        )
        {
            return Task.FromResult(Result.Failure<GoogleIdentity>(UserErrors.Google.InvalidToken));
        }

        return Task.FromResult(
            Result.Success(
                new GoogleIdentity(subject, email, bool.Parse(verified), givenName, familyName)
            )
        );
    }

    public static string CreateToken(
        string subject,
        string email,
        string givenName = "Google",
        string familyName = "User",
        bool emailVerified = true
    ) => $"{TokenPrefix}{subject}|{email}|{givenName}|{familyName}|{emailVerified}";
}
