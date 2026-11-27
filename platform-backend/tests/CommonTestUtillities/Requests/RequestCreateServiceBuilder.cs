using Bogus;
using DerivadaTech.Application.DTOs;

namespace CommonTestUtillities.Requests;

public class RequestCreateServiceBuilder
{
    public static CreateServiceRequest Build()
    {
        return new Faker<CreateServiceRequest>()
            .CustomInstantiator(f => new CreateServiceRequest(
                f.Commerce.ProductName(),
                f.Commerce.ProductDescription()
            ));
    }
}
