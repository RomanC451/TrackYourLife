using TrackYourLife.Modules.Habits.Domain.Features.Habits;
using TrackYourLife.SharedLib.Application.Abstraction;

namespace TrackYourLife.Modules.Habits.Application.Features.Habits.Commands.DeleteHabit;

internal sealed class DeleteHabitCommandHandler(
    IHabitsRepository habitsRepository,
    IUserIdentifierProvider userIdentifierProvider
) : ICommandHandler<DeleteHabitCommand>
{
    public async Task<Result> Handle(DeleteHabitCommand command, CancellationToken cancellationToken)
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

        habitsRepository.Remove(habit);
        return Result.Success();
    }
}
