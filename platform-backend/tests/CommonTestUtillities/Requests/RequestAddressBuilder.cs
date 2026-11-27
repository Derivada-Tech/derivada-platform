using Bogus;
using DerivadaTech.Application.DTOs;

namespace CommonTestUtillities.Requests;

public class RequestAddressBuilder
{
    public static AddressDto Build()
    {
        return new Faker<AddressDto>()
            .CustomInstantiator(f => new AddressDto(
                f.Address.StreetName(),
                f.Address.BuildingNumber(),
                f.Address.SecondaryAddress(),
                f.Address.County(),
                f.Address.ZipCode(),
                f.Address.City()
            ));
    }
}
