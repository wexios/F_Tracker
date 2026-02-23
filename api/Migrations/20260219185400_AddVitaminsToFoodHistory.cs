using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace FTracker.Api.Migrations
{
    /// <inheritdoc />
    public partial class AddVitaminsToFoodHistory : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>(
                name: "Vitamins",
                table: "FoodHistories",
                type: "json",
                nullable: false)
                .Annotation("MySql:CharSet", "utf8mb4");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "Vitamins",
                table: "FoodHistories");
        }
    }
}
