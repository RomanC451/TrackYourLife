using Microsoft.EntityFrameworkCore;
using TrackYourLife.Modules.GuitarTabs.Domain.Features.GuitarTabPlays;
using TrackYourLife.SharedLib.Domain.Ids;

namespace TrackYourLife.Modules.GuitarTabs.Infrastructure.Data.GuitarTabPlays;

internal sealed class GuitarTabPlaysQuery(GuitarTabsReadDbContext dbContext) : IGuitarTabPlaysQuery
{
    public async Task<IReadOnlyList<GuitarTabMostPlayedReadModel>> GetMostPlayedByUserIdAndDateRangeAsync(
        UserId userId,
        DateOnly startDate,
        DateOnly endDate,
        int limit,
        CancellationToken cancellationToken = default
    )
    {
        var startUtc = startDate.ToDateTime(TimeOnly.MinValue, DateTimeKind.Utc);
        var endUtcExclusive = endDate.AddDays(1).ToDateTime(TimeOnly.MinValue, DateTimeKind.Utc);

        var finishedPlays = await dbContext
            .GuitarTabPlays.Where(play =>
                play.UserId == userId
                && play.EndedOnUtc != null
                && play.EndedOnUtc >= startUtc
                && play.EndedOnUtc < endUtcExclusive
            )
            .ToListAsync(cancellationToken);

        return finishedPlays
            .Where(play => ResolvedDurationSeconds(play) >= GuitarTabPlay.MinCountedDurationSeconds)
            .GroupBy(play => play.TabUrl)
            .Select(group =>
            {
                var latest = group.OrderByDescending(play => play.EndedOnUtc).First();
                var totalDurationSeconds = group.Sum(play => (long)ResolvedDurationSeconds(play));

                return new GuitarTabMostPlayedReadModel(
                    group.Key,
                    latest.SongName,
                    latest.ArtistName,
                    group.Count(),
                    totalDurationSeconds
                );
            })
            .OrderByDescending(item => item.PlayCount)
            .ThenByDescending(item => item.TotalDurationSeconds)
            .ThenBy(item => item.SongName)
            .Take(limit)
            .ToList();
    }

    private static int ResolvedDurationSeconds(GuitarTabPlayReadModel play)
    {
        if (play.DurationSeconds.HasValue)
        {
            return play.DurationSeconds.Value;
        }

        if (play.EndedOnUtc.HasValue)
        {
            return (int)(play.EndedOnUtc.Value - play.StartedOnUtc).TotalSeconds;
        }

        return 0;
    }
}
