using TrackYourLife.Modules.Habits.Application.Features.Habits.Commands.CreateGoodHabit;
using TrackYourLife.SharedLib.Contracts.Shared;

namespace TrackYourLife.Modules.Habits.Presentation.Features.Habits.Commands;

internal sealed record CreateGoodHabitRequest(
    string Name,
    IReadOnlyList<DayOfWeek> Weekdays,
    IReadOnlyList<TimeOnly> Times
);

internal sealed class CreateGoodHabit(ISender sender) : Endpoint<CreateGoodHabitRequest, IResult>
{
    public override void Configure()
    {
        Post("/good");
        Group<HabitsGroup>();
        Description(x =>
            x.Produces<IdResponse>(StatusCodes.Status201Created)
                .ProducesProblemFE<ProblemDetails>(StatusCodes.Status400BadRequest)
        );
    }

    public override async Task<IResult> ExecuteAsync(
        CreateGoodHabitRequest req,
        CancellationToken ct
    )
    {
        return await Result
            .Create(new CreateGoodHabitCommand(req.Name, req.Weekdays, req.Times))
            .BindAsync(command => sender.Send(command, ct))
            .ToCreatedActionResultAsync(habitId => $"/{ApiRoutes.Habits}/{habitId.Value}");
    }
}
