using System.ComponentModel;
using System.Text.Json.Serialization;
using TrackYourLife.SharedLib.Domain.Ids;

namespace TrackYourLife.Modules.Habits.Domain.Features.Habits;

[JsonConverter(typeof(StronglyTypedGuidJsonConverter<HabitScheduleTimeId>))]
[TypeConverter(typeof(StronglyTypedGuidTypeConverter<HabitScheduleTimeId>))]
public sealed record HabitScheduleTimeId : StronglyTypedGuid<HabitScheduleTimeId>
{
    public HabitScheduleTimeId() { }

    public HabitScheduleTimeId(Guid Value)
        : base(Value) { }

    public override string ToString() => Value.ToString();
}
