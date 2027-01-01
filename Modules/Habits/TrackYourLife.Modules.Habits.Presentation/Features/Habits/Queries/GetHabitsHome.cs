using TrackYourLife.Modules.Habits.Application.Features.Habits.Queries.GetHabitsHome;
using TrackYourLife.Modules.Habits.Contracts.Dtos;

namespace TrackYourLife.Modules.Habits.Presentation.Features.Habits.Queries;

internal sealed class GetHabitsHome(ISender sender) : EndpointWithoutRequest<IResult>
{
    public override void Configure()
    {
        Get("/home");
        Group<HabitsGroup>();
        Description(x => x.Produces<HabitsHomeDto>(StatusCodes.Status200OK));
    }

    public override async Task<IResult> ExecuteAsync(CancellationToken ct)
    {
        return await Result
            .Create(new GetHabitsHomeQuery())
            .BindAsync(query => sender.Send(query, ct))
            .ToActionResultAsync(home => home);
    }
}
