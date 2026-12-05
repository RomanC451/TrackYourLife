using TrackYourLife.Modules.GuitarTabs.Domain.Features.GuitarTabPlays;

namespace TrackYourLife.Modules.GuitarTabs.Application.Features.GuitarTabPlays.Commands.EndGuitarTabPlay;

public sealed record EndGuitarTabPlayCommand(GuitarTabPlayId Id, int? DurationSeconds) : ICommand;
