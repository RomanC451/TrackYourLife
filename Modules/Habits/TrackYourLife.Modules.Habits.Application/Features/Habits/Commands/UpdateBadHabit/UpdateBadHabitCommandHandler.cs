using TrackYourLife.Modules.Habits.Domain.Features.Habits;
using TrackYourLife.SharedLib.Application.Abstraction;

namespace TrackYourLife.Modules.Habits.Application.Features.Habits.Commands.UpdateBadHabit;

internal sealed class UpdateBadHabitCommandHandler(
    IHabitsRepository habitsRepository,
    IUserIdentifierProvider userIdentifierProvider
) : ICommandHandler<UpdateBadHabitCommand>
{
    public async Task<Result> Handle(
        UpdateBadHabitCommand command,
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

        if (habit.Kind != HabitKind.Bad)
        {
            return Result.Failure(HabitErrors.WrongKind);
        }

        var rename = habit.Rename(command.Name);
        if (rename.IsFailure)
        {
            return rename;
        }

        habitsRepository.Update(habit);
        return Result.Success();
    }
}
