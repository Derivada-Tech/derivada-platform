namespace DerivadaTech.Domain.Aggregates.Customers;

public class Address
{
    private Address()
    {
    }

    private Address(
        string street,
        string number,
        string complement,
        string neighborhood,
        string postalCode,
        string city)
    {
        Street = street;
        Number = number;
        Complement = complement;
        Neighborhood = neighborhood;
        PostalCode = postalCode;
        City = city;
    }

    public string Street { get; private set; } = string.Empty;
    public string Number { get; private set; } = string.Empty;
    public string Complement { get; private set; } = string.Empty;
    public string Neighborhood { get; private set; } = string.Empty;
    public string PostalCode { get; private set; } = string.Empty;
    public string City { get; private set; } = string.Empty;

    public static Address? Create(
        string? street,
        string? number,
        string? complement,
        string? neighborhood,
        string? postalCode,
        string? city)
    {
        var s = (street ?? string.Empty).Trim();
        var n = (number ?? string.Empty).Trim();
        var c = (complement ?? string.Empty).Trim();
        var b = (neighborhood ?? string.Empty).Trim();
        var p = (postalCode ?? string.Empty).Trim();
        var ci = (city ?? string.Empty).Trim();

        if (s.Length == 0 && n.Length == 0 && c.Length == 0 && b.Length == 0 && p.Length == 0 && ci.Length == 0)
            return null;

        return new Address(s, n, c, b, p, ci);
    }
}
