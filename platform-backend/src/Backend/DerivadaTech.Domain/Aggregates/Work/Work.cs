namespace DerivadaTech.Domain.Aggregates.Work;

public class Work
{
    private readonly List<Material> _materials = new();
    private readonly List<ExtraCost> _extraCosts = new();
    private readonly List<EmployeeWork> _allocations = new();

    private Work()
    {
    }

    private Work(Guid id, string name, string description)
    {
        Id = id;
        Name = name;
        Description = description;
    }

    public Guid Id { get; private set; }
    public string Name { get; private set; } = string.Empty;
    public string Description { get; private set; } = string.Empty;
    public IReadOnlyCollection<Material> Materials => _materials.AsReadOnly();
    public IReadOnlyCollection<ExtraCost> ExtraCosts => _extraCosts.AsReadOnly();
    public IReadOnlyCollection<EmployeeWork> Allocations => _allocations.AsReadOnly();

    public static Work Create(string name, string description)
    {
        return new Work(Guid.NewGuid(), name.Trim(), description.Trim());
    }

    public void UpdateDetails(string name, string description)
    {
        Name = name.Trim();
        Description = description.Trim();
    }

    public Material AddMaterial(string name, string description, string unit, decimal unitValue, int quantity)
    {
        var material = new Material(Guid.NewGuid(), name, description, unitValue, unit, quantity);
        _materials.Add(material);
        return material;
    }

    public bool RemoveMaterial(Guid materialId)
    {
        var material = _materials.FirstOrDefault(m => m.Id == materialId);
        if (material is null) return false;
        _materials.Remove(material);
        return true;
    }

    public Material? UpdateMaterial(Guid materialId, string name, string description, string unit, decimal unitValue, int quantity)
    {
        var material = _materials.FirstOrDefault(m => m.Id == materialId);
        if (material is null) return null;

        material.Update(name, description, unitValue, unit, quantity);
        return material;
    }

    public ExtraCost AddExtraCost(string description, decimal value)
    {
        var extraCost = new ExtraCost(Guid.NewGuid(), description, value);
        _extraCosts.Add(extraCost);
        return extraCost;
    }

    public bool RemoveExtraCost(Guid extraCostId)
    {
        var extraCost = _extraCosts.FirstOrDefault(e => e.Id == extraCostId);
        if (extraCost is null) return false;
        _extraCosts.Remove(extraCost);
        return true;
    }

    public ExtraCost? UpdateExtraCost(Guid extraCostId, string description, decimal value)
    {
        var extraCost = _extraCosts.FirstOrDefault(e => e.Id == extraCostId);
        if (extraCost is null) return null;

        extraCost.Update(description, value);
        return extraCost;
    }

    public EmployeeWork AllocateEmployee(Guid employeeId, decimal hours, decimal rate)
    {
        if (_allocations.Any(x => x.EmployeeId == employeeId))
        {
            throw new InvalidOperationException("Funcionário já alocado.");
        }

        var allocation = new EmployeeWork(employeeId, hours, rate);
        _allocations.Add(allocation);
        return allocation;
    }

    public EmployeeWork? UpdateAllocation(Guid allocationId, Guid employeeId, decimal hours, decimal rate)
    {
        var allocation = _allocations.FirstOrDefault(current => current.Id == allocationId);
        if (allocation is null) return null;

        if (_allocations.Any(current => current.Id != allocationId && current.EmployeeId == employeeId))
        {
            throw new InvalidOperationException("Funcionário já alocado.");
        }

        allocation.Update(employeeId, hours, rate);
        return allocation;
    }

    public bool DeallocateEmployee(Guid employeeId)
    {
        var allocation = _allocations.FirstOrDefault(a => a.EmployeeId == employeeId);
        if (allocation is null) return false;
        _allocations.Remove(allocation);
        return true;
    }
}
