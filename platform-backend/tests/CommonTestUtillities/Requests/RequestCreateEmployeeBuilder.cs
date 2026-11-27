using Bogus;
using DerivadaTech.Application.DTOs;

namespace CommonTestUtillities.Requests;

public class RequestCreateEmployeeBuilder
{
    public static CreateEmployeeRequest Build()
    {
        return new Faker<CreateEmployeeRequest>()
            .CustomInstantiator(f => new CreateEmployeeRequest(
                f.Person.FullName,
                f.Internet.Email(),
                f.Finance.Amount(20, 200)
            ));
    }
}
