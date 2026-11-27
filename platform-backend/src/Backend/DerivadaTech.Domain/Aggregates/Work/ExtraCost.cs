namespace DerivadaTech.Domain.Aggregates.Work;

public class ExtraCost
{
    private ExtraCost()
    {
    }

    internal ExtraCost(Guid id, string description, decimal value)
    {
        Id = id;
        Description = description;
        Value = value;
    }

    public Guid Id { get; private set; }
    public string Description { get; private set; } = string.Empty;
    public decimal Value { get; private set; } = 0;

    internal void Update(string description, decimal value)
    {
        Description = description;
        Value = value;
    }
}
