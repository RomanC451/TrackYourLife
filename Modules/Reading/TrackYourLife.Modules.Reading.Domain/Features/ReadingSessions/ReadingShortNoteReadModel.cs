using TrackYourLife.Modules.Reading.Domain.Features.Books;

namespace TrackYourLife.Modules.Reading.Domain.Features.ReadingSessions;

public sealed record ReadingShortNoteReadModel(
    ReadingSessionNoteId Id,
    BookId BookId,
    string BookTitle,
    string BookAuthor,
    string ChapterTitle,
    string Content,
    DateTime CreatedOnUtc
);
