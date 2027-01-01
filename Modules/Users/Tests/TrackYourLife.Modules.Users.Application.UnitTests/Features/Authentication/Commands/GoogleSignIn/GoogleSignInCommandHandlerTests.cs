using TrackYourLife.Modules.Users.Application.Core.Abstraction.Authentication;
using TrackYourLife.Modules.Users.Application.Core.Abstraction.Services;
using TrackYourLife.Modules.Users.Application.Features.Authentication.Commands.GoogleSignIn;
using TrackYourLife.Modules.Users.Domain.Features.Tokens;
using TrackYourLife.Modules.Users.Domain.Features.Users;
using TrackYourLife.Modules.Users.Domain.Features.Users.ValueObjects;
using TrackYourLife.Modules.Users.Domain.UnitTests.Utils;
using TrackYourLife.SharedLib.Domain.Errors;
using TrackYourLife.SharedLib.Domain.Ids;
using TrackYourLife.SharedLib.Domain.Results;

namespace TrackYourLife.Modules.Users.Application.UnitTests.Features.Authentication.Commands.GoogleSignIn;

public class GoogleSignInCommandHandlerTests
{
    private readonly IGoogleIdTokenValidator _googleIdTokenValidator;
    private readonly IUserRepository _userRepository;
    private readonly IAuthService _authService;
    private readonly GoogleSignInCommandHandler _handler;

    public GoogleSignInCommandHandlerTests()
    {
        _googleIdTokenValidator = Substitute.For<IGoogleIdTokenValidator>();
        _userRepository = Substitute.For<IUserRepository>();
        _authService = Substitute.For<IAuthService>();
        _handler = new GoogleSignInCommandHandler(
            _googleIdTokenValidator,
            _userRepository,
            _authService
        );
    }

    [Fact]
    public async Task Handle_WhenGoogleAccountAlreadyLinked_ReturnsSession()
    {
        var deviceId = DeviceId.NewId();
        var user = CreateGoogleUser("google-sub-1", "linked@example.com");
        var identity = new GoogleIdentity(
            "google-sub-1",
            "linked@example.com",
            true,
            "Ada",
            "Lovelace"
        );

        _googleIdTokenValidator
            .ValidateAsync("id-token", Arg.Any<CancellationToken>())
            .Returns(Result.Success(identity));
        _userRepository
            .GetByGoogleSubjectAsync("google-sub-1", Arg.Any<CancellationToken>())
            .Returns(user);

        var jwtToken = "jwt-token";
        var refreshToken = TokenFaker.Generate();
        _authService
            .RefreshUserAuthTokensAsync(
                Arg.Is<UserReadModel>(model => model.Id == user.Id),
                deviceId,
                Arg.Any<CancellationToken>()
            )
            .Returns(Result.Success((jwtToken, refreshToken)));

        var result = await _handler.Handle(
            new GoogleSignInCommand("id-token", deviceId),
            CancellationToken.None
        );

        result.IsSuccess.Should().BeTrue();
        result.Value.Item1.Should().Be(jwtToken);
        result.Value.Item2.Should().Be(refreshToken);
        await _userRepository
            .DidNotReceive()
            .AddAsync(Arg.Any<User>(), Arg.Any<CancellationToken>());
    }

    [Fact]
    public async Task Handle_WhenVerifiedEmailMatchesExistingUser_LinksAndSignsIn()
    {
        var deviceId = DeviceId.NewId();
        var existingUser = UserFaker.Generate(email: Email.Create("existing@example.com").Value);
        existingUser.VerifyEmail();

        var identity = new GoogleIdentity(
            "google-sub-2",
            "existing@example.com",
            true,
            "Existing",
            "User"
        );

        _googleIdTokenValidator
            .ValidateAsync("id-token", Arg.Any<CancellationToken>())
            .Returns(Result.Success(identity));
        _userRepository
            .GetByGoogleSubjectAsync("google-sub-2", Arg.Any<CancellationToken>())
            .Returns((User?)null);
        _userRepository
            .GetByEmailAsync(Arg.Any<Email>(), Arg.Any<CancellationToken>())
            .Returns(existingUser);

        _authService
            .RefreshUserAuthTokensAsync(
                Arg.Is<UserReadModel>(model => model.Id == existingUser.Id),
                deviceId,
                Arg.Any<CancellationToken>()
            )
            .Returns(Result.Success(("jwt", TokenFaker.Generate())));

        var result = await _handler.Handle(
            new GoogleSignInCommand("id-token", deviceId),
            CancellationToken.None
        );

        result.IsSuccess.Should().BeTrue();
        existingUser.GoogleSubject.Should().Be("google-sub-2");
        _userRepository.Received(1).Update(existingUser);
        await _userRepository
            .DidNotReceive()
            .AddAsync(Arg.Any<User>(), Arg.Any<CancellationToken>());
    }

