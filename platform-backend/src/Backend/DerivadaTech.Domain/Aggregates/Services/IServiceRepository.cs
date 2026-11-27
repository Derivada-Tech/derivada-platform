namespace DerivadaTech.Domain.Aggregates.Services;

public interface IServiceRepository
{
    Task<IReadOnlyList<Service>> GetAllAsync(Guid userId, CancellationToken cancellationToken = default);
    Task<Service?> GetByIdAsync(Guid id, Guid userId, CancellationToken cancellationToken = default);
    Task AddAsync(Service service, CancellationToken cancellationToken = default);
    void Remove(Service service);
}
