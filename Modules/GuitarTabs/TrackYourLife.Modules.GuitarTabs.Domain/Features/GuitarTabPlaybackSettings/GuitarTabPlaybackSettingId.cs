using System.ComponentModel;
using System.Text.Json.Serialization;
using TrackYourLife.SharedLib.Domain.Ids;

namespace TrackYourLife.Modules.GuitarTabs.Domain.Features.GuitarTabPlaybackSettings;

[JsonConverter(typeof(StronglyTypedGuidJsonConverter<GuitarTabPlaybackSettingId>))]
[TypeConverter(typeof(StronglyTypedGuidTypeConverter<GuitarTabPlaybackSettingId>))]
public sealed record GuitarTabPlaybackSettingId : StronglyTypedGuid<GuitarTabPlaybackSettingId>
{
    public GuitarTabPlaybackSettingId() { }

    public GuitarTabPlaybackSettingId(Guid Value)
        : base(Value) { }

    public static bool TryParse(string? input, out GuitarTabPlaybackSettingId? output)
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
