using TrackYourLife.Modules.Users.Application.Core.Abstraction.Services;
using TrackYourLife.Modules.Users.Application.Features.Authentication.Commands.GoogleSignIn;
using TrackYourLife.Modules.Users.Contracts.Dtos;
using TrackYourLife.Modules.Users.Domain.Features.Tokens;

namespace TrackYourLife.Modules.Users.Presentation.Features.Authentication.Commands;

internal sealed record GoogleSignInRequest(string IdToken, DeviceId DeviceId);

internal sealed class GoogleSignIn(ISender sender, IAuthCookiesManager authCookiesManager)
    : Endpoint<GoogleSignInRequest, IResult>
{
    public override void Configure()
    {
        Post("google");
        Group<AuthenticationGroup>();
        Description(x =>
            x.Produces<TokenResponse>(StatusCodes.Status200OK)
                .ProducesProblemFE<ProblemDetails>(StatusCodes.Status400BadRequest)
        );
        AllowAnonymous();
    }

    public override async Task<IResult> ExecuteAsync(GoogleSignInRequest req, CancellationToken ct)
    {
        var result = await Result
            .Create(req, DomainErrors.General.UnProcessableRequest)
            .Map(req => new GoogleSignInCommand(req.IdToken, req.DeviceId))
            .BindAsync(command => sender.Send(command, ct));

        if (result.IsFailure)
        {
            return TypedResults.BadRequest(result.ToBadRequestProblemDetails());
        }

        var cookieResult = authCookiesManager.SetRefreshTokenCookie(result.Value.Item2);

        if (cookieResult.IsFailure)
        {
            return TypedResults.BadRequest(error: cookieResult.ToBadRequestProblemDetails());
        }

        return TypedResults.Ok(new TokenResponse(result.Value.Item1));
    }
}
