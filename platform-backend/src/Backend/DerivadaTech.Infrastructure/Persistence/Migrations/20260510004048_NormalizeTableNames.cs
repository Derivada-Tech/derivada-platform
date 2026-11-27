using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace DerivadaTech.Infrastructure.Persistence.Migrations
{
    /// <inheritdoc />
    public partial class NormalizeTableNames : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_ExtraCost_work_WorkId",
                table: "ExtraCost");

            migrationBuilder.DropForeignKey(
                name: "FK_material_work_WorkId",
                table: "material");

            migrationBuilder.DropTable(
                name: "WorkAllocation");

            migrationBuilder.DropPrimaryKey(
                name: "PK_material",
                table: "material");

            migrationBuilder.DropPrimaryKey(
                name: "PK_ExtraCost",
                table: "ExtraCost");

            migrationBuilder.DropPrimaryKey(
                name: "PK_Employees",
                table: "Employees");

            migrationBuilder.RenameTable(
                name: "material",
                newName: "material_work");

            migrationBuilder.RenameTable(
                name: "ExtraCost",
                newName: "extracost_work");

            migrationBuilder.RenameTable(
                name: "Employees",
                newName: "employee");

            migrationBuilder.RenameIndex(
                name: "IX_material_WorkId",
                table: "material_work",
                newName: "IX_material_work_WorkId");

            migrationBuilder.RenameIndex(
                name: "IX_ExtraCost_WorkId",
                table: "extracost_work",
                newName: "IX_extracost_work_WorkId");

            migrationBuilder.AddPrimaryKey(
                name: "PK_material_work",
                table: "material_work",
                column: "Id");

            migrationBuilder.AddPrimaryKey(
                name: "PK_extracost_work",
                table: "extracost_work",
                column: "Id");

            migrationBuilder.AddPrimaryKey(
                name: "PK_employee",
                table: "employee",
                column: "Id");

            migrationBuilder.CreateTable(
                name: "employee_work",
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
                    table.PrimaryKey("PK_employee_work", x => x.Id);
                    table.ForeignKey(
                        name: "FK_employee_work_work_WorkId",
                        column: x => x.WorkId,
                        principalTable: "work",
                        principalColumn: "Id");
                });

            migrationBuilder.CreateIndex(
                name: "IX_employee_work_WorkId",
                table: "employee_work",
                column: "WorkId");

            migrationBuilder.AddForeignKey(
                name: "FK_extracost_work_work_WorkId",
                table: "extracost_work",
                column: "WorkId",
                principalTable: "work",
                principalColumn: "Id",
                onDelete: ReferentialAction.Cascade);

            migrationBuilder.AddForeignKey(
                name: "FK_material_work_work_WorkId",
                table: "material_work",
                column: "WorkId",
                principalTable: "work",
                principalColumn: "Id",
                onDelete: ReferentialAction.Cascade);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_extracost_work_work_WorkId",
                table: "extracost_work");

            migrationBuilder.DropForeignKey(
                name: "FK_material_work_work_WorkId",
                table: "material_work");

            migrationBuilder.DropTable(
                name: "employee_work");

            migrationBuilder.DropPrimaryKey(
                name: "PK_material_work",
                table: "material_work");

            migrationBuilder.DropPrimaryKey(
                name: "PK_extracost_work",
                table: "extracost_work");

            migrationBuilder.DropPrimaryKey(
                name: "PK_employee",
                table: "employee");

            migrationBuilder.RenameTable(
                name: "material_work",
                newName: "material");

            migrationBuilder.RenameTable(
                name: "extracost_work",
                newName: "ExtraCost");

            migrationBuilder.RenameTable(
                name: "employee",
                newName: "Employees");

            migrationBuilder.RenameIndex(
                name: "IX_material_work_WorkId",
                table: "material",
                newName: "IX_material_WorkId");

            migrationBuilder.RenameIndex(
                name: "IX_extracost_work_WorkId",
                table: "ExtraCost",
                newName: "IX_ExtraCost_WorkId");

            migrationBuilder.AddPrimaryKey(
                name: "PK_material",
                table: "material",
                column: "Id");

            migrationBuilder.AddPrimaryKey(
                name: "PK_ExtraCost",
                table: "ExtraCost",
                column: "Id");

            migrationBuilder.AddPrimaryKey(
                name: "PK_Employees",
                table: "Employees",
                column: "Id");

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
                name: "IX_WorkAllocation_WorkId",
                table: "WorkAllocation",
                column: "WorkId");

            migrationBuilder.AddForeignKey(
                name: "FK_ExtraCost_work_WorkId",
                table: "ExtraCost",
                column: "WorkId",
                principalTable: "work",
                principalColumn: "Id",
                onDelete: ReferentialAction.Cascade);

            migrationBuilder.AddForeignKey(
                name: "FK_material_work_WorkId",
                table: "material",
                column: "WorkId",
                principalTable: "work",
                principalColumn: "Id",
                onDelete: ReferentialAction.Cascade);
        }
    }
}
