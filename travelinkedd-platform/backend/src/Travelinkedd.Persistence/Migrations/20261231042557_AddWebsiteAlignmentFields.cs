using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Travelinkedd.Persistence.Migrations
{
    /// <inheritdoc />
    public partial class AddWebsiteAlignmentFields : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>(
                name: "CategoryTagsJson",
                table: "expeditions",
                type: "text",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "MaxAltitude",
                table: "expeditions",
                type: "text",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "MealsInfo",
                table: "expeditions",
                type: "text",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "Terrain",
                table: "expeditions",
                type: "text",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "Weather",
                table: "expeditions",
                type: "text",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "ImageUrl",
                table: "employees",
                type: "text",
                nullable: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "CategoryTagsJson",
                table: "expeditions");

            migrationBuilder.DropColumn(
                name: "MaxAltitude",
                table: "expeditions");

            migrationBuilder.DropColumn(
                name: "MealsInfo",
                table: "expeditions");

            migrationBuilder.DropColumn(
                name: "Terrain",
                table: "expeditions");

            migrationBuilder.DropColumn(
                name: "Weather",
                table: "expeditions");

            migrationBuilder.DropColumn(
                name: "ImageUrl",
                table: "employees");
        }
    }
}
