using TrackYourLife.Modules.Habits.Application.Features.Settings.Commands.SaveHabitTimeZone;

namespace TrackYourLife.Modules.Habits.Presentation.Features.Habits.Commands;

internal sealed record SaveHabitTimeZoneRequest(string TimeZoneId);

internal sealed class SaveHabitTimeZone(ISender sender) : Endpoint<SaveHabitTimeZoneRequest, IResult>
{
    public override void Configure()
    {
        Put("/settings/timezone");
        Group<HabitsGroup>();
        Description(x =>
            x.Produces(StatusCodes.Status204NoContent)
                .ProducesProblemFE<ProblemDetails>(StatusCodes.Status400BadRequest)
        );
    }

    public override async Task<IResult> ExecuteAsync(
        SaveHabitTimeZoneRequest req,
        CancellationToken ct
    )
    {
        return await Result
            .Create(new SaveHabitTimeZoneCommand(req.TimeZoneId))
            .BindAsync(command => sender.Send(command, ct))
            .ToActionResultAsync();
    }
}
