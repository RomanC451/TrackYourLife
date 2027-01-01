using TrackYourLife.Modules.Users.Application.Features.Authentication.Queries.GetGoogleAuthConfig;
using TrackYourLife.Modules.Users.Contracts.Dtos;

namespace TrackYourLife.Modules.Users.Presentation.Features.Authentication.Queries;

internal sealed class GetGoogleAuthConfig(ISender sender) : EndpointWithoutRequest<IResult>
{
    public override void Configure()
    {
        Get("google");
        Group<AuthenticationGroup>();
        Description(x => x.Produces<GoogleAuthConfigResponse>(StatusCodes.Status200OK));
        AllowAnonymous();
    }

    public override async Task<IResult> ExecuteAsync(CancellationToken ct)
    {
        return await Result
            .Create(new GetGoogleAuthConfigQuery())
            .BindAsync(query => sender.Send(query, ct))
            .ToActionResultAsync();
    }
}
