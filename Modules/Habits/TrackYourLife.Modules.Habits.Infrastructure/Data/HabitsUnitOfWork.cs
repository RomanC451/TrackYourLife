using TrackYourLife.Modules.Habits.Domain.Core;
using TrackYourLife.SharedLib.Infrastructure.Data;

namespace TrackYourLife.Modules.Habits.Infrastructure.Data;

internal sealed class HabitsUnitOfWork(HabitsWriteDbContext dbContext)
    : UnitOfWork<HabitsWriteDbContext>(dbContext),
        IHabitsUnitOfWork;
