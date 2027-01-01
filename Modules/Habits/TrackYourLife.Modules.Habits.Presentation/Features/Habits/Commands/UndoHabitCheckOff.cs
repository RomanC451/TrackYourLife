using TrackYourLife.Modules.Habits.Application.Features.Habits.Commands.UndoHabitCheckOff;
using TrackYourLife.Modules.Habits.Domain.Features.Habits;

namespace TrackYourLife.Modules.Habits.Presentation.Features.Habits.Commands;

internal sealed record UndoHabitCheckOffRequest(TimeOnly Time);

internal sealed class UndoHabitCheckOff(ISender sender) : Endpoint<UndoHabitCheckOffRequest, IResult>
{
    public override void Configure()
    {
        Delete("/good/{id}/check-offs");
        Group<HabitsGroup>();
        Description(x =>
            x.Produces(StatusCodes.Status204NoContent)
                .ProducesProblemFE<ProblemDetails>(StatusCodes.Status400BadRequest)
        );
    }

    public override async Task<IResult> ExecuteAsync(
        UndoHabitCheckOffRequest req,
        CancellationToken ct
    )
    {
        var id = Route<HabitId>("id")!;
        return await Result
            .Create(new UndoHabitCheckOffCommand(id, req.Time))
            .BindAsync(command => sender.Send(command, ct))
            .ToActionResultAsync();
    }
}
