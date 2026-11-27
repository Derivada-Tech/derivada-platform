using Bogus;
using DerivadaTech.Application.DTOs;

namespace CommonTestUtillities.Requests;

public class RequestCreateWorkBuilder
{
    public static CreateWorkRequest Build()
    {
        return new Faker<CreateWorkRequest>()
            .CustomInstantiator(f => new CreateWorkRequest(
                f.Commerce.ProductName(),
                f.Commerce.ProductDescription()
            ));
    }
}
