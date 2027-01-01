using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace TrackYourLife.Modules.Habits.Infrastructure.Migrations
{
    /// <inheritdoc />
    public partial class InitialHabits : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.EnsureSchema(
                name: "Habits");

            migrationBuilder.CreateTable(
                name: "HabitAccountSettings",
                schema: "Habits",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uuid", nullable: false),
                    UserId = table.Column<Guid>(type: "uuid", nullable: false),
                    TimeZoneId = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_HabitAccountSettings", x => x.Id);
                });

            migrationBuilder.CreateTable(
                name: "Habits",
                schema: "Habits",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uuid", nullable: false),
                    UserId = table.Column<Guid>(type: "uuid", nullable: false),
                    Name = table.Column<string>(type: "character varying(200)", maxLength: 200, nullable: false),
                    Kind = table.Column<int>(type: "integer", nullable: false),
                    CreatedOnLocalDate = table.Column<DateOnly>(type: "date", nullable: false),
                    CreatedOnUtc = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    ModifiedOnUtc = table.Column<DateTime>(type: "timestamp with time zone", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Habits", x => x.Id);
                });

            migrationBuilder.CreateTable(
                name: "HabitCheckOffs",
                schema: "Habits",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uuid", nullable: false),
                    HabitId = table.Column<Guid>(type: "uuid", nullable: false),
                    LocalDate = table.Column<DateOnly>(type: "date", nullable: false),
                    Time = table.Column<TimeOnly>(type: "time without time zone", nullable: false),
                    CheckedOffAtUtc = table.Column<DateTime>(type: "timestamp with time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_HabitCheckOffs", x => x.Id);
                    table.ForeignKey(
                        name: "FK_HabitCheckOffs_Habits_HabitId",
                        column: x => x.HabitId,
                        principalSchema: "Habits",
                        principalTable: "Habits",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "HabitSchedules",
                schema: "Habits",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uuid", nullable: false),
                    HabitId = table.Column<Guid>(type: "uuid", nullable: false),
                    EffectiveFrom = table.Column<DateOnly>(type: "date", nullable: false),
                    Weekdays = table.Column<int>(type: "integer", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_HabitSchedules", x => x.Id);
                    table.ForeignKey(
                        name: "FK_HabitSchedules_Habits_HabitId",
                        column: x => x.HabitId,
                        principalSchema: "Habits",
                        principalTable: "Habits",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "HabitSlips",
                schema: "Habits",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uuid", nullable: false),
                    HabitId = table.Column<Guid>(type: "uuid", nullable: false),
                    SlippedAtUtc = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    LocalDate = table.Column<DateOnly>(type: "date", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_HabitSlips", x => x.Id);
                    table.ForeignKey(
                        name: "FK_HabitSlips_Habits_HabitId",
                        column: x => x.HabitId,
                        principalSchema: "Habits",
                        principalTable: "Habits",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "HabitScheduleTimes",
                schema: "Habits",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uuid", nullable: false),
                    HabitScheduleId = table.Column<Guid>(type: "uuid", nullable: false),
                    Time = table.Column<TimeOnly>(type: "time without time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_HabitScheduleTimes", x => x.Id);
                    table.ForeignKey(
                        name: "FK_HabitScheduleTimes_HabitSchedules_HabitScheduleId",
                        column: x => x.HabitScheduleId,
                        principalSchema: "Habits",
                        principalTable: "HabitSchedules",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateIndex(
                name: "IX_HabitAccountSettings_UserId",
                schema: "Habits",
                table: "HabitAccountSettings",
                column: "UserId",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_HabitCheckOffs_HabitId_LocalDate_Time",
                schema: "Habits",
                table: "HabitCheckOffs",
                columns: new[] { "HabitId", "LocalDate", "Time" },
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_Habits_UserId",
                schema: "Habits",
                table: "Habits",
                column: "UserId");

            migrationBuilder.CreateIndex(
                name: "IX_HabitSchedules_HabitId_EffectiveFrom",
                schema: "Habits",
                table: "HabitSchedules",
                columns: new[] { "HabitId", "EffectiveFrom" },
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_HabitScheduleTimes_HabitScheduleId_Time",
                schema: "Habits",
                table: "HabitScheduleTimes",
                columns: new[] { "HabitScheduleId", "Time" },
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_HabitSlips_HabitId",
                schema: "Habits",
                table: "HabitSlips",
                column: "HabitId");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "HabitAccountSettings",
                schema: "Habits");

            migrationBuilder.DropTable(
                name: "HabitCheckOffs",
                schema: "Habits");

            migrationBuilder.DropTable(
                name: "HabitScheduleTimes",
                schema: "Habits");

            migrationBuilder.DropTable(
                name: "HabitSlips",
                schema: "Habits");

            migrationBuilder.DropTable(
                name: "HabitSchedules",
                schema: "Habits");

            migrationBuilder.DropTable(
                name: "Habits",
                schema: "Habits");
        }
    }
}
