namespace TrackYourLife.Modules.Habits.Application.Features.Settings.Commands.SaveHabitTimeZone;

public sealed record SaveHabitTimeZoneCommand(string TimeZoneId) : ICommand;
