using TrackYourLife.SharedLib.Domain.Results;

namespace TrackYourLife.Modules.Users.Application.Core.Abstraction.Authentication;

public sealed record GoogleIdentity(
    string Subject,
    string Email,
    bool EmailVerified,
    string? GivenName,
    string? FamilyName
);

public interface IGoogleIdTokenValidator
{
    Task<Result<GoogleIdentity>> ValidateAsync(string idToken, CancellationToken cancellationToken);
}
