using DerivadaTech.Infrastructure.Persistence.Contexts;
using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace DerivadaTech.Infrastructure.Persistence.Migrations
{
    /// <inheritdoc />
    [DbContext(typeof(AppDbContext))]
    [Migration("20260608130000_AddEmployeeCredentials")]
    public partial class AddEmployeeCredentials : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.Sql(
                """
                ALTER TABLE employee
                    ADD COLUMN IF NOT EXISTS password_hash text,
                    ADD COLUMN IF NOT EXISTS refresh_token text,
                    ADD COLUMN IF NOT EXISTS refresh_token_expiry_utc timestamp with time zone,
                    ADD COLUMN IF NOT EXISTS invite_token text,
                    ADD COLUMN IF NOT EXISTS invite_token_expiry_utc timestamp with time zone;

                -- Email becomes the employee login identifier, so it must be unique.
                DROP INDEX IF EXISTS "IX_employee_Email";
                CREATE UNIQUE INDEX IF NOT EXISTS "IX_employee_Email" ON employee ("Email");
                """);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.Sql(
                """
                DROP INDEX IF EXISTS "IX_employee_Email";
                CREATE INDEX IF NOT EXISTS "IX_employee_Email" ON employee ("Email");

                ALTER TABLE employee
                    DROP COLUMN IF EXISTS password_hash,
                    DROP COLUMN IF EXISTS refresh_token,
                    DROP COLUMN IF EXISTS refresh_token_expiry_utc,
                    DROP COLUMN IF EXISTS invite_token,
                    DROP COLUMN IF EXISTS invite_token_expiry_utc;
                """);
        }
    }
}
