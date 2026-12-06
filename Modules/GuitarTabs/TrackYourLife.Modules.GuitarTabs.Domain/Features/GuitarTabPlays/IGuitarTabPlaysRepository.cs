using TrackYourLife.SharedLib.Domain.Ids;

namespace TrackYourLife.Modules.GuitarTabs.Domain.Features.GuitarTabPlays;

public interface IGuitarTabPlaysRepository
{
    Task<GuitarTabPlay?> GetByIdAsync(
        GuitarTabPlayId id,
        CancellationToken cancellationToken = default
    );

    Task AddAsync(GuitarTabPlay play, CancellationToken cancellationToken = default);

    void Update(GuitarTabPlay play);

    void Remove(GuitarTabPlay play);
}
