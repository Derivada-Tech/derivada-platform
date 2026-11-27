using System;
using DerivadaTech.Infrastructure.Persistence.Contexts;
using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace DerivadaTech.Infrastructure.Persistence.Migrations
{
    [DbContext(typeof(AppDbContext))]
    [Migration("20260414133000_ReplaceIsActiveWithDeletedAtUtc")]
    public partial class ReplaceIsActiveWithDeletedAtUtc : Migration
    {
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<DateTime>(
                name: "deleted_at_utc",
                table: "users",
                type: "timestamp with time zone",
                nullable: true);

            migrationBuilder.Sql("""
                UPDATE users
                SET deleted_at_utc = updated_at_utc
                WHERE is_active = FALSE;
                """);

            migrationBuilder.DropColumn(
                name: "is_active",
                table: "users");
        }

        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<bool>(
                name: "is_active",
                table: "users",
                type: "boolean",
                nullable: false,
                defaultValue: true);

            migrationBuilder.Sql("""
                UPDATE users
                SET is_active = FALSE
                WHERE deleted_at_utc IS NOT NULL;
                """);

            migrationBuilder.DropColumn(
                name: "deleted_at_utc",
                table: "users");
        }
    }
}
