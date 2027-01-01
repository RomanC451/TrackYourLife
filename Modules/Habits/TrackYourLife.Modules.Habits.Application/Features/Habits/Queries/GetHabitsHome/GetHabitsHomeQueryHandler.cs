using TrackYourLife.Modules.Habits.Application.Services;
using TrackYourLife.Modules.Habits.Contracts.Dtos;
using TrackYourLife.Modules.Habits.Domain.Features.Habits;
using TrackYourLife.SharedLib.Application.Abstraction;

namespace TrackYourLife.Modules.Habits.Application.Features.Habits.Queries.GetHabitsHome;

internal sealed class GetHabitsHomeQueryHandler(
    IHabitsQuery habitsQuery,
    HabitAccountClock clock,
    IUserIdentifierProvider userIdentifierProvider
) : IQueryHandler<GetHabitsHomeQuery, HabitsHomeDto>
{
    public async Task<Result<HabitsHomeDto>> Handle(
        GetHabitsHomeQuery request,
        CancellationToken cancellationToken
    )
    {
        var settings = await habitsQuery.GetSettingsByUserIdAsync(
            userIdentifierProvider.UserId,
            cancellationToken
        );
        if (settings is null)
        {
            return Result.Success(
                new HabitsHomeDto(null, null, [], [])
            );
        }

        var today = clock.Today(settings.TimeZoneId);
        var habits = await habitsQuery.GetByUserIdAsync(
            userIdentifierProvider.UserId,
            cancellationToken
        );

        var remaining = habits
            .Where(h => h.Kind == HabitKind.Good)
            .OrderBy(h => h.CreatedOnUtc)
            .Select(h => HabitOverviewMapper.ToHomeGoodDto(h.ToHabit(), today))
            .Where(h => h.RemainingTimes.Count > 0)
            .ToList();

        var bad = habits
            .Where(h => h.Kind == HabitKind.Bad)
            .OrderBy(h => h.CreatedOnUtc)
            .Select(h => new HomeBadHabitDto(h.Id.Value, h.Name, h.ToHabit().TimerStartedAtUtc()))
            .ToList();

        return Result.Success(new HabitsHomeDto(settings.TimeZoneId, today, remaining, bad));
    }
}
