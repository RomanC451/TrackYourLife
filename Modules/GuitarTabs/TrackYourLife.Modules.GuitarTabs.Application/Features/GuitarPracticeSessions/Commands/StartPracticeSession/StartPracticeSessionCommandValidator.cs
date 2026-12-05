using FluentValidation;
using TrackYourLife.Modules.GuitarTabs.Domain.Features.GuitarPracticeSessions;

namespace TrackYourLife.Modules.GuitarTabs.Application.Features.GuitarPracticeSessions.Commands.StartPracticeSession;

internal sealed class StartPracticeSessionCommandValidator
    : AbstractValidator<StartPracticeSessionCommand>
{
    public StartPracticeSessionCommandValidator()
    {
        RuleFor(command => command.SourceKind).IsInEnum();

        RuleFor(command => command.SourceLabel)
            .NotEmpty()
            .MaximumLength(GuitarPracticeSession.SourceLabelMaxLength);

        RuleFor(command => command.CurrentTabUrl)
            .NotEmpty()
            .MaximumLength(GuitarPracticeSession.TabUrlMaxLength);

        RuleFor(command => command.SongName)
            .NotEmpty()
            .MaximumLength(GuitarPracticeSession.SongNameMaxLength);

        RuleFor(command => command.ArtistName)
            .NotEmpty()
            .MaximumLength(GuitarPracticeSession.ArtistNameMaxLength);

        RuleFor(command => command.PlaylistId)
            .NotEmpty()
            .When(command => command.SourceKind == GuitarPracticeSourceKind.Playlist);

        RuleFor(command => command.PlaylistId)
            .Empty()
            .When(command => command.SourceKind == GuitarPracticeSourceKind.Favorites);
    }
}
