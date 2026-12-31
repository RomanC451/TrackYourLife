namespace TrackYourLife.Modules.GuitarTabs.Presentation.Contracts;

internal static class ApiRoutes
{
    private const string Root = "api";
    public const string GuitarPlaylists = $"{Root}/guitar-tabs/playlists";
    public const string GuitarTabSearch = $"{Root}/guitar-tabs/search";
    public const string GuitarTab = $"{Root}/guitar-tabs/tabs";
    public const string SavedGuitarTabs = $"{Root}/guitar-tabs/saved-tabs";
    public const string GuitarTabFavorites = $"{Root}/guitar-tabs/favorites";
    public const string GuitarTabDevices = $"{Root}/guitar-tabs/devices";
    public const string GuitarTabPlaybackSettings = $"{Root}/guitar-tabs/playback-settings";
    public const string GuitarPracticeSessions = $"{Root}/guitar-tabs/practice-sessions";
    public const string GuitarPractice = $"{Root}/guitar-tabs/practice";
    public const string GuitarTabPlays = $"{Root}/guitar-tabs/tab-plays";
}
