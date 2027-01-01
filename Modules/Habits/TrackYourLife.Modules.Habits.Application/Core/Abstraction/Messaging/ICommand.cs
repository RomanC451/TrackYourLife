using MediatR;
using TrackYourLife.SharedLib.Domain.Results;

namespace TrackYourLife.Modules.Habits.Application.Core.Abstraction.Messaging;

public interface ICommand : IRequest<Result>, IHabitsRequest { }

public interface ICommand<TResponse> : IRequest<Result<TResponse>>, IHabitsRequest { }
