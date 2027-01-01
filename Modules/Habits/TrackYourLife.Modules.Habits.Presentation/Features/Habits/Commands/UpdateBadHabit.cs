using TrackYourLife.Modules.Habits.Application.Features.Habits.Commands.UpdateBadHabit;
using TrackYourLife.Modules.Habits.Domain.Features.Habits;

namespace TrackYourLife.Modules.Habits.Presentation.Features.Habits.Commands;

internal sealed record UpdateBadHabitRequest(string Name);

internal sealed class UpdateBadHabit(ISender sender) : Endpoint<UpdateBadHabitRequest, IResult>
{
    public override void Configure()
    {
        Put("/bad/{id}");
        Group<HabitsGroup>();
        Description(x =>
            x.Produces(StatusCodes.Status204NoContent)
                .ProducesProblemFE<ProblemDetails>(StatusCodes.Status400BadRequest)
                .ProducesProblemFE<ProblemDetails>(StatusCodes.Status404NotFound)
        );
    }

    public override async Task<IResult> ExecuteAsync(UpdateBadHabitRequest req, CancellationToken ct)
    {
        var id = Route<HabitId>("id")!;
        return await Result
            .Create(new UpdateBadHabitCommand(id, req.Name))
            .BindAsync(command => sender.Send(command, ct))
            .ToActionResultAsync();
    }
}
