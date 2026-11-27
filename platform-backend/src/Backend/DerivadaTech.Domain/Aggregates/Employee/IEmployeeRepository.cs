namespace DerivadaTech.Domain.Aggregates.Employee;

public interface IEmployeeRepository
{
    Task<IReadOnlyList<Employee>> GetAllAsync(Guid userId, CancellationToken cancellationToken = default);
    Task<Employee?> GetByIdAsync(Guid id, Guid userId, CancellationToken cancellationToken = default);

    /// <summary>Finds the (globally unique) employee with the given email; used for employee login.</summary>
    Task<Employee?> GetByEmailAsync(string email, CancellationToken cancellationToken = default);

    /// <summary>Finds the employee holding the given invite-token hash; used to accept an invite.</summary>
    Task<Employee?> GetByInviteTokenHashAsync(string tokenHash, CancellationToken cancellationToken = default);

    Task<bool> EmailExistsAsync(string email, CancellationToken cancellationToken = default);
    Task AddAsync(Employee employee, CancellationToken cancellationToken = default);
    void Remove(Employee employee);
}
