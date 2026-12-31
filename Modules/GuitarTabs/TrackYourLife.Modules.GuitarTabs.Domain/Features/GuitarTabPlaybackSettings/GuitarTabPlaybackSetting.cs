using TrackYourLife.Modules.GuitarTabs.Domain.Features.GuitarTabDevices;
using TrackYourLife.SharedLib.Domain.Errors;
using TrackYourLife.SharedLib.Domain.Ids;
using TrackYourLife.SharedLib.Domain.Primitives;
using TrackYourLife.SharedLib.Domain.Results;
using TrackYourLife.SharedLib.Domain.Utils;

namespace TrackYourLife.Modules.GuitarTabs.Domain.Features.GuitarTabPlaybackSettings;

public sealed class GuitarTabPlaybackSetting : Entity<GuitarTabPlaybackSettingId>, IAuditableEntity
{
    public const int TabUrlMaxLength = 500;
    public const decimal DefaultSpeed = 0.2m;
    public const decimal MinSpeed = 0.1m;
    public const decimal MaxSpeed = 20m;
    public const int MinSemitones = -11;
    public const int MaxSemitones = 11;
    public const bool DefaultAutoscroll = true;
    public const bool DefaultSyncVideo = true;
    public const bool DefaultUseFlats = false;
    public const int DefaultSemitones = 0;

    public UserId UserId { get; private set; } = UserId.Empty;
    public GuitarTabDeviceId DeviceId { get; private set; } = null!;
    public string TabUrl { get; private set; } = string.Empty;
    public decimal Speed { get; private set; } = DefaultSpeed;
    public int Semitones { get; private set; }
    public bool UseFlats { get; private set; }
    public bool Autoscroll { get; private set; } = DefaultAutoscroll;
    public bool SyncVideo { get; private set; } = DefaultSyncVideo;
    public DateTime CreatedOnUtc { get; private set; }
    public DateTime? ModifiedOnUtc { get; private set; }

    private GuitarTabPlaybackSetting()
        : base() { }

    private GuitarTabPlaybackSetting(
        GuitarTabPlaybackSettingId id,
        UserId userId,
        GuitarTabDeviceId deviceId,
        string tabUrl,
        decimal speed,
        int semitones,
        bool useFlats,
        bool autoscroll,
        bool syncVideo,
        DateTime createdOnUtc
    )
        : base(id)
    {
        UserId = userId;
        DeviceId = deviceId;
        TabUrl = tabUrl;
        Speed = speed;
        Semitones = semitones;
        UseFlats = useFlats;
        Autoscroll = autoscroll;
        SyncVideo = syncVideo;
        CreatedOnUtc = createdOnUtc;
    }

    public static Result<GuitarTabPlaybackSetting> Create(
        GuitarTabPlaybackSettingId id,
        UserId userId,
        GuitarTabDeviceId deviceId,
        string tabUrl,
        decimal speed,
        int semitones,
        bool useFlats,
        bool autoscroll,
        bool syncVideo,
        DateTime createdOnUtc
    )
    {
        var result = Result.FirstFailureOrSuccess(
            Ensure.NotEmptyId(
                id,
                DomainErrors.ArgumentError.Empty(nameof(GuitarTabPlaybackSetting), nameof(id))
            ),
            Ensure.NotEmptyId(
                userId,
                DomainErrors.ArgumentError.Empty(nameof(GuitarTabPlaybackSetting), nameof(userId))
            ),
            Ensure.NotEmptyId(
                deviceId,
                DomainErrors.ArgumentError.Empty(nameof(GuitarTabPlaybackSetting), nameof(deviceId))
            ),
            Ensure.NotEmpty(
                tabUrl,
                DomainErrors.ArgumentError.Empty(nameof(GuitarTabPlaybackSetting), nameof(tabUrl))
            ),
            Ensure.NotEmpty(
                createdOnUtc,
                DomainErrors.ArgumentError.Empty(
                    nameof(GuitarTabPlaybackSetting),
                    nameof(createdOnUtc)
                )
            )
        );

        if (result.IsFailure)
        {
            return Result.Failure<GuitarTabPlaybackSetting>(result.Error);
        }

        if (tabUrl.Length > TabUrlMaxLength)
        {
            return Result.Failure<GuitarTabPlaybackSetting>(
                DomainErrors.ArgumentError.Invalid(nameof(GuitarTabPlaybackSetting), nameof(tabUrl))
            );
        }

        var settingsResult = ValidateSettings(speed, semitones);
        if (settingsResult.IsFailure)
        {
            return Result.Failure<GuitarTabPlaybackSetting>(settingsResult.Error);
        }

        return Result.Success(
            new GuitarTabPlaybackSetting(
                id,
                userId,
                deviceId,
                tabUrl,
                speed,
                semitones,
                useFlats,
                autoscroll,
                syncVideo,
                createdOnUtc
            )
        );
    }

    public Result UpdateSettings(
        decimal speed,
        int semitones,
        bool useFlats,
        bool autoscroll,
        bool syncVideo,
        DateTime modifiedOnUtc
    )
    {
        var result = Result.FirstFailureOrSuccess(
            ValidateSettings(speed, semitones),
            Ensure.NotEmpty(
                modifiedOnUtc,
                DomainErrors.ArgumentError.Empty(
                    nameof(GuitarTabPlaybackSetting),
                    nameof(modifiedOnUtc)
                )
            )
        );

        if (result.IsFailure)
        {
            return result;
        }

        Speed = speed;
        Semitones = semitones;
        UseFlats = useFlats;
        Autoscroll = autoscroll;
        SyncVideo = syncVideo;
        ModifiedOnUtc = modifiedOnUtc;
        return Result.Success();
    }

    private static Result ValidateSettings(decimal speed, int semitones)
    {
        if (
            decimal.Round(speed, 1, MidpointRounding.AwayFromZero) != speed
            || speed < MinSpeed
            || speed > MaxSpeed
        )
        {
            return Result.Failure(
                DomainErrors.ArgumentError.Invalid(nameof(GuitarTabPlaybackSetting), nameof(speed))
            );
        }

        if (semitones < MinSemitones || semitones > MaxSemitones)
        {
            return Result.Failure(
                DomainErrors.ArgumentError.Invalid(
                    nameof(GuitarTabPlaybackSetting),
                    nameof(semitones)
                )
            );
        }

        return Result.Success();
    }
}