    [Fact]
    public async Task Handle_WhenNoMatchingUser_CreatesPasswordlessAccount()
    {
        var deviceId = DeviceId.NewId();
        var identity = new GoogleIdentity("google-sub-3", "new@example.com", true, "New", "Person");

        _googleIdTokenValidator
            .ValidateAsync("id-token", Arg.Any<CancellationToken>())
            .Returns(Result.Success(identity));
        _userRepository
            .GetByGoogleSubjectAsync("google-sub-3", Arg.Any<CancellationToken>())
            .Returns((User?)null);
        _userRepository
            .GetByEmailAsync(Arg.Any<Email>(), Arg.Any<CancellationToken>())
            .Returns((User?)null);

        User? createdUser = null;
        _userRepository
            .AddAsync(Arg.Any<User>(), Arg.Any<CancellationToken>())
            .Returns(callInfo =>
            {
                createdUser = callInfo.Arg<User>();
                return Task.CompletedTask;
            });

        _authService
            .RefreshUserAuthTokensAsync(
                Arg.Any<UserReadModel>(),
                deviceId,
                Arg.Any<CancellationToken>()
            )
            .Returns(Result.Success(("jwt", TokenFaker.Generate())));

        var result = await _handler.Handle(
            new GoogleSignInCommand("id-token", deviceId),
            CancellationToken.None
        );

        result.IsSuccess.Should().BeTrue();
        createdUser.Should().NotBeNull();
        createdUser!.PasswordHash.Should().BeNull();
        createdUser.GoogleSubject.Should().Be("google-sub-3");
        createdUser.VerifiedOnUtc.Should().NotBeNull();
        createdUser.Email.Value.Should().Be("new@example.com");
    }

    [Fact]
    public async Task Handle_WhenGoogleEmailIsNotVerified_ReturnsFailure()
    {
        var identity = new GoogleIdentity(
            "google-sub-4",
            "unverified@example.com",
            false,
            "Unverified",
            "User"
        );

        _googleIdTokenValidator
            .ValidateAsync("id-token", Arg.Any<CancellationToken>())
            .Returns(Result.Success(identity));

        var result = await _handler.Handle(
            new GoogleSignInCommand("id-token", DeviceId.NewId()),
            CancellationToken.None
        );

        result.IsFailure.Should().BeTrue();
        result.Error.Should().Be(UserErrors.Google.EmailNotVerified);
    }

    [Fact]
    public async Task Handle_WhenTokenIsInvalid_ReturnsFailure()
    {
        _googleIdTokenValidator
            .ValidateAsync("bad-token", Arg.Any<CancellationToken>())
            .Returns(Result.Failure<GoogleIdentity>(UserErrors.Google.InvalidToken));

        var result = await _handler.Handle(
            new GoogleSignInCommand("bad-token", DeviceId.NewId()),
            CancellationToken.None
        );

        result.IsFailure.Should().BeTrue();
        result.Error.Should().Be(UserErrors.Google.InvalidToken);
    }

    [Fact]
    public async Task Handle_WhenExistingUserLinkedToDifferentGoogleAccount_ReturnsFailure()
    {
        var existingUser = CreateGoogleUser("other-sub", "conflict@example.com");
        existingUser.VerifyEmail();

        var identity = new GoogleIdentity(
            "google-sub-5",
            "conflict@example.com",
            true,
            "Conflict",
            "User"
        );

        _googleIdTokenValidator
            .ValidateAsync("id-token", Arg.Any<CancellationToken>())
            .Returns(Result.Success(identity));
        _userRepository
            .GetByGoogleSubjectAsync("google-sub-5", Arg.Any<CancellationToken>())
            .Returns((User?)null);
        _userRepository
            .GetByEmailAsync(Arg.Any<Email>(), Arg.Any<CancellationToken>())
            .Returns(existingUser);

        var result = await _handler.Handle(
            new GoogleSignInCommand("id-token", DeviceId.NewId()),
            CancellationToken.None
        );

        result.IsFailure.Should().BeTrue();
        result.Error.Should().Be(UserErrors.Google.AlreadyLinked);
    }

    private static User CreateGoogleUser(string subject, string email)
    {
        return User.CreateFromGoogle(
            UserId.NewId(),
            Email.Create(email).Value,
            Name.Create("Test").Value,
            Name.Create("User").Value,
            subject
        ).Value;
    }
}
