using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Fructus.Infrastructure.Migrations
{
    public partial class AddLastSoldAt : Migration
    {
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<DateTime>(
                name: "LastSoldAt",
                table: "FruitSaleVolumes",
                type: "timestamp with time zone",
                nullable: false,
                defaultValueSql: "NOW()");
        }

        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "LastSoldAt",
                table: "FruitSaleVolumes");
        }
    }
}
