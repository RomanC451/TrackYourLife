using TrackYourLife.Modules.Reading.Contracts.Dtos;

namespace TrackYourLife.Modules.Reading.Application.Features.Reading.Queries.GetReadingShorts;

public sealed record GetReadingShortsQuery(IReadOnlyList<Guid>? ExcludeIds)
    : IQuery<ReadingShortsBatchDto>;
