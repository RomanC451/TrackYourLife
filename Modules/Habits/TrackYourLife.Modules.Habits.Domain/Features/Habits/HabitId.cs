using System.ComponentModel;
using System.Text.Json.Serialization;
using TrackYourLife.SharedLib.Domain.Ids;

namespace TrackYourLife.Modules.Habits.Domain.Features.Habits;

[JsonConverter(typeof(StronglyTypedGuidJsonConverter<HabitId>))]
[TypeConverter(typeof(StronglyTypedGuidTypeConverter<HabitId>))]
public sealed record HabitId : StronglyTypedGuid<HabitId>
{
    public HabitId() { }

    public HabitId(Guid Value)
        : base(Value) { }

    public static bool TryParse(string? input, out HabitId? output)
    {
        output = null;

        if (string.IsNullOrEmpty(input))
        {
            return false;
        }

        if (!Guid.TryParse(input, out var guid))
        {
            return false;
        }

        output = Create(guid);

        return true;
    }

    public override string ToString() => Value.ToString();
}
