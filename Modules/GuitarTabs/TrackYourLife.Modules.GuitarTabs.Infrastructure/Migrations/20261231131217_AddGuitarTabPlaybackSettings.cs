using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace TrackYourLife.Modules.GuitarTabs.Infrastructure.Migrations
{
    /// <inheritdoc />
    public partial class AddGuitarTabPlaybackSettings : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "Semitones",
                schema: "GuitarTabs",
                table: "GuitarTabDevice");

            migrationBuilder.DropColumn(
                name: "Speed",
                schema: "GuitarTabs",
                table: "GuitarTabDevice");

            migrationBuilder.DropColumn(
                name: "UseFlats",
                schema: "GuitarTabs",
                table: "GuitarTabDevice");

            migrationBuilder.CreateTable(
                name: "GuitarTabPlaybackSetting",
                schema: "GuitarTabs",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uuid", nullable: false),
                    UserId = table.Column<Guid>(type: "uuid", nullable: false),
                    DeviceId = table.Column<Guid>(type: "uuid", nullable: false),
                    TabUrl = table.Column<string>(type: "character varying(500)", maxLength: 500, nullable: false),
                    Speed = table.Column<decimal>(type: "numeric(4,1)", precision: 4, scale: 1, nullable: false),
                    Semitones = table.Column<int>(type: "integer", nullable: false),
                    UseFlats = table.Column<bool>(type: "boolean", nullable: false),
                    Autoscroll = table.Column<bool>(type: "boolean", nullable: false),
                    SyncVideo = table.Column<bool>(type: "boolean", nullable: false),
                    CreatedOnUtc = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    ModifiedOnUtc = table.Column<DateTime>(type: "timestamp with time zone", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_GuitarTabPlaybackSetting", x => x.Id);
                });

            migrationBuilder.CreateIndex(
                name: "IX_GuitarTabPlaybackSetting_UserId",
                schema: "GuitarTabs",
                table: "GuitarTabPlaybackSetting",
                column: "UserId");

            migrationBuilder.CreateIndex(
                name: "IX_GuitarTabPlaybackSetting_UserId_DeviceId_TabUrl",
                schema: "GuitarTabs",
                table: "GuitarTabPlaybackSetting",
                columns: new[] { "UserId", "DeviceId", "TabUrl" },
                unique: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "GuitarTabPlaybackSetting",
                schema: "GuitarTabs");

            migrationBuilder.AddColumn<int>(
                name: "Semitones",
                schema: "GuitarTabs",
                table: "GuitarTabDevice",
                type: "integer",
                nullable: false,
                defaultValue: 0);

            migrationBuilder.AddColumn<decimal>(
                name: "Speed",
                schema: "GuitarTabs",
                table: "GuitarTabDevice",
                type: "numeric(4,1)",
                precision: 4,
                scale: 1,
                nullable: false,
                defaultValue: 0m);

            migrationBuilder.AddColumn<bool>(
                name: "UseFlats",
                schema: "GuitarTabs",
                table: "GuitarTabDevice",
                type: "boolean",
                nullable: false,
                defaultValue: false);
        }
    }
}
