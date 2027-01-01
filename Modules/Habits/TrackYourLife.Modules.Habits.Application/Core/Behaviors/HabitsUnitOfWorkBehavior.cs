using MediatR;
using TrackYourLife.Modules.Habits.Application.Core.Abstraction.Messaging;
using TrackYourLife.Modules.Habits.Domain.Core;
using TrackYourLife.SharedLib.Domain.Results;

namespace TrackYourLife.Modules.Habits.Application.Core.Behaviors;

internal sealed class HabitsUnitOfWorkBehavior<TRequest, TResponse>(IHabitsUnitOfWork unitOfWork)
    : IPipelineBehavior<TRequest, TResponse>
    where TRequest : class, IHabitsRequest
    where TResponse : Result
{
    public async Task<TResponse> Handle(
        TRequest request,
        RequestHandlerDelegate<TResponse> next,
        CancellationToken cancellationToken
    )
    {
        if (!IsCommand(request))
        {
            return await next();
        }

        await using var transaction = await unitOfWork.BeginTransactionAsync(cancellationToken);
        var response = await next();

        if (response.IsFailure)
        {
            await transaction.RollbackAsync(cancellationToken);
            return response;
        }

        await unitOfWork.SaveChangesAsync(cancellationToken);
        await transaction.CommitAsync(cancellationToken);
        return response;
    }

    private static bool IsCommand(TRequest request) =>
        request
            .GetType()
            .GetInterfaces()
            .Any(i =>
                i == typeof(ICommand)
                || (i.IsGenericType && i.GetGenericTypeDefinition() == typeof(ICommand<>))
            );
}
