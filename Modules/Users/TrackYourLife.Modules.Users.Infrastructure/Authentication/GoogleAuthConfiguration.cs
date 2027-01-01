using Microsoft.Extensions.Options;
using TrackYourLife.Modules.Users.Application.Core.Abstraction.Authentication;
using TrackYourLife.Modules.Users.Infrastructure.Options;

namespace TrackYourLife.Modules.Users.Infrastructure.Authentication;

internal sealed class GoogleAuthConfiguration(IOptions<GoogleAuthOptions> options)
    : IGoogleAuthConfiguration
{
    public bool IsEnabled => !string.IsNullOrWhiteSpace(options.Value.ClientId);

    public string? ClientId =>
        string.IsNullOrWhiteSpace(options.Value.ClientId) ? null : options.Value.ClientId;
}
