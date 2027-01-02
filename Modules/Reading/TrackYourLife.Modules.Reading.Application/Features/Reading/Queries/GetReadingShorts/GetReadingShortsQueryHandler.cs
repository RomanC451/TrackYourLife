using TrackYourLife.Modules.Reading.Contracts.Dtos;
using TrackYourLife.Modules.Reading.Domain.Features.ReadingSessions;
using TrackYourLife.SharedLib.Application.Abstraction;

namespace TrackYourLife.Modules.Reading.Application.Features.Reading.Queries.GetReadingShorts;

internal sealed class GetReadingShortsQueryHandler(
    IReadingSessionNotesQuery readingSessionNotesQuery,
    IUserIdentifierProvider userIdentifierProvider
) : IQueryHandler<GetReadingShortsQuery, ReadingShortsBatchDto>
{
    public const int BatchSize = 12;
    public const int MaxSeenIds = 500;

    public async Task<Result<ReadingShortsBatchDto>> Handle(
        GetReadingShortsQuery request,
        CancellationToken cancellationToken
    )
    {
        var userId = userIdentifierProvider.UserId;
        var seen = ParseSeenIds(request.ExcludeIds);
        var total = await readingSessionNotesQuery.CountByUserIdAsync(
            userId,
            cancellationToken
        );

        var notes = await readingSessionNotesQuery.GetRandomShortNotesByUserIdAsync(
            userId,
            seen,
            BatchSize,
            cancellationToken
        );

        var cycled = false;
        if (notes.Count == 0 && total > 0)
        {
            cycled = true;
            var lastShown = seen.Count > 0 ? seen[^1] : (ReadingSessionNoteId?)null;
            IReadOnlyCollection<ReadingSessionNoteId> cycleExclude =
                lastShown is null ? [] : [lastShown];

            notes = await readingSessionNotesQuery.GetRandomShortNotesByUserIdAsync(
                userId,
                cycleExclude,
                BatchSize,
                cancellationToken
            );

            if (notes.Count == 0)
            {
                notes = await readingSessionNotesQuery.GetRandomShortNotesByUserIdAsync(
                    userId,
                    [],
                    BatchSize,
                    cancellationToken
                );
            }
        }

        return Result.Success(
            new ReadingShortsBatchDto(
                notes.Select(MapNote).ToList(),
                total,
                cycled
            )
        );
    }

    private static List<ReadingSessionNoteId> ParseSeenIds(IReadOnlyList<Guid>? excludeIds)
    {
        if (excludeIds is null || excludeIds.Count == 0)
        {
            return [];
        }

        var seen = new List<ReadingSessionNoteId>();
        var unique = new HashSet<Guid>();
        foreach (var id in excludeIds)
        {
            if (id == Guid.Empty || !unique.Add(id))
            {
                continue;
            }

            seen.Add(ReadingSessionNoteId.Create(id));
        }

        if (seen.Count > MaxSeenIds)
        {
            seen = seen.Skip(seen.Count - MaxSeenIds).ToList();
        }

        return seen;
    }

    private static ReadingShortNoteDto MapNote(ReadingShortNoteReadModel note) =>
        new(
            note.Id.Value,
            note.Content,
            note.ChapterTitle,
            note.CreatedOnUtc,
            note.BookId.Value,
            note.BookTitle,
            note.BookAuthor
        );
}
