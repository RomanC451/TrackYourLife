namespace TrackYourLife.Modules.Reading.Contracts.Dtos;

public sealed record ReadingShortNoteDto(
    Guid Id,
    string Text,
    string ChapterTitle,
    DateTime CreatedAt,
    Guid BookId,
    string BookTitle,
    string BookAuthor
);
