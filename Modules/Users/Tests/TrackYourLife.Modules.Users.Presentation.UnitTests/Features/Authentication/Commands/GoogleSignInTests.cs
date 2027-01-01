using MediatR;
using Microsoft.AspNetCore.Http.HttpResults;
using TrackYourLife.Modules.Users.Application.Core.Abstraction.Services;
using TrackYourLife.Modules.Users.Application.Features.Authentication.Commands.GoogleSignIn;
using TrackYourLife.Modules.Users.Contracts.Dtos;
using TrackYourLife.Modules.Users.Domain.Features.Tokens;
using TrackYourLife.Modules.Users.Presentation.Features.Authentication.Commands;
using TrackYourLife.SharedLib.Domain.Errors;
using TrackYourLife.SharedLib.Domain.Ids;
using TrackYourLife.SharedLib.Domain.Results;

namespace TrackYourLife.Modules.Users.Presentation.UnitTests.Features.Authentication.Commands;

public class GoogleSignInTests
{
    private readonly ISender _sender;
    private readonly IAuthCookiesManager _authCookiesManager;
    private readonly GoogleSignIn _endpoint;

    public GoogleSignInTests()
    {
        _sender = Substitute.For<ISender>();
        _authCookiesManager = Substitute.For<IAuthCookiesManager>();
        _endpoint = new GoogleSignIn(_sender, _authCookiesManager);
    }

    [Fact]
    public async Task ExecuteAsync_WhenCommandSucceeds_ShouldReturnOkWithTokenResponse()
    {
        var deviceId = new DeviceId(Guid.NewGuid());
        var tokenValue = "jwt-token";
        var refreshToken = Token
            .Create(
                TokenId.NewId(),
                "refresh-token-value",
                UserId.NewId(),
                TokenType.RefreshToken,
                DateTime.UtcNow.AddDays(7),
                deviceId
            )
            .Value;

        var request = new GoogleSignInRequest("google-id-token", deviceId);

        _sender
            .Send(Arg.Any<GoogleSignInCommand>(), Arg.Any<CancellationToken>())
            .Returns(Task.FromResult(Result.Success<(string, Token)>((tokenValue, refreshToken))));

        _authCookiesManager.SetRefreshTokenCookie(Arg.Any<Token>()).Returns(Result.Success());

        var result = await _endpoint.ExecuteAsync(request, CancellationToken.None);

        var okResult = result.Should().BeOfType<Ok<TokenResponse>>().Subject;
        okResult.Value!.TokenValue.Should().Be(tokenValue);
        _authCookiesManager.Received(1).SetRefreshTokenCookie(refreshToken);
    }

    [Fact]
    public async Task ExecuteAsync_WhenCommandFails_ShouldReturnBadRequest()
    {
        var request = new GoogleSignInRequest("bad-token", new DeviceId(Guid.NewGuid()));

        _sender
            .Send(Arg.Any<GoogleSignInCommand>(), Arg.Any<CancellationToken>())
            .Returns(
                Task.FromResult(
                    Result.Failure<(string, Token)>(new Error("Google", "Invalid token"))
                )
            );

        var result = await _endpoint.ExecuteAsync(request, CancellationToken.None);

        result.Should().BeOfType<BadRequest<ProblemDetails>>();
        _authCookiesManager.DidNotReceive().SetRefreshTokenCookie(Arg.Any<Token>());
    }
}
