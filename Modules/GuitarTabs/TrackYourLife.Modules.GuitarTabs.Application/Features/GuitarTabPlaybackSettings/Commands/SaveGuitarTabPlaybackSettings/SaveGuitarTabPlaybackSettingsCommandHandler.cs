using TrackYourLife.Modules.GuitarTabs.Application.Features.GuitarTabSearch;
using TrackYourLife.Modules.GuitarTabs.Domain.Features.GuitarTabDevices;
using TrackYourLife.Modules.GuitarTabs.Domain.Features.GuitarTabPlaybackSettings;
using TrackYourLife.SharedLib.Application.Abstraction;
using TrackYourLife.SharedLib.Domain.Errors;

namespace TrackYourLife.Modules.GuitarTabs.Application.Features.GuitarTabPlaybackSettings.Commands.SaveGuitarTabPlaybackSettings;

internal sealed class SaveGuitarTabPlaybackSettingsCommandHandler(
    IUserIdentifierProvider userIdentifierProvider,
    IGuitarTabPlaybackSettingsRepository guitarTabPlaybackSettingsRepository,
    IDateTimeProvider dateTimeProvider
) : ICommandHandler<SaveGuitarTabPlaybackSettingsCommand>
{
    public async Task<Result> Handle(
        SaveGuitarTabPlaybackSettingsCommand request,
        CancellationToken cancellationToken
    )
    {
        if (!UltimateGuitarTabUrl.TryCreate(request.TabUrl, out var tabUrl))
        {
            return Result.Failure(
                DomainErrors.ArgumentError.Invalid(
                    nameof(SaveGuitarTabPlaybackSettingsCommand),
                    nameof(request.TabUrl)
                )
            );
        }

        var deviceId = GuitarTabDeviceId.Create(request.DeviceId);
        var existing = await guitarTabPlaybackSettingsRepository.GetByUserDeviceAndUrlAsync(
            userIdentifierProvider.UserId,
            deviceId,
            tabUrl.AbsoluteUri,
            cancellationToken
        );

        if (existing is not null)
        {
            var updateResult = existing.UpdateSettings(
                request.Speed,
                request.Semitones,
                request.UseFlats,
                request.Autoscroll,
                request.SyncVideo,
                dateTimeProvider.UtcNow
            );

            if (updateResult.IsFailure)
            {
                return updateResult;
            }

            guitarTabPlaybackSettingsRepository.Update(existing);
            return Result.Success();
        }

        var createResult = GuitarTabPlaybackSetting.Create(
            GuitarTabPlaybackSettingId.NewId(),
            userIdentifierProvider.UserId,
            deviceId,
            tabUrl.AbsoluteUri,
            request.Speed,
            request.Semitones,
            request.UseFlats,
            request.Autoscroll,
            request.SyncVideo,
            dateTimeProvider.UtcNow
        );

        if (createResult.IsFailure)
        {
            return Result.Failure(createResult.Error);
        }

        await guitarTabPlaybackSettingsRepository.AddAsync(createResult.Value, cancellationToken);
        return Result.Success();
    }
}
