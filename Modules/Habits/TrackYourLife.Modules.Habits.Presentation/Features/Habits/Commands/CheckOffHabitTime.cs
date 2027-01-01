using TrackYourLife.Modules.Habits.Application.Features.Habits.Commands.CheckOffHabitTime;
using TrackYourLife.Modules.Habits.Domain.Features.Habits;

namespace TrackYourLife.Modules.Habits.Presentation.Features.Habits.Commands;

internal sealed record CheckOffHabitTimeRequest(TimeOnly Time);

internal sealed class CheckOffHabitTime(ISender sender) : Endpoint<CheckOffHabitTimeRequest, IResult>
{
    public override void Configure()
    {
        Post("/good/{id}/check-offs");
        Group<HabitsGroup>();
        Description(x =>
            x.Produces(StatusCodes.Status204NoContent)
                .ProducesProblemFE<ProblemDetails>(StatusCodes.Status400BadRequest)
        );
    }

    public override async Task<IResult> ExecuteAsync(
        CheckOffHabitTimeRequest req,
        CancellationToken ct
    )
    {
        var id = Route<HabitId>("id")!;
        return await Result
            .Create(new CheckOffHabitTimeCommand(id, req.Time))
            .BindAsync(command => sender.Send(command, ct))
            .ToActionResultAsync();
    }
}
