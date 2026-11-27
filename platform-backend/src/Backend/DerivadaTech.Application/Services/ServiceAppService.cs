using DerivadaTech.Application.Abstractions;
using DerivadaTech.Application.DTOs;
using DerivadaTech.Domain.Aggregates.Customers;
using DerivadaTech.Domain.Aggregates.Services;
using DerivadaTech.Domain.Aggregates.Work;
using DerivadaTech.Domain.Interfaces;

namespace DerivadaTech.Application.Services;

public class ServiceAppService(
    IServiceRepository serviceRepository,
    ICustomerRepository customerRepository,
    IWorkRepository workRepository,
    IUnitOfWork unitOfWork,
    ICurrentUserService currentUser)
{
    public async Task<IReadOnlyList<ServiceResponse>> GetAllAsync(CancellationToken ct = default)
    {
        var services = await serviceRepository.GetAllAsync(currentUser.UserId, ct);
        return await MapServicesAsync(services, ct);
    }

    public async Task<ServiceResponse?> GetByIdAsync(Guid id, CancellationToken ct = default)
    {
        var service = await serviceRepository.GetByIdAsync(id, currentUser.UserId, ct);
        if (service is null) return null;

        return (await MapServicesAsync(new[] { service }, ct)).Single();
    }

    public async Task<ServiceResponse?> CreateAsync(CreateServiceRequest request, CancellationToken ct = default)
    {
        if (!await CustomerExistsAsync(request.CustomerId, ct))
        {
            return null;
        }

        var service = Service.Create(currentUser.UserId, request.Name, request.Description, request.CustomerId);
        await serviceRepository.AddAsync(service, ct);
        await unitOfWork.SaveChangesAsync(ct);

        return (await MapServicesAsync(new[] { service }, ct)).Single();
    }

    public async Task<ServiceResponse?> UpdateAsync(Guid id, UpdateServiceRequest request, CancellationToken ct = default)
    {
        var service = await serviceRepository.GetByIdAsync(id, currentUser.UserId, ct);
        if (service is null) return null;

        if (!await CustomerExistsAsync(request.CustomerId, ct))
        {
            return null;
        }

        service.UpdateDetails(request.Name, request.Description, request.CustomerId);
        await unitOfWork.SaveChangesAsync(ct);

        return (await MapServicesAsync(new[] { service }, ct)).Single();
    }

    public async Task<ServiceResponse?> UpdateStatusAsync(Guid id, UpdateServiceStatusRequest request, CancellationToken ct = default)
    {
        var service = await serviceRepository.GetByIdAsync(id, currentUser.UserId, ct);
        if (service is null) return null;

        service.UpdateStatus(ParseStatus(request.Status));
        await unitOfWork.SaveChangesAsync(ct);

        return (await MapServicesAsync(new[] { service }, ct)).Single();
    }

    public async Task<bool> DeleteAsync(Guid id, CancellationToken ct = default)
    {
        var service = await serviceRepository.GetByIdAsync(id, currentUser.UserId, ct);
        if (service is null) return false;

        var linkedWorks = await workRepository.GetByIdsAsync(service.Items.Select(item => item.WorkId), ct);

        foreach (var work in linkedWorks)
        {
            workRepository.Remove(work);
        }

        serviceRepository.Remove(service);
        await unitOfWork.SaveChangesAsync(ct);
        return true;
    }

    public async Task<ServiceResponse?> CreateWorkAsync(Guid serviceId, CreateWorkRequest request, CancellationToken ct = default)
    {
        var service = await serviceRepository.GetByIdAsync(serviceId, currentUser.UserId, ct);
        if (service is null) return null;

        var work = Work.Create(request.Name, request.Description);
        await workRepository.AddAsync(work, ct);
        service.AddWork(work.Id);
        await unitOfWork.SaveChangesAsync(ct);

        return (await MapServicesAsync(new[] { service }, ct)).Single();
    }

    public async Task<bool?> DeleteWorkAsync(Guid serviceId, Guid workId, CancellationToken ct = default)
    {
        var service = await serviceRepository.GetByIdAsync(serviceId, currentUser.UserId, ct);
        if (service is null) return null;

        if (!service.RemoveWork(workId))
        {
            return false;
        }

        var work = await workRepository.GetByIdForUserAsync(workId, currentUser.UserId, ct);
        if (work is not null)
        {
            workRepository.Remove(work);
        }

        await unitOfWork.SaveChangesAsync(ct);
        return true;
    }

    private async Task<IReadOnlyList<ServiceResponse>> MapServicesAsync(
        IReadOnlyList<Service> services,
        CancellationToken ct)
    {
        var allWorkIds = services
            .SelectMany(service => service.Items.Select(item => item.WorkId))
            .Distinct()
            .ToArray();

        var works = await workRepository.GetByIdsAsync(allWorkIds, ct);
        var workMap = works.ToDictionary(work => work.Id, MapWork);

        return services
            .Select(service =>
            {
                var orderedWorks = service.Items
                    .OrderBy(item => item.Order)
                    .Select(item => workMap.GetValueOrDefault(item.WorkId))
                    .Where(work => work is not null)
                    .Cast<WorkResponse>()
                    .ToList();

                return new ServiceResponse(
                    service.Id,
                    service.Name,
                    service.Description,
                    FormatStatus(service.Status),
                    service.CustomerId,
                    service.Customer is null ? null : MapCustomer(service.Customer),
                    orderedWorks);
            })
            .ToList();
    }

    public static bool IsValidStatus(string? status) => TryParseStatus(status, out _);

    private static ServiceStatus ParseStatus(string? status)
    {
        if (TryParseStatus(status, out var parsed))
        {
            return parsed;
        }

        throw new ArgumentOutOfRangeException(nameof(status), status, "Invalid service status.");
    }

    private static bool TryParseStatus(string? status, out ServiceStatus parsed)
    {
        parsed = status?.Trim() switch
        {
            "pending" => ServiceStatus.pending,
            "completed" => ServiceStatus.completed,
            "cancelled" => ServiceStatus.cancelled,
            "in_progress" => ServiceStatus.in_progress,
            _ => default
        };

        return status?.Trim() is "pending" or "completed" or "cancelled" or "in_progress";
    }

    private static string FormatStatus(ServiceStatus status) => status switch
    {
        ServiceStatus.pending => "pending",
        ServiceStatus.completed => "completed",
        ServiceStatus.cancelled => "cancelled",
        ServiceStatus.in_progress => "in_progress",
        _ => "pending"
    };

    private async Task<bool> CustomerExistsAsync(Guid? customerId, CancellationToken ct)
    {
        if (customerId is null) return true;

        var customer = await customerRepository.GetByIdAsync(customerId.Value, currentUser.UserId, ct);
        return customer is not null;
    }

    private static CustomerResponse MapCustomer(Customer customer) =>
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

    private static WorkResponse MapWork(Work work) => new(
        work.Id,
        work.Name,
        work.Description,
        work.Materials.Select(material => new MaterialResponse(
            material.Id,
            material.Name,
            material.Description,
            material.Unit,
            material.UnitValue,
            material.Quantity)).ToList(),
        work.ExtraCosts.Select(extraCost => new ExtraCostResponse(
            extraCost.Id,
            extraCost.Description,
            extraCost.Value)).ToList(),
        work.Allocations.Select(allocation => new EmployeeWorkResponse(
            allocation.Id,
            allocation.EmployeeId,
            allocation.EstimatedHours,
            allocation.HourlyRate)).ToList());
}
