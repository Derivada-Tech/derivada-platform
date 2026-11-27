using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace DerivadaTech.Infrastructure.Persistence.Migrations
{
    /// <inheritdoc />
    public partial class AddWorkEmployeeAndServiceWork : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropPrimaryKey(
                name: "PK_Services",
                table: "Services");

            migrationBuilder.RenameTable(
                name: "Services",
                newName: "service");

            migrationBuilder.AddColumn<int>(
                name: "Quantity",
                table: "material",
                type: "integer",
                nullable: false,
                defaultValue: 0);

            migrationBuilder.AddPrimaryKey(
                name: "PK_service",
                table: "service",
                column: "Id");

            migrationBuilder.CreateTable(
                name: "service_work",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uuid", nullable: false),
                    work_id = table.Column<Guid>(type: "uuid", nullable: false),
                    order = table.Column<int>(type: "integer", nullable: false),
                    service_id = table.Column<Guid>(type: "uuid", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_service_work", x => x.Id);
                    table.ForeignKey(
                        name: "FK_service_work_service_service_id",
                        column: x => x.service_id,
                        principalTable: "service",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "WorkAllocation",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uuid", nullable: false),
                    EmployeeId = table.Column<Guid>(type: "uuid", nullable: false),
                    EstimatedHours = table.Column<decimal>(type: "numeric", nullable: false),
                    HourlyRate = table.Column<decimal>(type: "numeric", nullable: false),
                    WorkId = table.Column<Guid>(type: "uuid", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_WorkAllocation", x => x.Id);
                    table.ForeignKey(
                        name: "FK_WorkAllocation_work_WorkId",
                        column: x => x.WorkId,
                        principalTable: "work",
                        principalColumn: "Id");
                });

            migrationBuilder.CreateIndex(
                name: "IX_service_work_service_id",
                table: "service_work",
                column: "service_id");

            migrationBuilder.CreateIndex(
                name: "IX_WorkAllocation_WorkId",
                table: "WorkAllocation",
                column: "WorkId");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "service_work");

            migrationBuilder.DropTable(
                name: "WorkAllocation");

            migrationBuilder.DropPrimaryKey(
                name: "PK_service",
                table: "service");

            migrationBuilder.DropColumn(
                name: "Quantity",
                table: "material");

            migrationBuilder.RenameTable(
                name: "service",
                newName: "Services");

            migrationBuilder.AddPrimaryKey(
                name: "PK_Services",
                table: "Services",
                column: "Id");
        }
    }
}
