using Bogus;
using DerivadaTech.Application.DTOs;

namespace CommonTestUtillities.Requests;

public class RequestAllocateEmployeeBuilder
{
    public static AllocateEmployeeRequest Build()
    {
        return new Faker<AllocateEmployeeRequest>()
            .CustomInstantiator(f => new AllocateEmployeeRequest(
                Guid.NewGuid(),
                f.Random.Decimal(1, 40),
                f.Finance.Amount(20, 200)
            ));
    }
}
