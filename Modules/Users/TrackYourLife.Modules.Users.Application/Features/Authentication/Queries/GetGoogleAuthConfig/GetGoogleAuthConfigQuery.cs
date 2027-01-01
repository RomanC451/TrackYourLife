using TrackYourLife.Modules.Users.Application.Core.Abstraction.Messaging;
using TrackYourLife.Modules.Users.Contracts.Dtos;

namespace TrackYourLife.Modules.Users.Application.Features.Authentication.Queries.GetGoogleAuthConfig;

public sealed record GetGoogleAuthConfigQuery() : IQuery<GoogleAuthConfigResponse>;
