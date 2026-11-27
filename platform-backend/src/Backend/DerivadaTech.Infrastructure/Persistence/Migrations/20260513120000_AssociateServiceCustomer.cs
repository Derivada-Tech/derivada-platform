using System;
using DerivadaTech.Infrastructure.Persistence.Contexts;
using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace DerivadaTech.Infrastructure.Persistence.Migrations
{
    /// <inheritdoc />
    [DbContext(typeof(AppDbContext))]
    [Migration("20260513120000_AssociateServiceCustomer")]
    public partial class AssociateServiceCustomer : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<Guid>(
                name: "customer_id",
                table: "service",
                type: "uuid",
                nullable: true);

            migrationBuilder.CreateIndex(
                name: "IX_service_customer_id",
                table: "service",
                column: "customer_id");

            migrationBuilder.AddForeignKey(
                name: "FK_service_customers_customer_id",
                table: "service",
                column: "customer_id",
                principalTable: "customers",
                principalColumn: "id",
                onDelete: ReferentialAction.SetNull);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_service_customers_customer_id",
                table: "service");

            migrationBuilder.DropIndex(
                name: "IX_service_customer_id",
                table: "service");

            migrationBuilder.DropColumn(
                name: "customer_id",
                table: "service");
        }
    }
}
