using DerivadaTech.Domain.Aggregates.Work;
using DerivadaTech.Infrastructure.Persistence.Contexts;
using Microsoft.EntityFrameworkCore;

namespace DerivadaTech.Infrastructure.Persistence.Repositories;

public class WorkRepository(AppDbContext dbContext) : IWorkRepository
{
    public async Task<IReadOnlyList<Work>> GetAllByUserAsync(Guid userId, CancellationToken cancellationToken = default)
    {
        var ownedWorkIds = dbContext.Services
            .Where(s => s.UserId == userId)
            .SelectMany(s => s.Items)
            .Select(item => item.WorkId);

        return await dbContext.Works
            .AsNoTracking()
            .Include(w => w.Materials)
            .Include(w => w.ExtraCosts)
            .Include(w => w.Allocations)
            .Where(w => ownedWorkIds.Contains(w.Id))
            .OrderBy(w => w.Name)
            .ToListAsync(cancellationToken);
    }

    public async Task<IReadOnlyList<Work>> GetByIdsAsync(IEnumerable<Guid> ids, CancellationToken cancellationToken = default)
    {
        var workIds = ids.Distinct().ToArray();

        if (workIds.Length == 0)
        {
            return [];
        }

        return await dbContext.Works
            .AsNoTracking()
            .Include(w => w.Materials)
            .Include(w => w.ExtraCosts)
            .Include(w => w.Allocations)
            .Where(w => workIds.Contains(w.Id))
            .ToListAsync(cancellationToken);
    }

    public Task<Work?> GetByIdForUserAsync(Guid id, Guid userId, CancellationToken cancellationToken = default)
    {
        var isOwned = dbContext.Services
            .Where(s => s.UserId == userId)
            .SelectMany(s => s.Items)
            .Any(item => item.WorkId == id);

        if (!isOwned)
        {
            return Task.FromResult<Work?>(null);
        }

        return dbContext.Works
            .Include(w => w.Materials)
            .Include(w => w.ExtraCosts)
            .Include(w => w.Allocations)
            .FirstOrDefaultAsync(w => w.Id == id, cancellationToken);
    }

    public async Task AddAsync(Work work, CancellationToken cancellationToken = default)
    {
        await dbContext.Works.AddAsync(work, cancellationToken);
    }

    public void Remove(Work work)
    {
        dbContext.Works.Remove(work);
    }

    public void TrackAdded<T>(T entity) where T : class
    {
        dbContext.Entry(entity).State = EntityState.Added;
    }

    public void TrackRemoved<T>(T entity) where T : class
    {
        dbContext.Entry(entity).State = EntityState.Deleted;
    }

    public async Task<IReadOnlyList<Material>> FindSimilarMaterialsAsync(string description, CancellationToken cancellationToken = default)
    {
        // Utiliza o pg_trgm para buscar os 5 materiais mais parecidos do banco de dados inteiro
        // que tenham pelo menos 30% de similaridade (> 0.3)
        return await dbContext.Set<Material>()
            .AsNoTracking()
            .Where(m => EF.Functions.TrigramsSimilarity(m.Name, description) > 0.3)
            .OrderByDescending(m => EF.Functions.TrigramsSimilarity(m.Name, description))
            .Take(5)
            .ToListAsync(cancellationToken);
    }
}
