using System.ComponentModel;
using System.Text.Json.Serialization;
using TrackYourLife.SharedLib.Domain.Ids;

namespace TrackYourLife.Modules.Habits.Domain.Features.Habits;

[JsonConverter(typeof(StronglyTypedGuidJsonConverter<HabitSlipId>))]
[TypeConverter(typeof(StronglyTypedGuidTypeConverter<HabitSlipId>))]
public sealed record HabitSlipId : StronglyTypedGuid<HabitSlipId>
{
    public HabitSlipId() { }

    public HabitSlipId(Guid Value)
        : base(Value) { }

    public override string ToString() => Value.ToString();
}
