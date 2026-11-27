using DerivadaTech.Infrastructure.Persistence.Contexts;
using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace DerivadaTech.Infrastructure.Persistence.Migrations
{
    /// <inheritdoc />
    [DbContext(typeof(AppDbContext))]
    [Migration("20260608120000_AddEmployeeAccessLevel")]
    public partial class AddEmployeeAccessLevel : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.Sql(
                """
                ALTER TABLE employee
                    ADD COLUMN IF NOT EXISTS access_level character varying(20);

                UPDATE employee
                SET access_level = 'Read'
                WHERE access_level IS NULL;

                ALTER TABLE employee
                    ALTER COLUMN access_level SET DEFAULT 'Read',
                    ALTER COLUMN access_level SET NOT NULL;

                DO $$
                BEGIN
                    IF NOT EXISTS (
                        SELECT 1
                        FROM pg_constraint
                        WHERE conname = 'ck_employee_access_level'
                          AND conrelid = 'employee'::regclass
                    ) THEN
                        ALTER TABLE employee
                            ADD CONSTRAINT ck_employee_access_level
                            CHECK (access_level IN ('Read', 'Write', 'Execute'));
                    END IF;
                END $$;

                CREATE INDEX IF NOT EXISTS "IX_employee_Email" ON employee ("Email");
                """);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.Sql(
                """
                DROP INDEX IF EXISTS "IX_employee_Email";

                ALTER TABLE employee
                    DROP CONSTRAINT IF EXISTS ck_employee_access_level;

                ALTER TABLE employee
                    DROP COLUMN IF EXISTS access_level;
                """);
        }
    }
}
