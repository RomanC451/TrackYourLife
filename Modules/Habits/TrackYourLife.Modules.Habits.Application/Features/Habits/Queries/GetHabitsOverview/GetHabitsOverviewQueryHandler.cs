using TrackYourLife.Modules.Habits.Application.Services;
using TrackYourLife.Modules.Habits.Contracts.Dtos;
using TrackYourLife.Modules.Habits.Domain.Features.Habits;
using TrackYourLife.SharedLib.Application.Abstraction;

namespace TrackYourLife.Modules.Habits.Application.Features.Habits.Queries.GetHabitsOverview;

internal sealed class GetHabitsOverviewQueryHandler(
    IHabitsQuery habitsQuery,
    HabitAccountClock clock,
    IUserIdentifierProvider userIdentifierProvider
) : IQueryHandler<GetHabitsOverviewQuery, HabitsOverviewDto>
{
    public async Task<Result<HabitsOverviewDto>> Handle(
        GetHabitsOverviewQuery request,
        CancellationToken cancellationToken
    )
    {
        var settings = await habitsQuery.GetSettingsByUserIdAsync(
            userIdentifierProvider.UserId,
            cancellationToken
        );
        if (settings is null)
        {
            return Result.Failure<HabitsOverviewDto>(HabitErrors.TimeZoneRequired);
        }

        var today = clock.Today(settings.TimeZoneId);
        var habits = await habitsQuery.GetByUserIdAsync(
            userIdentifierProvider.UserId,
            cancellationToken
        );

        var good = habits
            .Where(h => h.Kind == HabitKind.Good)
            .OrderBy(h => h.CreatedOnUtc)
            .Select(h => HabitOverviewMapper.ToGoodDto(h.ToHabit(), today))
            .ToList();
        var bad = habits
            .Where(h => h.Kind == HabitKind.Bad)
            .OrderBy(h => h.CreatedOnUtc)
            .Select(h => HabitOverviewMapper.ToBadDto(h.ToHabit(), today))
            .ToList();

        return Result.Success(new HabitsOverviewDto(settings.TimeZoneId, today, good, bad));
    }
}
