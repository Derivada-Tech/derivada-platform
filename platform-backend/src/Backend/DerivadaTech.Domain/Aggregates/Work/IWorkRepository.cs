namespace DerivadaTech.Domain.Aggregates.Work;

public interface IWorkRepository
{
    Task<IReadOnlyList<Work>> GetAllByUserAsync(Guid userId, CancellationToken cancellationToken = default);
    Task<IReadOnlyList<Work>> GetByIdsAsync(IEnumerable<Guid> ids, CancellationToken cancellationToken = default);
    Task<Work?> GetByIdForUserAsync(Guid id, Guid userId, CancellationToken cancellationToken = default);
    Task AddAsync(Work work, CancellationToken cancellationToken = default);
    void Remove(Work work);
    void TrackAdded<T>(T entity) where T : class;
    void TrackRemoved<T>(T entity) where T : class;
    Task<IReadOnlyList<Material>> FindSimilarMaterialsAsync(string description, CancellationToken cancellationToken = default);
}
