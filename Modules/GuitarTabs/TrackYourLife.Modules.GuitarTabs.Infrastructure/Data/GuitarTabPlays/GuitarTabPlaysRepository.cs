using TrackYourLife.Modules.GuitarTabs.Domain.Features.GuitarTabPlays;
using TrackYourLife.SharedLib.Infrastructure.Data;

namespace TrackYourLife.Modules.GuitarTabs.Infrastructure.Data.GuitarTabPlays;

internal sealed class GuitarTabPlaysRepository(GuitarTabsWriteDbContext dbContext)
    : GenericRepository<GuitarTabPlay, GuitarTabPlayId>(dbContext.GuitarTabPlays),
        IGuitarTabPlaysRepository;
