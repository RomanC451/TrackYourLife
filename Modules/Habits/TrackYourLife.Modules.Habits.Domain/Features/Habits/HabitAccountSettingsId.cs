using System.ComponentModel;
using System.Text.Json.Serialization;
using TrackYourLife.SharedLib.Domain.Ids;

namespace TrackYourLife.Modules.Habits.Domain.Features.Habits;

[JsonConverter(typeof(StronglyTypedGuidJsonConverter<HabitAccountSettingsId>))]
[TypeConverter(typeof(StronglyTypedGuidTypeConverter<HabitAccountSettingsId>))]
public sealed record HabitAccountSettingsId : StronglyTypedGuid<HabitAccountSettingsId>
{
    public HabitAccountSettingsId() { }

    public HabitAccountSettingsId(Guid Value)
        : base(Value) { }

    public override string ToString() => Value.ToString();
}
