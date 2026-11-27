using DerivadaTech.Domain.Aggregates.Customers;
using DerivadaTech.Domain.Aggregates.Employee;
using DerivadaTech.Domain.Aggregates.Services;
using DerivadaTech.Domain.Aggregates.Users;
using DerivadaTech.Domain.Aggregates.Work;
using DerivadaTech.Domain.Interfaces;
using Microsoft.EntityFrameworkCore;

namespace DerivadaTech.Infrastructure.Persistence.Contexts;

public class AppDbContext(DbContextOptions<AppDbContext> options)
    : DbContext(options), IUnitOfWork
{
    public DbSet<Work> Works { get; set; }
    public DbSet<Employee> Employee { get; set; }
    public DbSet<Service> Services { get; set; }
    
    
    public DbSet<User> Users => Set<User>();
    public DbSet<Customer> Customers => Set<Customer>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        foreach(var entity in modelBuilder.Model.GetEntityTypes())
        {
            entity.SetTableName(entity.GetTableName()!.ToLower());
        }
        modelBuilder.HasPostgresExtension("pg_trgm");
        modelBuilder.ApplyConfigurationsFromAssembly(typeof(AppDbContext).Assembly);
        base.OnModelCreating(modelBuilder);
    }
}
