namespace DerivadaTech.Domain.Aggregates.Customers;

public class Customer
{
    private Customer()
    {
    }

    private Customer(
        Guid id,
        Guid userId,
        string name,
        string? cnpj,
        string? email,
        string? phone,
        Address? address,
        DateTime createdAtUtc)
    {
        Id = id;
        UserId = userId;
        Name = name;
        Cnpj = cnpj;
        Email = email;
        Phone = phone;
        Address = address;
        DeletedAtUtc = null;
        CreatedAtUtc = createdAtUtc;
        UpdatedAtUtc = createdAtUtc;
    }

    public Guid Id { get; private set; }
    public Guid UserId { get; private set; }
    public string Name { get; private set; } = string.Empty;
    public string? Cnpj { get; private set; }
    public string? Email { get; private set; }
    public string? Phone { get; private set; }
    public Address? Address { get; private set; }
    public DateTime? DeletedAtUtc { get; private set; }
    public DateTime CreatedAtUtc { get; private set; }
    public DateTime UpdatedAtUtc { get; private set; }

    public static Customer Create(
        Guid userId,
        string name,
        string? cnpj,
        string? email,
        string? phone,
        Address? address,
        DateTime? createdAtUtc = null)
    {
        var timestamp = createdAtUtc ?? DateTime.UtcNow;

        return new Customer(
            Guid.NewGuid(),
            userId,
            name.Trim(),
            NormalizeOptional(cnpj),
            NormalizeEmail(email),
            NormalizeOptional(phone),
            address,
            timestamp);
    }

    public void Update(
        string name,
        string? cnpj,
        string? email,
        string? phone,
        Address? address,
        DateTime? updatedAtUtc = null)
    {
        Name = name.Trim();
        Cnpj = NormalizeOptional(cnpj);
        Email = NormalizeEmail(email);
        Phone = NormalizeOptional(phone);
        Address = address;
        UpdatedAtUtc = updatedAtUtc ?? DateTime.UtcNow;
    }

    public void Deactivate(DateTime? updatedAtUtc = null)
    {
        var timestamp = updatedAtUtc ?? DateTime.UtcNow;
        DeletedAtUtc = timestamp;
        UpdatedAtUtc = timestamp;
    }

    public void Restore(DateTime? updatedAtUtc = null)
    {
        DeletedAtUtc = null;
        UpdatedAtUtc = updatedAtUtc ?? DateTime.UtcNow;
    }

    private static string? NormalizeOptional(string? value)
    {
        if (string.IsNullOrWhiteSpace(value)) return null;
        return value.Trim();
    }

    private static string? NormalizeEmail(string? value)
    {
        if (string.IsNullOrWhiteSpace(value)) return null;
        return value.Trim().ToLowerInvariant();
    }
}
