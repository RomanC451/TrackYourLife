using TrackYourLife.Modules.Habits.Domain.Features.Habits;
using TrackYourLife.SharedLib.Application.Abstraction;

namespace TrackYourLife.Modules.Habits.Application.Features.Habits.Commands.UndoLatestHabitSlip;

internal sealed class UndoLatestHabitSlipCommandHandler(
    IHabitsRepository habitsRepository,
    IUserIdentifierProvider userIdentifierProvider
) : ICommandHandler<UndoLatestHabitSlipCommand>
{
    public async Task<Result> Handle(
        UndoLatestHabitSlipCommand command,
        CancellationToken cancellationToken
    )
    {
        var habit = await habitsRepository.GetByIdAsync(command.Id, cancellationToken);
        if (habit is null)
        {
            return Result.Failure(HabitErrors.NotFound(command.Id));
        }

        if (habit.UserId != userIdentifierProvider.UserId)
        {
            return Result.Failure(HabitErrors.NotOwned(command.Id));
        }

        var result = habit.UndoLatestSlip();
        if (result.IsFailure)
        {
            return result;
        }

        habitsRepository.Update(habit);
        return Result.Success();
    }
}
