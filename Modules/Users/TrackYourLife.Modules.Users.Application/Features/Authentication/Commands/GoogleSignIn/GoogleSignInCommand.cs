using TrackYourLife.Modules.Users.Application.Core.Abstraction.Messaging;
using TrackYourLife.Modules.Users.Domain.Features.Tokens;

namespace TrackYourLife.Modules.Users.Application.Features.Authentication.Commands.GoogleSignIn;

public sealed record GoogleSignInCommand(string IdToken, DeviceId DeviceId)
    : ICommand<(string, Token)>;
