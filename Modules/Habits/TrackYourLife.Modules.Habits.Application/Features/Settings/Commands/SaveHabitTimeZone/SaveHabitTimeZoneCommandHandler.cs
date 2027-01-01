using TrackYourLife.Modules.Habits.Domain.Features.Habits;
using TrackYourLife.SharedLib.Application.Abstraction;

namespace TrackYourLife.Modules.Habits.Application.Features.Settings.Commands.SaveHabitTimeZone;

internal sealed class SaveHabitTimeZoneCommandHandler(
    IHabitAccountSettingsRepository settingsRepository,
    IUserIdentifierProvider userIdentifierProvider
) : ICommandHandler<SaveHabitTimeZoneCommand>
{
    public async Task<Result> Handle(
        SaveHabitTimeZoneCommand command,
        CancellationToken cancellationToken
    )
    {
        var existing = await settingsRepository.GetByUserIdAsync(
            userIdentifierProvider.UserId,
            cancellationToken
        );

        if (existing is null)
        {
            var created = HabitAccountSettings.Create(
                userIdentifierProvider.UserId,
                command.TimeZoneId
            );
            if (created.IsFailure)
            {
                return Result.Failure(created.Error);
            }

            await settingsRepository.AddAsync(created.Value, cancellationToken);
            return Result.Success();
        }

        return existing.UpdateTimeZone(command.TimeZoneId);
    }
}
