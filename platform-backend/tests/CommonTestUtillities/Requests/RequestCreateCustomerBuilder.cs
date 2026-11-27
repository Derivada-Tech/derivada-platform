using Bogus;
using DerivadaTech.Application.DTOs;

namespace CommonTestUtillities.Requests;

public class RequestCreateCustomerBuilder
{
    public static CreateCustomerRequest Build()
    {
        return new Faker<CreateCustomerRequest>()
            .CustomInstantiator(f => new CreateCustomerRequest(
                f.Company.CompanyName(),
                f.Random.ReplaceNumbers("##.###.###/0001-##"),
                f.Internet.Email(),
                f.Phone.PhoneNumber(),
                RequestAddressBuilder.Build()
            ));
    }
}
