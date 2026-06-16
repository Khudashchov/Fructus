using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Fructus.Infrastructure.Migrations
{
    /// <inheritdoc />
    public partial class RemoveUnusedColumns : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            // Field.Description and Field.ImageUrl are unused by the UI
            migrationBuilder.DropColumn(name: "Description", table: "Fields");
            migrationBuilder.DropColumn(name: "ImageUrl",    table: "Fields");

            // MarketTransaction.FruitType duplicates Listing.FruitType
            migrationBuilder.DropColumn(name: "FruitType",  table: "MarketTransactions");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>(
                name: "Description", table: "Fields",
                type: "character varying(1000)", maxLength: 1000, nullable: false, defaultValue: "");

            migrationBuilder.AddColumn<string>(
                name: "ImageUrl", table: "Fields",
                type: "character varying(500)", maxLength: 500, nullable: false, defaultValue: "");

            migrationBuilder.AddColumn<string>(
                name: "FruitType", table: "MarketTransactions",
                type: "character varying(50)", maxLength: 50, nullable: false, defaultValue: "");
        }
    }
}
