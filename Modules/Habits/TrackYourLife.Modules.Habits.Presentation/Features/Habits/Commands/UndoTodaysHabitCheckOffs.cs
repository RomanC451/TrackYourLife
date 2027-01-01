using TrackYourLife.Modules.Habits.Application.Features.Habits.Commands.UndoTodaysHabitCheckOffs;
using TrackYourLife.Modules.Habits.Domain.Features.Habits;

namespace TrackYourLife.Modules.Habits.Presentation.Features.Habits.Commands;

internal sealed class UndoTodaysHabitCheckOffs(ISender sender) : EndpointWithoutRequest<IResult>
{
    public override void Configure()
    {
        Delete("/good/{id}/check-offs/today");
        Group<HabitsGroup>();
        Description(x =>
            x.Produces(StatusCodes.Status204NoContent)
                .ProducesProblemFE<ProblemDetails>(StatusCodes.Status400BadRequest)
        );
    }

    public override async Task<IResult> ExecuteAsync(CancellationToken ct)
    {
        return await Result
            .Create(new UndoTodaysHabitCheckOffsCommand(Route<HabitId>("id")!))
            .BindAsync(command => sender.Send(command, ct))
            .ToActionResultAsync();
    }
}
