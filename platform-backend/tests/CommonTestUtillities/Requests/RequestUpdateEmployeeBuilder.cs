using Bogus;
using DerivadaTech.Application.DTOs;

namespace CommonTestUtillities.Requests;

public class RequestUpdateEmployeeBuilder
{
    public static UpdateEmployeeRequest Build()
    {
        return new Faker<UpdateEmployeeRequest>()
            .CustomInstantiator(f => new UpdateEmployeeRequest(
                f.Person.FullName,
                f.Internet.Email(),
                f.Finance.Amount(20, 200)
            ));
    }
}
