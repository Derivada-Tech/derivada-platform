using Bogus;
using DerivadaTech.Application.DTOs;

namespace CommonTestUtillities.Requests;

public class RequestAddExtraCostBuilder
{
    public static AddExtraCostRequest Build()
    {
        return new Faker<AddExtraCostRequest>()
            .CustomInstantiator(f => new AddExtraCostRequest(
                f.Commerce.ProductAdjective(),
                f.Finance.Amount(5, 500)
            ));
    }
}
