using TrackYourLife.Modules.Habits.Application.Features.Habits.Commands.CreateBadHabit;
using TrackYourLife.SharedLib.Contracts.Shared;

namespace TrackYourLife.Modules.Habits.Presentation.Features.Habits.Commands;

internal sealed record CreateBadHabitRequest(string Name, DateTime? LastSlipAtUtc);

internal sealed class CreateBadHabit(ISender sender) : Endpoint<CreateBadHabitRequest, IResult>
{
    public override void Configure()
    {
        Post("/bad");
        Group<HabitsGroup>();
        Description(x =>
            x.Produces<IdResponse>(StatusCodes.Status201Created)
                .ProducesProblemFE<ProblemDetails>(StatusCodes.Status400BadRequest)
        );
    }

    public override async Task<IResult> ExecuteAsync(CreateBadHabitRequest req, CancellationToken ct)
    {
        return await Result
            .Create(new CreateBadHabitCommand(req.Name, req.LastSlipAtUtc))
            .BindAsync(command => sender.Send(command, ct))
            .ToCreatedActionResultAsync(habitId => $"/{ApiRoutes.Habits}/{habitId.Value}");
    }
}
