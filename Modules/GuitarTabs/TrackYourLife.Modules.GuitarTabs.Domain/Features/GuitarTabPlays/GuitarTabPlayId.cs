using System.ComponentModel;
using System.Text.Json.Serialization;
using TrackYourLife.SharedLib.Domain.Ids;

namespace TrackYourLife.Modules.GuitarTabs.Domain.Features.GuitarTabPlays;

[JsonConverter(typeof(StronglyTypedGuidJsonConverter<GuitarTabPlayId>))]
[TypeConverter(typeof(StronglyTypedGuidTypeConverter<GuitarTabPlayId>))]
public sealed record GuitarTabPlayId : StronglyTypedGuid<GuitarTabPlayId>
{
    public GuitarTabPlayId() { }

    public GuitarTabPlayId(Guid Value)
        : base(Value) { }

    public static bool TryParse(string? input, out GuitarTabPlayId? output)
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
