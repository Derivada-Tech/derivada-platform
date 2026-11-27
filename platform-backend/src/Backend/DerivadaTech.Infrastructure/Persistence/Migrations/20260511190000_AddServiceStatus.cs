using DerivadaTech.Infrastructure.Persistence.Contexts;
using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace DerivadaTech.Infrastructure.Persistence.Migrations
{
    /// <inheritdoc />
    [DbContext(typeof(AppDbContext))]
    [Migration("20260511190000_AddServiceStatus")]
    public partial class AddServiceStatus : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.Sql(
                """
                ALTER TABLE service
                    ADD COLUMN IF NOT EXISTS status character varying(20);

                UPDATE service
                SET status = 'pending'
                WHERE status IS NULL;

                ALTER TABLE service
                    ALTER COLUMN status SET DEFAULT 'pending',
                    ALTER COLUMN status SET NOT NULL;

                DO $$
                BEGIN
                    IF NOT EXISTS (
                        SELECT 1
                        FROM pg_constraint
                        WHERE conname = 'ck_service_status'
                          AND conrelid = 'service'::regclass
                    ) THEN
                        ALTER TABLE service
                            ADD CONSTRAINT ck_service_status
                            CHECK (status IN ('pending', 'completed', 'cancelled', 'in_progress'));
                    END IF;
                END $$;
                """);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.Sql(
                """
                ALTER TABLE service
                    DROP CONSTRAINT IF EXISTS ck_service_status;

                ALTER TABLE service
                    DROP COLUMN IF EXISTS status;
                """);
        }
    }
}
