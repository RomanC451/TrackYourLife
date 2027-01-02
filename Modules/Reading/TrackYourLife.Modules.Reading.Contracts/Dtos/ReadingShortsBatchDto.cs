namespace TrackYourLife.Modules.Reading.Contracts.Dtos;

public sealed record ReadingShortsBatchDto(
    IReadOnlyList<ReadingShortNoteDto> Notes,
    int Total,
    bool Cycled
);
