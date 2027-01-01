using TrackYourLife.Modules.Habits.Application.Features.Habits.Commands.RecordHabitSlip;
using TrackYourLife.Modules.Habits.Domain.Features.Habits;

namespace TrackYourLife.Modules.Habits.Presentation.Features.Habits.Commands;

internal sealed record RecordHabitSlipRequest(DateTime? SlippedAtUtc);

internal sealed class RecordHabitSlip(ISender sender) : Endpoint<RecordHabitSlipRequest, IResult>
{
    public override void Configure()
    {
        Post("/bad/{id}/slips");
        Group<HabitsGroup>();
        Description(x =>
            x.Produces(StatusCodes.Status204NoContent)
                .ProducesProblemFE<ProblemDetails>(StatusCodes.Status400BadRequest)
        );
    }

    public override async Task<IResult> ExecuteAsync(
        RecordHabitSlipRequest req,
        CancellationToken ct
    )
    {
        var id = Route<HabitId>("id")!;
        return await Result
            .Create(new RecordHabitSlipCommand(id, req.SlippedAtUtc))
            .BindAsync(command => sender.Send(command, ct))
            .ToActionResultAsync();
    }
}
