using DerivadaTech.Domain.Aggregates.Employee;
using DerivadaTech.Infrastructure.Persistence.Contexts;
using Microsoft.EntityFrameworkCore;

namespace DerivadaTech.Infrastructure.Persistence.Repositories;

public class EmployeeRepository(AppDbContext dbContext) : IEmployeeRepository
{
    public async Task<IReadOnlyList<Employee>> GetAllAsync(Guid userId, CancellationToken cancellationToken = default)
    {
        return await dbContext.Employee
            .AsNoTracking()
            .Where(e => e.UserId == userId)
            .OrderBy(e => e.Name)
            .ToListAsync(cancellationToken);
    }

    public Task<Employee?> GetByIdAsync(Guid id, Guid userId, CancellationToken cancellationToken = default)
    {
        return dbContext.Employee
            .FirstOrDefaultAsync(e => e.Id == id && e.UserId == userId, cancellationToken);
    }

    public Task<Employee?> GetByEmailAsync(string email, CancellationToken cancellationToken = default)
    {
        var normalized = email.Trim().ToLowerInvariant();
        return dbContext.Employee
            .FirstOrDefaultAsync(e => e.Email == normalized, cancellationToken);
    }

    public Task<Employee?> GetByInviteTokenHashAsync(string tokenHash, CancellationToken cancellationToken = default)
    {
        return dbContext.Employee
            .FirstOrDefaultAsync(e => e.InviteTokenHash == tokenHash, cancellationToken);
    }

    public Task<bool> EmailExistsAsync(string email, CancellationToken cancellationToken = default)
    {
        var normalized = email.Trim().ToLowerInvariant();
        return dbContext.Employee
            .AnyAsync(e => e.Email == normalized, cancellationToken);
    }

    public async Task AddAsync(Employee employee, CancellationToken cancellationToken = default)
    {
        await dbContext.Employee.AddAsync(employee, cancellationToken);
    }

    public void Remove(Employee employee)
    {
        dbContext.Employee.Remove(employee);
    }
}
