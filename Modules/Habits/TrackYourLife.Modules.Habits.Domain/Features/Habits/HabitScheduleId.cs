using System.ComponentModel;
using System.Text.Json.Serialization;
using TrackYourLife.SharedLib.Domain.Ids;

namespace TrackYourLife.Modules.Habits.Domain.Features.Habits;

[JsonConverter(typeof(StronglyTypedGuidJsonConverter<HabitScheduleId>))]
[TypeConverter(typeof(StronglyTypedGuidTypeConverter<HabitScheduleId>))]
public sealed record HabitScheduleId : StronglyTypedGuid<HabitScheduleId>
{
    public HabitScheduleId() { }

    public HabitScheduleId(Guid Value)
        : base(Value) { }

    public override string ToString() => Value.ToString();
}
