using TrackYourLife.Modules.GuitarTabs.Domain.Features.GuitarTabPlays;
using TrackYourLife.SharedLib.Application.Abstraction;

namespace TrackYourLife.Modules.GuitarTabs.Application.Features.GuitarTabPlays.Commands.EndGuitarTabPlay;

internal sealed class EndGuitarTabPlayCommandHandler(
    IGuitarTabPlaysRepository guitarTabPlaysRepository,
    IUserIdentifierProvider userIdentifierProvider,
    IDateTimeProvider dateTimeProvider
) : ICommandHandler<EndGuitarTabPlayCommand>
{
    public async Task<Result> Handle(
        EndGuitarTabPlayCommand request,
        CancellationToken cancellationToken
    )
    {
        var play = await guitarTabPlaysRepository.GetByIdAsync(request.Id, cancellationToken);

        if (play is null)
        {
            return Result.Failure(GuitarTabPlayErrors.NotFound(request.Id));
        }

        if (play.UserId != userIdentifierProvider.UserId)
        {
            return Result.Failure(GuitarTabPlayErrors.NotOwned(request.Id));
        }

        var endResult = play.End(dateTimeProvider.UtcNow, request.DurationSeconds);

        if (endResult.IsFailure)
        {
            return endResult;
        }

        guitarTabPlaysRepository.Update(play);

        return Result.Success();
    }
}
