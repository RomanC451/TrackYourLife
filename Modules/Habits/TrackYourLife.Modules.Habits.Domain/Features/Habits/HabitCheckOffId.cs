using System.ComponentModel;
using System.Text.Json.Serialization;
using TrackYourLife.SharedLib.Domain.Ids;

namespace TrackYourLife.Modules.Habits.Domain.Features.Habits;

[JsonConverter(typeof(StronglyTypedGuidJsonConverter<HabitCheckOffId>))]
[TypeConverter(typeof(StronglyTypedGuidTypeConverter<HabitCheckOffId>))]
public sealed record HabitCheckOffId : StronglyTypedGuid<HabitCheckOffId>
{
    public HabitCheckOffId() { }

    public HabitCheckOffId(Guid Value)
        : base(Value) { }

    public override string ToString() => Value.ToString();
}
