using TrackYourLife.Modules.Users.Application.Core.Abstraction.Authentication;
using TrackYourLife.Modules.Users.Application.Core.Abstraction.Messaging;
using TrackYourLife.Modules.Users.Application.Core.Abstraction.Services;
using TrackYourLife.Modules.Users.Domain.Features.Tokens;
using TrackYourLife.Modules.Users.Domain.Features.Users;
using TrackYourLife.Modules.Users.Domain.Features.Users.ValueObjects;
using TrackYourLife.SharedLib.Domain.Ids;
using TrackYourLife.SharedLib.Domain.Results;

namespace TrackYourLife.Modules.Users.Application.Features.Authentication.Commands.GoogleSignIn;

internal sealed class GoogleSignInCommandHandler(
    IGoogleIdTokenValidator googleIdTokenValidator,
    IUserRepository userRepository,
    IAuthService authService
) : ICommandHandler<GoogleSignInCommand, (string, Token)>
{
    public async Task<Result<(string, Token)>> Handle(
        GoogleSignInCommand request,
        CancellationToken cancellationToken
    )
    {
        var identityResult = await googleIdTokenValidator.ValidateAsync(
            request.IdToken,
            cancellationToken
        );

        if (identityResult.IsFailure)
        {
            return Result.Failure<(string, Token)>(identityResult.Error);
        }

        var identity = identityResult.Value;

        if (!identity.EmailVerified)
        {
            return Result.Failure<(string, Token)>(UserErrors.Google.EmailNotVerified);
        }

        var emailResult = Email.Create(identity.Email);
        if (emailResult.IsFailure)
        {
            return Result.Failure<(string, Token)>(emailResult.Error);
        }

        var userResult = await ResolveUserAsync(identity, emailResult.Value, cancellationToken);
        if (userResult.IsFailure)
        {
            return Result.Failure<(string, Token)>(userResult.Error);
        }

        var refreshAuthTokensResult = await authService.RefreshUserAuthTokensAsync(
            userResult.Value.ToReadModel(),
            request.DeviceId,
            cancellationToken
        );

        if (refreshAuthTokensResult.IsFailure)
        {
            return Result.Failure<(string, Token)>(refreshAuthTokensResult.Error);
        }

        return Result.Success(refreshAuthTokensResult.Value);
    }

    private async Task<Result<User>> ResolveUserAsync(
        GoogleIdentity identity,
        Email email,
        CancellationToken cancellationToken
    )
    {
        var userBySubject = await userRepository.GetByGoogleSubjectAsync(
            identity.Subject,
            cancellationToken
        );

        if (userBySubject is not null)
        {
            return userBySubject;
        }

        var userByEmail = await userRepository.GetByEmailAsync(email, cancellationToken);

        if (userByEmail is not null)
        {
            var linkResult = userByEmail.LinkGoogleAccount(identity.Subject);
            if (linkResult.IsFailure)
            {
                return Result.Failure<User>(linkResult.Error);
            }

            userRepository.Update(userByEmail);
            return userByEmail;
        }

        var firstName = CreateName(identity.GivenName, fallback: "Google");
        var lastName = CreateName(identity.FamilyName, fallback: "User");

        var createdUser = User.CreateFromGoogle(
            UserId.NewId(),
            email,
            firstName,
            lastName,
            identity.Subject
        );

        if (createdUser.IsFailure)
        {
            return createdUser;
        }

        await userRepository.AddAsync(createdUser.Value, cancellationToken);
        return createdUser.Value;
    }

    private static Name CreateName(string? value, string fallback)
    {
        var candidate = string.IsNullOrWhiteSpace(value) ? fallback : value.Trim();

        if (candidate.Length > Name.MaxLength)
        {
            candidate = candidate[..Name.MaxLength];
        }

        var nameResult = Name.Create(candidate);
        return nameResult.IsSuccess ? nameResult.Value : Name.Create(fallback).Value;
    }
}
