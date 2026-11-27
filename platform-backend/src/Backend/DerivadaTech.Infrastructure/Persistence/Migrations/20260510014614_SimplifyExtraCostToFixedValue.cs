using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace DerivadaTech.Infrastructure.Persistence.Migrations
{
    /// <inheritdoc />
    public partial class SimplifyExtraCostToFixedValue : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "CostPerKM",
                table: "extracost_work");

            migrationBuilder.RenameColumn(
                name: "Distance",
                table: "extracost_work",
                newName: "Value");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.RenameColumn(
                name: "Value",
                table: "extracost_work",
                newName: "Distance");

            migrationBuilder.AddColumn<decimal>(
                name: "CostPerKM",
                table: "extracost_work",
                type: "numeric",
                nullable: false,
                defaultValue: 0m);
        }
    }
}
