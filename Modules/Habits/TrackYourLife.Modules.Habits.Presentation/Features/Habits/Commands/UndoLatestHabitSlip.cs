using TrackYourLife.Modules.Habits.Application.Features.Habits.Commands.UndoLatestHabitSlip;
using TrackYourLife.Modules.Habits.Domain.Features.Habits;

namespace TrackYourLife.Modules.Habits.Presentation.Features.Habits.Commands;

internal sealed class UndoLatestHabitSlip(ISender sender) : EndpointWithoutRequest<IResult>
{
    public override void Configure()
    {
        Delete("/bad/{id}/slips/latest");
        Group<HabitsGroup>();
        Description(x =>
            x.Produces(StatusCodes.Status204NoContent)
                .ProducesProblemFE<ProblemDetails>(StatusCodes.Status400BadRequest)
        );
    }

    public override async Task<IResult> ExecuteAsync(CancellationToken ct)
    {
        return await Result
            .Create(new UndoLatestHabitSlipCommand(Route<HabitId>("id")!))
            .BindAsync(command => sender.Send(command, ct))
            .ToActionResultAsync();
    }
}
