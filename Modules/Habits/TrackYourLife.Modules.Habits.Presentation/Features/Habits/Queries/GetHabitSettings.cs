using TrackYourLife.Modules.Habits.Application.Features.Settings.Queries.GetHabitSettings;
using TrackYourLife.Modules.Habits.Contracts.Dtos;

namespace TrackYourLife.Modules.Habits.Presentation.Features.Habits.Queries;

internal sealed class GetHabitSettings(ISender sender) : EndpointWithoutRequest<IResult>
{
    public override void Configure()
    {
        Get("/settings");
        Group<HabitsGroup>();
        Description(x => x.Produces<HabitSettingsDto>(StatusCodes.Status200OK));
    }

    public override async Task<IResult> ExecuteAsync(CancellationToken ct)
    {
        return await Result
            .Create(new GetHabitSettingsQuery())
            .BindAsync(query => sender.Send(query, ct))
            .ToActionResultAsync(settings => settings);
    }
}
