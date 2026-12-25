using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace TrackYourLife.Modules.GuitarTabs.Infrastructure.Migrations
{
    /// <inheritdoc />
    public partial class AddPracticeSessionTimerState : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<int>(
                name: "AccumulatedSeconds",
                schema: "GuitarTabs",
                table: "GuitarPracticeSession",
                type: "integer",
                nullable: false,
                defaultValue: 0);

            migrationBuilder.AddColumn<DateTime>(
                name: "LastActivityOnUtc",
                schema: "GuitarTabs",
                table: "GuitarPracticeSession",
                type: "timestamp with time zone",
                nullable: false,
                defaultValue: new DateTime(1, 1, 1, 0, 0, 0, 0, DateTimeKind.Unspecified));

            migrationBuilder.AddColumn<DateTime>(
                name: "PausedOnUtc",
                schema: "GuitarTabs",
                table: "GuitarPracticeSession",
                type: "timestamp with time zone",
                nullable: true);

            migrationBuilder.AddColumn<DateTime>(
                name: "RunningSinceUtc",
                schema: "GuitarTabs",
                table: "GuitarPracticeSession",
                type: "timestamp with time zone",
                nullable: true);

            // Existing rows predate server timer state. Keep finished durations,
            // and treat unfinished sessions as running from their start time.
            migrationBuilder.Sql(
                """
                UPDATE "GuitarTabs"."GuitarPracticeSession"
                SET
                    "AccumulatedSeconds" = COALESCE("DurationSeconds", 0),
                    "LastActivityOnUtc" = COALESCE("FinishedOnUtc", "ModifiedOnUtc", "StartedOnUtc"),
                    "RunningSinceUtc" = CASE
                        WHEN "FinishedOnUtc" IS NULL THEN "StartedOnUtc"
                        ELSE NULL
                    END,
                    "PausedOnUtc" = NULL;
                """
            );
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "AccumulatedSeconds",
                schema: "GuitarTabs",
                table: "GuitarPracticeSession");

            migrationBuilder.DropColumn(
                name: "LastActivityOnUtc",
                schema: "GuitarTabs",
                table: "GuitarPracticeSession");

            migrationBuilder.DropColumn(
                name: "PausedOnUtc",
                schema: "GuitarTabs",
                table: "GuitarPracticeSession");

            migrationBuilder.DropColumn(
                name: "RunningSinceUtc",
                schema: "GuitarTabs",
                table: "GuitarPracticeSession");
        }
    }
}
