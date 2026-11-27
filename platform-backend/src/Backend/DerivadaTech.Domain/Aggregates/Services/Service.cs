using DerivadaTech.Domain.Aggregates.Customers;

namespace DerivadaTech.Domain.Aggregates.Services;

public class Service
{
    private readonly List<ServiceWork> _items = new();
    public IReadOnlyCollection<ServiceWork> Items => _items.AsReadOnly();
    private Service()
    {
        
    }

    private Service(
        Guid id,
        Guid userId,
        string name,
        string description,
        Guid? customerId
    )
    {
        Id = id;
        UserId = userId;
        Name = name;
        Description = description;
        CustomerId = customerId;
    }

    public Guid Id { get; private set; }
    public Guid UserId { get; private set; }
    public string Name { get; private set; } = string.Empty;
    public string Description { get; private set; } = string.Empty;
    public ServiceStatus Status { get; private set; } = ServiceStatus.pending;
    public Guid? CustomerId { get; private set; }
    public Customer? Customer { get; private set; }
    public DateTime CreatedAtUtc { get; private set;}
    public DateTime? DeletedAtUtc { get; private set;} = null;
    public DateTime UpdatedAtUtc { get; private set;}

    public static Service Create(
        Guid userId,
        string name,
        string description,
        Guid? customerId = null,
        DateTime? createdAtUtc = null)
    {
        var timestamp = createdAtUtc ?? DateTime.UtcNow;

        return new Service(Guid.NewGuid(), userId, name.Trim(), description.Trim(), customerId)
        {
            CreatedAtUtc = timestamp,
            UpdatedAtUtc = timestamp,
            DeletedAtUtc = null
        };
    }

    public void UpdateDetails(string name, string description, Guid? customerId = null, DateTime? updatedAtUtc = null)
    {
        Name = name.Trim();
        Description = description.Trim();
        CustomerId = customerId;
        UpdatedAtUtc = updatedAtUtc ?? DateTime.UtcNow;
    }

    public void UpdateStatus(ServiceStatus status, DateTime? updatedAtUtc = null)
    {
        Status = status;
        UpdatedAtUtc = updatedAtUtc ?? DateTime.UtcNow;
    }

    public void AddWork(Guid workId)
    {
        if (_items.Any(item => item.MatchesWork(workId)))
        {
            return;
        }

        var nextOrder = _items.Count + 1;
        var item = new ServiceWork(workId, nextOrder);
        _items.Add(item);
    }

    public bool RemoveWork(Guid workId)
    {
        var item = _items.FirstOrDefault(current => current.MatchesWork(workId));
        if (item is null) return false;

        _items.Remove(item);

        for (var index = 0; index < _items.Count; index++)
        {
            _items[index].UpdateOrder(index + 1);
        }

        return true;
    }

    public bool HasWork(Guid workId)
    {
        return _items.Any(item => item.MatchesWork(workId));
    }
}
