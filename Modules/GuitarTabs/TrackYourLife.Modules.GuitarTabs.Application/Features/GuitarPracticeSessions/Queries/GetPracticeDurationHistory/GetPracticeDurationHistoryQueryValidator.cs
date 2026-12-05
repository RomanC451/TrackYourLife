using FluentValidation;

namespace TrackYourLife.Modules.GuitarTabs.Application.Features.GuitarPracticeSessions.Queries.GetPracticeDurationHistory;

internal sealed class GetPracticeDurationHistoryQueryValidator
    : AbstractValidator<GetPracticeDurationHistoryQuery>
{
    public GetPracticeDurationHistoryQueryValidator()
    {
        RuleFor(query => query.OverviewType).IsInEnum();
        RuleFor(query => query.StartDate).NotEmpty();
        RuleFor(query => query.EndDate).NotEmpty();
        RuleFor(query => query.EndDate)
            .GreaterThanOrEqualTo(query => query.StartDate)
            .WithMessage("End date must be on or after start date.");
    }
}
