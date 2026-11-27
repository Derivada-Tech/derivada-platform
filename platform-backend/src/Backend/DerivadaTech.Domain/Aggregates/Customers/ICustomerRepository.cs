namespace DerivadaTech.Domain.Aggregates.Customers;

public interface ICustomerRepository
{
    Task AddAsync(Customer customer, CancellationToken cancellationToken = default);
    Task<IReadOnlyList<Customer>> GetAllAsync(Guid userId, CancellationToken cancellationToken = default);
    Task<Customer?> GetByIdAsync(Guid id, Guid userId, CancellationToken cancellationToken = default);
}
