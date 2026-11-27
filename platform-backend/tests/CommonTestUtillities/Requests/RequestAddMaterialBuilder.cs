using Bogus;
using DerivadaTech.Application.DTOs;

namespace CommonTestUtillities.Requests;

public class RequestAddMaterialBuilder
{
    public static AddMaterialRequest Build()
    {
        return new Faker<AddMaterialRequest>()
            .CustomInstantiator(f => new AddMaterialRequest(
                f.Commerce.ProductName(),
                f.Commerce.ProductDescription(),
                f.PickRandom(new[] { "un", "m", "kg", "m2" }),
                f.Finance.Amount(1, 100),
                f.Random.Int(1, 10)
            ));
    }
}
