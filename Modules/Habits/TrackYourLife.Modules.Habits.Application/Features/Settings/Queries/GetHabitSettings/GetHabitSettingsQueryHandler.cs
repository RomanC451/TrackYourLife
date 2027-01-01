using TrackYourLife.Modules.Habits.Contracts.Dtos;
using TrackYourLife.Modules.Habits.Domain.Features.Habits;
using TrackYourLife.SharedLib.Application.Abstraction;

namespace TrackYourLife.Modules.Habits.Application.Features.Settings.Queries.GetHabitSettings;

internal sealed class GetHabitSettingsQueryHandler(
    IHabitsQuery habitsQuery,
    IUserIdentifierProvider userIdentifierProvider
) : IQueryHandler<GetHabitSettingsQuery, HabitSettingsDto>
{
    public async Task<Result<HabitSettingsDto>> Handle(
        GetHabitSettingsQuery request,
        CancellationToken cancellationToken
    )
    {
        var settings = await habitsQuery.GetSettingsByUserIdAsync(
            userIdentifierProvider.UserId,
            cancellationToken
        );

        return Result.Success(new HabitSettingsDto(settings?.TimeZoneId));
    }
}
