namespace TrackYourLife.Modules.Users.Application.Core.Abstraction.Authentication;

public interface IGoogleAuthConfiguration
{
    bool IsEnabled { get; }

    string? ClientId { get; }
}
