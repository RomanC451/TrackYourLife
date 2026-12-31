using TrackYourLife.SharedLib.Domain.Errors;
using TrackYourLife.SharedLib.Domain.Ids;
using TrackYourLife.SharedLib.Domain.Primitives;
using TrackYourLife.SharedLib.Domain.Results;
using TrackYourLife.SharedLib.Domain.Utils;

namespace TrackYourLife.Modules.GuitarTabs.Domain.Features.GuitarTabDevices;

public sealed class GuitarTabDevice : Entity<GuitarTabDeviceId>, IAuditableEntity
{
    public const int NameMaxLength = 80;

    public UserId UserId { get; } = UserId.Empty;
    public string Name { get; private set; } = string.Empty;
    public DateTime CreatedOnUtc { get; }
    public DateTime? ModifiedOnUtc { get; }

    private GuitarTabDevice()
        : base() { }

    private GuitarTabDevice(
        GuitarTabDeviceId id,
        UserId userId,
        string name,
        DateTime createdOnUtc
    )
        : base(id)
    {
        UserId = userId;
        Name = name;
        CreatedOnUtc = createdOnUtc;
    }

    public static Result<GuitarTabDevice> Create(
        GuitarTabDeviceId id,
        UserId userId,
        string name,
        DateTime createdOnUtc
    )
    {
        var result = Result.FirstFailureOrSuccess(
            Ensure.NotEmptyId(
                id,
                DomainErrors.ArgumentError.Empty(nameof(GuitarTabDevice), nameof(id))
            ),
            Ensure.NotEmptyId(
                userId,
                DomainErrors.ArgumentError.Empty(nameof(GuitarTabDevice), nameof(userId))
            ),
            Ensure.NotEmpty(
                name,
                DomainErrors.ArgumentError.Empty(nameof(GuitarTabDevice), nameof(name))
            ),
            Ensure.NotEmpty(
                createdOnUtc,
                DomainErrors.ArgumentError.Empty(nameof(GuitarTabDevice), nameof(createdOnUtc))
            )
        );

        if (result.IsFailure)
        {
            return Result.Failure<GuitarTabDevice>(result.Error);
        }

        var trimmedName = name.Trim();
        if (trimmedName.Length > NameMaxLength)
        {
            return Result.Failure<GuitarTabDevice>(
                DomainErrors.ArgumentError.Invalid(nameof(GuitarTabDevice), nameof(name))
            );
        }

        return Result.Success(new GuitarTabDevice(id, userId, trimmedName, createdOnUtc));
    }
}
