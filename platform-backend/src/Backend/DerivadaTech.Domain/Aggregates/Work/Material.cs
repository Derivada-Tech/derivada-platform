namespace DerivadaTech.Domain.Aggregates.Work;

public class Material
{
    internal Material()
    {
        
    }

    internal Material(
        Guid id,
        string name,
        string description,
        decimal unitValue,
        string unit,
        int quantity
    )
    {
        Id = id;
        Name = name;
        Description = description;
        UnitValue = unitValue;
        Unit = unit;
        Quantity = quantity;
    }

    public Guid Id { get; private set;}
    public string Name { get; private set; } = string.Empty;
    public string Description { get; private set; } = string.Empty;
    public string Unit { get; private set; } = string.Empty;
    public decimal UnitValue { get; private set; } = 0;
    public int Quantity { get; private set; } = 0;

    internal void Update(
        string name,
        string description,
        decimal unitValue,
        string unit,
        int quantity)
    {
        Name = name;
        Description = description;
        UnitValue = unitValue;
        Unit = unit;
        Quantity = quantity;
    }
}
