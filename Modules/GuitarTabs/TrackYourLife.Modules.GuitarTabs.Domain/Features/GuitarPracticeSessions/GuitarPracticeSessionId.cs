using System.ComponentModel;
using System.Text.Json.Serialization;
using TrackYourLife.SharedLib.Domain.Ids;

namespace TrackYourLife.Modules.GuitarTabs.Domain.Features.GuitarPracticeSessions;

[JsonConverter(typeof(StronglyTypedGuidJsonConverter<GuitarPracticeSessionId>))]
[TypeConverter(typeof(StronglyTypedGuidTypeConverter<GuitarPracticeSessionId>))]
public sealed record GuitarPracticeSessionId : StronglyTypedGuid<GuitarPracticeSessionId>
{
    public GuitarPracticeSessionId() { }

    public GuitarPracticeSessionId(Guid Value)
        : base(Value) { }

    public static bool TryParse(string? input, out GuitarPracticeSessionId? output)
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
