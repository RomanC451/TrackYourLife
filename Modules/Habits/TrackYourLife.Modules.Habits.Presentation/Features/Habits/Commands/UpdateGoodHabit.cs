using TrackYourLife.Modules.Habits.Application.Features.Habits.Commands.UpdateGoodHabit;
using TrackYourLife.Modules.Habits.Domain.Features.Habits;

namespace TrackYourLife.Modules.Habits.Presentation.Features.Habits.Commands;

internal sealed record UpdateGoodHabitRequest(
    string Name,
    IReadOnlyList<DayOfWeek> Weekdays,
    IReadOnlyList<TimeOnly> Times
);

internal sealed class UpdateGoodHabit(ISender sender) : Endpoint<UpdateGoodHabitRequest, IResult>
{
    public override void Configure()
    {
        Put("/good/{id}");
        Group<HabitsGroup>();
        Description(x =>
            x.Produces(StatusCodes.Status204NoContent)
                .ProducesProblemFE<ProblemDetails>(StatusCodes.Status400BadRequest)
                .ProducesProblemFE<ProblemDetails>(StatusCodes.Status404NotFound)
        );
    }

    public override async Task<IResult> ExecuteAsync(
        UpdateGoodHabitRequest req,
        CancellationToken ct
    )
    {
        var id = Route<HabitId>("id")!;
        return await Result
            .Create(new UpdateGoodHabitCommand(id, req.Name, req.Weekdays, req.Times))
            .BindAsync(command => sender.Send(command, ct))
            .ToActionResultAsync();
    }
}
