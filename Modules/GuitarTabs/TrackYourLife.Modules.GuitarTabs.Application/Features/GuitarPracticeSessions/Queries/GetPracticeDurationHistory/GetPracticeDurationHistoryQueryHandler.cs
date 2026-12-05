using TrackYourLife.Modules.GuitarTabs.Application.Features.GuitarPracticeSessions.Models;
using TrackYourLife.Modules.GuitarTabs.Domain.Features.GuitarPracticeSessions;
using TrackYourLife.SharedLib.Application.Abstraction;

namespace TrackYourLife.Modules.GuitarTabs.Application.Features.GuitarPracticeSessions.Queries.GetPracticeDurationHistory;

internal sealed class GetPracticeDurationHistoryQueryHandler(
    IGuitarPracticeSessionsQuery guitarPracticeSessionsQuery,
    IUserIdentifierProvider userIdentifierProvider
)
    : IQueryHandler<
        GetPracticeDurationHistoryQuery,
        IReadOnlyList<GuitarPracticeDurationHistoryItemResponse>
    >
{
    public async Task<Result<IReadOnlyList<GuitarPracticeDurationHistoryItemResponse>>> Handle(
        GetPracticeDurationHistoryQuery request,
        CancellationToken cancellationToken
    )
    {
        var completed = await guitarPracticeSessionsQuery.GetCompletedByUserIdAndDateRangeAsync(
            userIdentifierProvider.UserId,
            request.StartDate,
            request.EndDate,
            cancellationToken
        );

        var durationByDate = completed
            .Select(session =>
            {
                var date = ResolveSessionDate(session);
                var durationSeconds = ResolveDurationSeconds(session);
                return (date, durationSeconds);
            })
            .GroupBy(x => x.date)
            .ToDictionary(g => g.Key, g => g.Select(x => x.durationSeconds).ToList());

        IReadOnlyList<GuitarPracticeDurationHistoryItemResponse> aggregated =
            request.OverviewType switch
            {
                GuitarPracticeOverviewType.Daily => GenerateDaily(
                    durationByDate,
                    request.StartDate,
                    request.EndDate
                ),
                GuitarPracticeOverviewType.Weekly => GenerateWeekly(
                    durationByDate,
                    request.StartDate,
                    request.EndDate
                ),
                GuitarPracticeOverviewType.Monthly => GenerateMonthly(
                    durationByDate,
                    request.StartDate,
                    request.EndDate
                ),
                GuitarPracticeOverviewType.Yearly => GenerateYearly(
                    durationByDate,
                    request.StartDate,
                    request.EndDate
                ),
                _ => GenerateDaily(durationByDate, request.StartDate, request.EndDate),
            };

        return Result.Success(aggregated);
    }

    private static DateOnly ResolveSessionDate(GuitarPracticeSessionReadModel session)
    {
        if (session.SessionDate.HasValue)
        {
            return session.SessionDate.Value;
        }

        if (session.FinishedOnUtc.HasValue)
        {
            return DateOnly.FromDateTime(session.FinishedOnUtc.Value);
        }

        return DateOnly.FromDateTime(session.StartedOnUtc);
    }

    private static double ResolveDurationSeconds(GuitarPracticeSessionReadModel session)
    {
        if (session.DurationSeconds.HasValue)
        {
            return session.DurationSeconds.Value;
        }

        if (session.FinishedOnUtc.HasValue)
        {
            return (session.FinishedOnUtc.Value - session.StartedOnUtc).TotalSeconds;
        }

        return 0d;
    }

    private static List<GuitarPracticeDurationHistoryItemResponse> GenerateDaily(
        Dictionary<DateOnly, List<double>> durationByDate,
        DateOnly startDate,
        DateOnly endDate
    )
    {
        var result = new List<GuitarPracticeDurationHistoryItemResponse>();
        var currentDate = startDate;
        while (currentDate <= endDate)
        {
            var values = durationByDate.GetValueOrDefault(currentDate, []);
            result.Add(
                new GuitarPracticeDurationHistoryItemResponse(
                    currentDate,
                    values.Sum(),
                    currentDate,
                    currentDate
                )
            );
            currentDate = currentDate.AddDays(1);
        }

        return result;
    }

    private static List<GuitarPracticeDurationHistoryItemResponse> GenerateWeekly(
        Dictionary<DateOnly, List<double>> durationByDate,
        DateOnly startDate,
        DateOnly endDate
    )
    {
        var weekGroups = durationByDate
            .GroupBy(kvp => GetStartOfWeek(kvp.Key))
            .Select(weekGroup =>
            {
                var weekStart = weekGroup.Key;
                var weekEnd = weekStart.AddDays(6);
                var value = weekGroup.SelectMany(kvp => kvp.Value).Sum();
                return new GuitarPracticeDurationHistoryItemResponse(
                    weekStart,
                    value,
                    weekStart,
                    weekEnd
                );
            })
            .OrderBy(w => w.Date)
            .ToList();

        var filledWeeks = new List<GuitarPracticeDurationHistoryItemResponse>();
        var currentWeekStart = GetStartOfWeek(startDate);
        var endWeekStart = GetStartOfWeek(endDate);

        while (currentWeekStart <= endWeekStart)
        {
            var existing = weekGroups.FirstOrDefault(w => w.Date == currentWeekStart);
            var weekEnd = currentWeekStart.AddDays(6);
            filledWeeks.Add(
                existing
                    ?? new GuitarPracticeDurationHistoryItemResponse(
                        currentWeekStart,
                        0,
                        currentWeekStart,
                        weekEnd
                    )
            );
            currentWeekStart = currentWeekStart.AddDays(7);
        }

        return filledWeeks;
    }

    private static List<GuitarPracticeDurationHistoryItemResponse> GenerateMonthly(
        Dictionary<DateOnly, List<double>> durationByDate,
        DateOnly startDate,
        DateOnly endDate
    )
    {
        var monthGroups = durationByDate
            .GroupBy(kvp => new { kvp.Key.Year, kvp.Key.Month })
            .Select(monthGroup =>
            {
                var firstDay = new DateOnly(monthGroup.Key.Year, monthGroup.Key.Month, 1);
                var lastDay = firstDay.AddMonths(1).AddDays(-1);
                var value = monthGroup.SelectMany(kvp => kvp.Value).Sum();
                return new GuitarPracticeDurationHistoryItemResponse(
                    firstDay,
                    value,
                    firstDay,
                    lastDay
                );
            })
            .OrderBy(w => w.Date)
            .ToList();

        var filledMonths = new List<GuitarPracticeDurationHistoryItemResponse>();
        var currentMonth = new DateOnly(startDate.Year, startDate.Month, 1);
        var endMonth = new DateOnly(endDate.Year, endDate.Month, 1);

        while (currentMonth <= endMonth)
        {
            var existing = monthGroups.FirstOrDefault(w => w.Date == currentMonth);
            var lastDay = currentMonth.AddMonths(1).AddDays(-1);
            filledMonths.Add(
                existing
                    ?? new GuitarPracticeDurationHistoryItemResponse(
                        currentMonth,
                        0,
                        currentMonth,
                        lastDay
                    )
            );
            currentMonth = currentMonth.AddMonths(1);
        }

        return filledMonths;
    }

    private static List<GuitarPracticeDurationHistoryItemResponse> GenerateYearly(
        Dictionary<DateOnly, List<double>> durationByDate,
        DateOnly startDate,
        DateOnly endDate
    )
    {
        var yearGroups = durationByDate
            .GroupBy(kvp => kvp.Key.Year)
            .Select(yearGroup =>
            {
                var firstDay = new DateOnly(yearGroup.Key, 1, 1);
                var lastDay = new DateOnly(yearGroup.Key, 12, 31);
                var value = yearGroup.SelectMany(kvp => kvp.Value).Sum();
                return new GuitarPracticeDurationHistoryItemResponse(
                    firstDay,
                    value,
                    firstDay,
                    lastDay
                );
            })
            .OrderBy(w => w.Date)
            .ToList();

        var filledYears = new List<GuitarPracticeDurationHistoryItemResponse>();
        var currentYear = new DateOnly(startDate.Year, 1, 1);
        var endYear = new DateOnly(endDate.Year, 1, 1);

        while (currentYear <= endYear)
        {
            var existing = yearGroups.FirstOrDefault(w => w.Date == currentYear);
            var lastDay = new DateOnly(currentYear.Year, 12, 31);
            filledYears.Add(
                existing
                    ?? new GuitarPracticeDurationHistoryItemResponse(
                        currentYear,
                        0,
                        currentYear,
                        lastDay
                    )
            );
            currentYear = currentYear.AddYears(1);
        }

        return filledYears;
    }

    private static DateOnly GetStartOfWeek(DateOnly date)
    {
        var daysToSubtract = date.DayOfWeek == DayOfWeek.Sunday ? 6 : (int)date.DayOfWeek - 1;
        return date.AddDays(-daysToSubtract);
    }
}
