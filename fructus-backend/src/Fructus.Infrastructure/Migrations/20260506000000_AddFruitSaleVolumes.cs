using System;
using Microsoft.EntityFrameworkCore.Migrations;
using Npgsql.EntityFrameworkCore.PostgreSQL.Metadata;

#nullable disable

namespace Fructus.Infrastructure.Migrations
{
    public partial class AddFruitSaleVolumes : Migration
    {
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "FruitSaleVolumes",
                columns: table => new
                {
                    Id = table.Column<int>(type: "integer", nullable: false)
                        .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                    FruitType = table.Column<string>(type: "character varying(50)", maxLength: 50, nullable: false),
                    TotalSold = table.Column<int>(type: "integer", nullable: false),
                    LastUpdatedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: false)
                },
                constraints: table => table.PrimaryKey("PK_FruitSaleVolumes", x => x.Id));

            migrationBuilder.CreateIndex(
                name: "IX_FruitSaleVolumes_FruitType",
                table: "FruitSaleVolumes",
                column: "FruitType",
                unique: true);
        }

        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(name: "FruitSaleVolumes");
        }
    }
}
