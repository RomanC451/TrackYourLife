using FluentValidation;

namespace TrackYourLife.Modules.GuitarTabs.Application.Features.GuitarTabPlays.Queries.GetMostPlayedGuitarTabs;

internal sealed class GetMostPlayedGuitarTabsQueryValidator
    : AbstractValidator<GetMostPlayedGuitarTabsQuery>
{
    public GetMostPlayedGuitarTabsQueryValidator()
    {
        RuleFor(query => query.StartDate).NotEmpty();
        RuleFor(query => query.EndDate).NotEmpty();
        RuleFor(query => query.EndDate)
            .GreaterThanOrEqualTo(query => query.StartDate)
            .WithMessage("End date must be on or after start date.");
        RuleFor(query => query.Limit).InclusiveBetween(1, 100);
    }
}
