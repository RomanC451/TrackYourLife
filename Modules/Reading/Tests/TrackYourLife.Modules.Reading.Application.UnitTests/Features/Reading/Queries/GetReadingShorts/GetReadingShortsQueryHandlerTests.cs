using TrackYourLife.Modules.Reading.Application.Features.Reading.Queries.GetReadingShorts;
using TrackYourLife.Modules.Reading.Domain.Features.Books;
using TrackYourLife.Modules.Reading.Domain.Features.ReadingSessions;
using TrackYourLife.SharedLib.Application.Abstraction;
using TrackYourLife.SharedLib.Domain.Ids;

namespace TrackYourLife.Modules.Reading.Application.UnitTests.Features.Reading.Queries.GetReadingShorts;

public class GetReadingShortsQueryHandlerTests
{
    private readonly IUserIdentifierProvider _userIdentifierProvider;
    private readonly IReadingSessionNotesQuery _readingSessionNotesQuery;
    private readonly GetReadingShortsQueryHandler _handler;
    private readonly UserId _userId;

    public GetReadingShortsQueryHandlerTests()
    {
        _userIdentifierProvider = Substitute.For<IUserIdentifierProvider>();
        _readingSessionNotesQuery = Substitute.For<IReadingSessionNotesQuery>();
        _handler = new GetReadingShortsQueryHandler(
            _readingSessionNotesQuery,
            _userIdentifierProvider
        );
        _userId = UserId.NewId();
        _userIdentifierProvider.UserId.Returns(_userId);
    }

    [Fact]
    public async Task Handle_WhenNotesExist_ShouldReturnMappedBatch()
    {
        var note = CreateNote("A memorable quote");
        _readingSessionNotesQuery
            .CountByUserIdAsync(_userId, Arg.Any<CancellationToken>())
            .Returns(1);
        _readingSessionNotesQuery
            .GetRandomShortNotesByUserIdAsync(
                _userId,
                Arg.Any<IReadOnlyCollection<ReadingSessionNoteId>>(),
                GetReadingShortsQueryHandler.BatchSize,
                Arg.Any<CancellationToken>()
            )
            .Returns([note]);

        var result = await _handler.Handle(new GetReadingShortsQuery([]), default);

        result.IsSuccess.Should().BeTrue();
        result.Value.Total.Should().Be(1);
        result.Value.Cycled.Should().BeFalse();
        result.Value.Notes.Should().ContainSingle();
        result.Value.Notes[0].Text.Should().Be("A memorable quote");
        result.Value.Notes[0].BookTitle.Should().Be("Flow Book");
        result.Value.Notes[0].BookAuthor.Should().Be("Author");
        result.Value.Notes[0].ChapterTitle.Should().Be("Cap. 1 — Start");
    }

    [Fact]
    public async Task Handle_WhenEveryNoteWasSeen_ShouldCycleAndSkipTheLastShownNote()
    {
        var lastNoteId = ReadingSessionNoteId.NewId();
        var nextNote = CreateNote("Next pass");
        _readingSessionNotesQuery
            .CountByUserIdAsync(_userId, Arg.Any<CancellationToken>())
            .Returns(2);
        _readingSessionNotesQuery
            .GetRandomShortNotesByUserIdAsync(
                _userId,
                Arg.Is<IReadOnlyCollection<ReadingSessionNoteId>>(ids => ids.Count == 2),
                GetReadingShortsQueryHandler.BatchSize,
                Arg.Any<CancellationToken>()
            )
            .Returns([]);
        _readingSessionNotesQuery
            .GetRandomShortNotesByUserIdAsync(
                _userId,
                Arg.Is<IReadOnlyCollection<ReadingSessionNoteId>>(ids =>
                    ids.Count == 1 && ids.Single() == lastNoteId
                ),
                GetReadingShortsQueryHandler.BatchSize,
                Arg.Any<CancellationToken>()
            )
            .Returns([nextNote]);

        var result = await _handler.Handle(
            new GetReadingShortsQuery([Guid.NewGuid(), lastNoteId.Value]),
            default
        );

        result.IsSuccess.Should().BeTrue();
        result.Value.Cycled.Should().BeTrue();
        result.Value.Notes.Should().ContainSingle(note => note.Text == "Next pass");
    }

    [Fact]
    public async Task Handle_WhenNoNotesExist_ShouldReturnEmptyBatch()
    {
        _readingSessionNotesQuery
            .CountByUserIdAsync(_userId, Arg.Any<CancellationToken>())
            .Returns(0);
        _readingSessionNotesQuery
            .GetRandomShortNotesByUserIdAsync(
                _userId,
                Arg.Any<IReadOnlyCollection<ReadingSessionNoteId>>(),
                GetReadingShortsQueryHandler.BatchSize,
                Arg.Any<CancellationToken>()
            )
            .Returns([]);

        var result = await _handler.Handle(new GetReadingShortsQuery(null), default);

        result.IsSuccess.Should().BeTrue();
        result.Value.Total.Should().Be(0);
        result.Value.Cycled.Should().BeFalse();
        result.Value.Notes.Should().BeEmpty();
    }

    private static ReadingShortNoteReadModel CreateNote(string content) =>
        new(
            ReadingSessionNoteId.NewId(),
            BookId.NewId(),
            "Flow Book",
            "Author",
            "Cap. 1 — Start",
            content,
            DateTime.UtcNow
        );
}
