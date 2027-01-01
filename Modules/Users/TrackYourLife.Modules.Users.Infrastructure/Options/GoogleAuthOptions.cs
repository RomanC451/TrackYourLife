using TrackYourLife.SharedLib.Application.Abstraction;

namespace TrackYourLife.Modules.Users.Infrastructure.Options;

internal sealed class GoogleAuthOptions : IOptions
{
    public const string ConfigurationSection = "GoogleAuth";

    /// <summary>
    /// Google OAuth client ID. Required to enable Google sign-in.
    /// Placeholder until the user supplies a real value.
    /// </summary>
    public string? ClientId { get; init; }

    /// <summary>
    /// Google OAuth client secret. Not used by the ID-token sign-in flow.
    /// Leave unset unless a future confidential-client flow needs it.
    /// </summary>
    public string? ClientSecret { get; init; }
}
