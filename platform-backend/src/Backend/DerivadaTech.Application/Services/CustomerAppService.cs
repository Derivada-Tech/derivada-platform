using DerivadaTech.Application.Abstractions;
using DerivadaTech.Application.DTOs;
using DerivadaTech.Domain.Aggregates.Customers;
using DerivadaTech.Domain.Interfaces;

namespace DerivadaTech.Application.Services;

public class CustomerAppService(
    ICustomerRepository customerRepository,
    IUnitOfWork unitOfWork,
    ICurrentUserService currentUser)
{
    public async Task<IReadOnlyList<CustomerResponse>> GetAllAsync(CancellationToken ct = default)
    {
        var customers = await customerRepository.GetAllAsync(currentUser.UserId, ct);
        return customers.Select(MapResponse).ToList();
    }

    public async Task<CustomerResponse?> GetByIdAsync(Guid id, CancellationToken ct = default)
    {
        var customer = await customerRepository.GetByIdAsync(id, currentUser.UserId, ct);
        return customer is null ? null : MapResponse(customer);
    }

    public async Task<CustomerResponse> CreateAsync(CreateCustomerRequest request, CancellationToken ct = default)
    {
        var address = MapAddress(request.Address);
        var customer = Customer.Create(currentUser.UserId, request.Name, request.Cnpj, request.Email, request.Phone, address);

        await customerRepository.AddAsync(customer, ct);
        await unitOfWork.SaveChangesAsync(ct);

        return MapResponse(customer);
    }

    public async Task<CustomerResponse?> UpdateAsync(Guid id, UpdateCustomerRequest request, CancellationToken ct = default)
    {
        var customer = await customerRepository.GetByIdAsync(id, currentUser.UserId, ct);
        if (customer is null) return null;

        customer.Update(request.Name, request.Cnpj, request.Email, request.Phone, MapAddress(request.Address));
        await unitOfWork.SaveChangesAsync(ct);

        return MapResponse(customer);
    }

    public async Task<bool> DeleteAsync(Guid id, CancellationToken ct = default)
    {
        var customer = await customerRepository.GetByIdAsync(id, currentUser.UserId, ct);
        if (customer is null) return false;

        customer.Deactivate();
        await unitOfWork.SaveChangesAsync(ct);
        return true;
    }

    private static Address? MapAddress(AddressDto? dto)
    {
        if (dto is null) return null;
        return Address.Create(dto.Street, dto.Number, dto.Complement, dto.Neighborhood, dto.PostalCode, dto.City);
    }

    private static CustomerResponse MapResponse(Customer customer) =>
        new(
            customer.Id,
            customer.Name,
            customer.Cnpj,
            customer.Email,
            customer.Phone,
            customer.Address is null
                ? null
                : new AddressDto(
                    customer.Address.Street,
                    customer.Address.Number,
                    customer.Address.Complement,
                    customer.Address.Neighborhood,
                    customer.Address.PostalCode,
                    customer.Address.City),
            customer.DeletedAtUtc,
            customer.CreatedAtUtc,
            customer.UpdatedAtUtc);
}
