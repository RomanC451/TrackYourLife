using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace TrackYourLife.Modules.GuitarTabs.Infrastructure.Migrations
{
    /// <inheritdoc />
    public partial class AddGuitarPracticeSessionsAndTabPlays : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "GuitarPracticeSession",
                schema: "GuitarTabs",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uuid", nullable: false),
                    UserId = table.Column<Guid>(type: "uuid", nullable: false),
                    SourceKind = table.Column<int>(type: "integer", nullable: false),
                    PlaylistId = table.Column<Guid>(type: "uuid", nullable: true),
                    SourceLabel = table.Column<string>(type: "character varying(120)", maxLength: 120, nullable: false),
                    CurrentTabUrl = table.Column<string>(type: "character varying(500)", maxLength: 500, nullable: false),
                    CurrentSongName = table.Column<string>(type: "character varying(200)", maxLength: 200, nullable: false),
                    CurrentArtistName = table.Column<string>(type: "character varying(200)", maxLength: 200, nullable: false),
                    StartedOnUtc = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    FinishedOnUtc = table.Column<DateTime>(type: "timestamp with time zone", nullable: true),
                    SessionDate = table.Column<DateOnly>(type: "date", nullable: true),
                    DurationSeconds = table.Column<int>(type: "integer", nullable: true),
                    CreatedOnUtc = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    ModifiedOnUtc = table.Column<DateTime>(type: "timestamp with time zone", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_GuitarPracticeSession", x => x.Id);
                });

            migrationBuilder.CreateTable(
                name: "GuitarTabPlay",
                schema: "GuitarTabs",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uuid", nullable: false),
                    UserId = table.Column<Guid>(type: "uuid", nullable: false),
                    TabUrl = table.Column<string>(type: "character varying(500)", maxLength: 500, nullable: false),
                    SongName = table.Column<string>(type: "character varying(200)", maxLength: 200, nullable: false),
                    ArtistName = table.Column<string>(type: "character varying(200)", maxLength: 200, nullable: false),
                    PracticeSessionId = table.Column<Guid>(type: "uuid", nullable: true),
                    StartedOnUtc = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    EndedOnUtc = table.Column<DateTime>(type: "timestamp with time zone", nullable: true),
                    DurationSeconds = table.Column<int>(type: "integer", nullable: true),
                    CreatedOnUtc = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    ModifiedOnUtc = table.Column<DateTime>(type: "timestamp with time zone", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_GuitarTabPlay", x => x.Id);
                });

            migrationBuilder.CreateIndex(
                name: "IX_GuitarPracticeSession_UserId",
                schema: "GuitarTabs",
                table: "GuitarPracticeSession",
                column: "UserId");

            migrationBuilder.CreateIndex(
                name: "IX_GuitarPracticeSession_UserId_FinishedOnUtc",
                schema: "GuitarTabs",
                table: "GuitarPracticeSession",
                columns: new[] { "UserId", "FinishedOnUtc" });

            migrationBuilder.CreateIndex(
                name: "IX_GuitarTabPlay_TabUrl",
                schema: "GuitarTabs",
                table: "GuitarTabPlay",
                column: "TabUrl");

            migrationBuilder.CreateIndex(
                name: "IX_GuitarTabPlay_UserId",
                schema: "GuitarTabs",
                table: "GuitarTabPlay",
                column: "UserId");

            migrationBuilder.CreateIndex(
                name: "IX_GuitarTabPlay_UserId_EndedOnUtc",
                schema: "GuitarTabs",
                table: "GuitarTabPlay",
                columns: new[] { "UserId", "EndedOnUtc" });
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "GuitarPracticeSession",
                schema: "GuitarTabs");

            migrationBuilder.DropTable(
                name: "GuitarTabPlay",
                schema: "GuitarTabs");
        }
    }
}
