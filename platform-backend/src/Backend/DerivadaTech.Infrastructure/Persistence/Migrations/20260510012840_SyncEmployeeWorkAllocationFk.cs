using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace DerivadaTech.Infrastructure.Persistence.Migrations
{
    /// <inheritdoc />
    public partial class SyncEmployeeWorkAllocationFk : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_employee_work_work_WorkId",
                table: "employee_work");

            migrationBuilder.AddForeignKey(
                name: "FK_employee_work_work_WorkId",
                table: "employee_work",
                column: "WorkId",
                principalTable: "work",
                principalColumn: "Id",
                onDelete: ReferentialAction.Cascade);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_employee_work_work_WorkId",
                table: "employee_work");

            migrationBuilder.AddForeignKey(
                name: "FK_employee_work_work_WorkId",
                table: "employee_work",
                column: "WorkId",
                principalTable: "work",
                principalColumn: "Id");
        }
    }
}
