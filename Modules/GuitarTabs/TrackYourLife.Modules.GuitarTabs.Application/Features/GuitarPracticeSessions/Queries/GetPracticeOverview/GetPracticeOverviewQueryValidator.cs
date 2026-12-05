using FluentValidation;

namespace TrackYourLife.Modules.GuitarTabs.Application.Features.GuitarPracticeSessions.Queries.GetPracticeOverview;

internal sealed class GetPracticeOverviewQueryValidator : AbstractValidator<GetPracticeOverviewQuery>
{
    public GetPracticeOverviewQueryValidator()
    {
        RuleFor(query => query.StartDate).NotEmpty();
        RuleFor(query => query.EndDate).NotEmpty();
        RuleFor(query => query.EndDate)
            .GreaterThanOrEqualTo(query => query.StartDate)
            .WithMessage("End date must be on or after start date.");
    }
}
