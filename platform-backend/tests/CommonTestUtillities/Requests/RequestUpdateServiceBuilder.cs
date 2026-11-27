using Bogus;
using DerivadaTech.Application.DTOs;

namespace CommonTestUtillities.Requests;

public class RequestUpdateServiceBuilder
{
    public static UpdateServiceRequest Build()
    {
        return new Faker<UpdateServiceRequest>()
            .CustomInstantiator(f => new UpdateServiceRequest(
                f.Commerce.ProductName(),
                f.Commerce.ProductDescription()
            ));
    }
}
