using DerivadaTech.Domain.Aggregates.Services;
using DerivadaTech.Infrastructure.Persistence.Contexts;
using Microsoft.EntityFrameworkCore;

namespace DerivadaTech.Infrastructure.Persistence.Repositories;

public class ServiceRepository(AppDbContext dbContext) : IServiceRepository
{
    public async Task<IReadOnlyList<Service>> GetAllAsync(Guid userId, CancellationToken cancellationToken = default)
    {
        return await dbContext.Services
            .AsNoTracking()
            .Include(service => service.Customer)
            .Include(service => service.Items)
            .Where(service => service.UserId == userId)
            .OrderBy(service => service.Name)
            .ToListAsync(cancellationToken);
    }

    public Task<Service?> GetByIdAsync(Guid id, Guid userId, CancellationToken cancellationToken = default)
    {
        return dbContext.Services
            .Include(service => service.Customer)
            .Include(service => service.Items)
            .FirstOrDefaultAsync(service => service.Id == id && service.UserId == userId, cancellationToken);
    }

    public Task AddAsync(Service service, CancellationToken cancellationToken = default)
    {
        return dbContext.Services.AddAsync(service, cancellationToken).AsTask();
    }

    public void Remove(Service service)
    {
        dbContext.Services.Remove(service);
    }
}
