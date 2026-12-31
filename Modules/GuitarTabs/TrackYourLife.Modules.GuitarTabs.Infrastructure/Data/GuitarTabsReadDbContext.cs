using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using TrackYourLife.Modules.GuitarTabs.Domain.Features.GuitarPlaylistSongs;
using TrackYourLife.Modules.GuitarTabs.Domain.Features.GuitarPlaylists;
using TrackYourLife.Modules.GuitarTabs.Domain.Features.GuitarPracticeSessions;
using TrackYourLife.Modules.GuitarTabs.Domain.Features.GuitarTabDevices;
using TrackYourLife.Modules.GuitarTabs.Domain.Features.GuitarTabPlaybackSettings;
using TrackYourLife.Modules.GuitarTabs.Domain.Features.GuitarTabPlays;
using TrackYourLife.Modules.GuitarTabs.Domain.Features.SavedGuitarTabs;
using TrackYourLife.SharedLib.Infrastructure.Extensions;

namespace TrackYourLife.Modules.GuitarTabs.Infrastructure.Data;

public sealed class GuitarTabsReadDbContext(
    DbContextOptions<GuitarTabsReadDbContext> options,
    IConfiguration? configuration
) : DbContext(options)
{
    public readonly IConfiguration? _configuration = configuration;

    public DbSet<GuitarPlaylistReadModel> GuitarPlaylists { get; set; } = null!;
    public DbSet<SavedGuitarTabReadModel> SavedGuitarTabs { get; set; } = null!;
    public DbSet<GuitarPlaylistSongReadModel> GuitarPlaylistSongs { get; set; } = null!;
    public DbSet<GuitarTabDeviceReadModel> GuitarTabDevices { get; set; } = null!;
    public DbSet<GuitarTabPlaybackSettingReadModel> GuitarTabPlaybackSettings { get; set; } = null!;
    public DbSet<GuitarPracticeSessionReadModel> GuitarPracticeSessions { get; set; } = null!;
    public DbSet<GuitarTabPlayReadModel> GuitarTabPlays { get; set; } = null!;

    protected override void OnConfiguring(DbContextOptionsBuilder optionsBuilder)
    {
        if (_configuration != null)
        {
            optionsBuilder
                .UseNpgsql(_configuration.GetConnectionString("Database"))
                .EnableSensitiveDataLogging()
                .UseQueryTrackingBehavior(QueryTrackingBehavior.NoTracking);
        }
    }

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.HasDefaultSchema("GuitarTabs");
        modelBuilder.ApplyConfigurationsFromAssembly(
            AssemblyReference.Assembly,
            ReadConfigurationsFilter
        );
        modelBuilder.UseStronglyTypedIdsValueConverter();
    }

    private static bool ReadConfigurationsFilter(Type type) =>
        type.Name?.Contains("ReadModel") ?? false;
}
