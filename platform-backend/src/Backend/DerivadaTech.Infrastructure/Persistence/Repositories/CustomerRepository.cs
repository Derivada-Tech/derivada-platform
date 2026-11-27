using DerivadaTech.Domain.Aggregates.Customers;
using DerivadaTech.Infrastructure.Persistence.Contexts;
using Microsoft.EntityFrameworkCore;

namespace DerivadaTech.Infrastructure.Persistence.Repositories;

public class CustomerRepository(AppDbContext dbContext) : ICustomerRepository
{
    public async Task AddAsync(Customer customer, CancellationToken cancellationToken = default)
    {
        await dbContext.Customers.AddAsync(customer, cancellationToken);
    }

    public async Task<IReadOnlyList<Customer>> GetAllAsync(Guid userId, CancellationToken cancellationToken = default)
    {
        return await dbContext.Customers
            .AsNoTracking()
            .Where(customer => customer.UserId == userId && customer.DeletedAtUtc == null)
            .OrderBy(customer => customer.Name)
            .ToListAsync(cancellationToken);
    }

    public Task<Customer?> GetByIdAsync(Guid id, Guid userId, CancellationToken cancellationToken = default)
    {
        return dbContext.Customers
            .FirstOrDefaultAsync(c => c.Id == id && c.UserId == userId && c.DeletedAtUtc == null, cancellationToken);
    }
}
