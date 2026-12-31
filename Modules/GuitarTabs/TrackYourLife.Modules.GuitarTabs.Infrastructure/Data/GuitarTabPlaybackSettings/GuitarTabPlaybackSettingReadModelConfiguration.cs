using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using TrackYourLife.Modules.GuitarTabs.Domain.Features.GuitarTabDevices;
using TrackYourLife.Modules.GuitarTabs.Domain.Features.GuitarTabPlaybackSettings;
using TrackYourLife.Modules.GuitarTabs.Infrastructure.Data.Constants;

namespace TrackYourLife.Modules.GuitarTabs.Infrastructure.Data.GuitarTabPlaybackSettings;

internal sealed class GuitarTabPlaybackSettingReadModelConfiguration
    : IEntityTypeConfiguration<GuitarTabPlaybackSettingReadModel>
{
    public void Configure(EntityTypeBuilder<GuitarTabPlaybackSettingReadModel> builder)
    {
        builder.ToTable(TableNames.GuitarTabPlaybackSetting);

        builder.HasKey(setting => setting.Id);

        builder
            .Property(setting => setting.Id)
            .HasConversion(id => id.Value, value => GuitarTabPlaybackSettingId.Create(value));

        builder.Property(setting => setting.UserId).IsRequired();

        builder
            .Property(setting => setting.DeviceId)
            .IsRequired()
            .HasConversion(id => id.Value, value => GuitarTabDeviceId.Create(value));

        builder
            .Property(setting => setting.TabUrl)
            .IsRequired()
            .HasMaxLength(GuitarTabPlaybackSetting.TabUrlMaxLength);

        builder.Property(setting => setting.Speed).HasPrecision(4, 1).IsRequired();

        builder.Property(setting => setting.Semitones).IsRequired();

        builder.Property(setting => setting.UseFlats).IsRequired();

        builder.Property(setting => setting.Autoscroll).IsRequired();

        builder.Property(setting => setting.SyncVideo).IsRequired();

        builder.Property(setting => setting.CreatedOnUtc).IsRequired();

        builder.Property(setting => setting.ModifiedOnUtc);
    }
}
