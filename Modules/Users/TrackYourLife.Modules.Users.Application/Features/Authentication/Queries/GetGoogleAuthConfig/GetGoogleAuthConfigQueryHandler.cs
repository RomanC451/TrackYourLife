using TrackYourLife.Modules.Users.Application.Core.Abstraction.Authentication;
using TrackYourLife.Modules.Users.Application.Core.Abstraction.Messaging;
using TrackYourLife.Modules.Users.Contracts.Dtos;
using TrackYourLife.SharedLib.Domain.Results;

namespace TrackYourLife.Modules.Users.Application.Features.Authentication.Queries.GetGoogleAuthConfig;

internal sealed class GetGoogleAuthConfigQueryHandler(
    IGoogleAuthConfiguration googleAuthConfiguration
) : IQueryHandler<GetGoogleAuthConfigQuery, GoogleAuthConfigResponse>
{
    public Task<Result<GoogleAuthConfigResponse>> Handle(
        GetGoogleAuthConfigQuery request,
        CancellationToken cancellationToken
    )
    {
        return Task.FromResult(
            Result.Success(
                new GoogleAuthConfigResponse(
                    googleAuthConfiguration.IsEnabled,
                    googleAuthConfiguration.ClientId
                )
            )
        );
    }
}
