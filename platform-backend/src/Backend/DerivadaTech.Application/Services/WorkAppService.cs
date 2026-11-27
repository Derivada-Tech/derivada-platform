using DerivadaTech.Application.Abstractions;
using DerivadaTech.Application.DTOs;
using DerivadaTech.Domain.Aggregates.Work;
using DerivadaTech.Domain.Interfaces;

namespace DerivadaTech.Application.Services;

public class WorkAppService(
    IWorkRepository workRepository,
    IUnitOfWork unitOfWork,
    ICurrentUserService currentUser)
{
    public async Task<IReadOnlyList<WorkResponse>> GetAllAsync(CancellationToken ct = default)
    {
        var works = await workRepository.GetAllByUserAsync(currentUser.UserId, ct);
        return works.Select(MapWork).ToList();
    }

    public async Task<WorkResponse?> GetByIdAsync(Guid id, CancellationToken ct = default)
    {
        var work = await workRepository.GetByIdForUserAsync(id, currentUser.UserId, ct);
        return work is null ? null : MapWork(work);
    }

    public async Task<WorkResponse> CreateAsync(CreateWorkRequest request, CancellationToken ct = default)
    {
        var work = Work.Create(request.Name, request.Description);
        await workRepository.AddAsync(work, ct);
        await unitOfWork.SaveChangesAsync(ct);
        return MapWork(work);
    }

    public async Task<WorkResponse?> UpdateAsync(Guid id, UpdateWorkRequest request, CancellationToken ct = default)
    {
        var work = await workRepository.GetByIdForUserAsync(id, currentUser.UserId, ct);
        if (work is null) return null;

        work.UpdateDetails(request.Name, request.Description);
        await unitOfWork.SaveChangesAsync(ct);
        return MapWork(work);
    }

    public async Task<bool> DeleteAsync(Guid id, CancellationToken ct = default)
    {
        var work = await workRepository.GetByIdForUserAsync(id, currentUser.UserId, ct);
        if (work is null) return false;

        workRepository.Remove(work);
        await unitOfWork.SaveChangesAsync(ct);
        return true;
    }

    public async Task<MaterialResponse?> AddMaterialAsync(Guid workId, AddMaterialRequest request, CancellationToken ct = default)
    {
        var work = await workRepository.GetByIdForUserAsync(workId, currentUser.UserId, ct);
        if (work is null) return null;

        var material = work.AddMaterial(request.Name, request.Description, request.Unit, request.UnitValue, request.Quantity);
        workRepository.TrackAdded(material);
        await unitOfWork.SaveChangesAsync(ct);
        return MapMaterial(material);
    }

    public async Task<MaterialResponse?> UpdateMaterialAsync(Guid workId, Guid materialId, UpdateMaterialRequest request, CancellationToken ct = default)
    {
        var work = await workRepository.GetByIdForUserAsync(workId, currentUser.UserId, ct);
        if (work is null) return null;

        var material = work.UpdateMaterial(materialId, request.Name, request.Description, request.Unit, request.UnitValue, request.Quantity);
        if (material is null) return null;

        await unitOfWork.SaveChangesAsync(ct);
        return MapMaterial(material);
    }

    public async Task<bool?> RemoveMaterialAsync(Guid workId, Guid materialId, CancellationToken ct = default)
    {
        var work = await workRepository.GetByIdForUserAsync(workId, currentUser.UserId, ct);
        if (work is null) return null;

        var material = work.Materials.FirstOrDefault(m => m.Id == materialId);
        if (material is null) return false;

        work.RemoveMaterial(materialId);
        workRepository.TrackRemoved(material);
        await unitOfWork.SaveChangesAsync(ct);
        return true;
    }

    public async Task<ExtraCostResponse?> AddExtraCostAsync(Guid workId, AddExtraCostRequest request, CancellationToken ct = default)
    {
        var work = await workRepository.GetByIdForUserAsync(workId, currentUser.UserId, ct);
        if (work is null) return null;

        var extraCost = work.AddExtraCost(request.Description, request.Value);
        workRepository.TrackAdded(extraCost);
        await unitOfWork.SaveChangesAsync(ct);
        return MapExtraCost(extraCost);
    }

    public async Task<ExtraCostResponse?> UpdateExtraCostAsync(Guid workId, Guid extraCostId, UpdateExtraCostRequest request, CancellationToken ct = default)
    {
        var work = await workRepository.GetByIdForUserAsync(workId, currentUser.UserId, ct);
        if (work is null) return null;

        var extraCost = work.UpdateExtraCost(extraCostId, request.Description, request.Value);
        if (extraCost is null) return null;

        await unitOfWork.SaveChangesAsync(ct);
        return MapExtraCost(extraCost);
    }

    public async Task<bool?> RemoveExtraCostAsync(Guid workId, Guid extraCostId, CancellationToken ct = default)
    {
        var work = await workRepository.GetByIdForUserAsync(workId, currentUser.UserId, ct);
        if (work is null) return null;

        var extraCost = work.ExtraCosts.FirstOrDefault(e => e.Id == extraCostId);
        if (extraCost is null) return false;

        work.RemoveExtraCost(extraCostId);
        workRepository.TrackRemoved(extraCost);
        await unitOfWork.SaveChangesAsync(ct);
        return true;
    }

    public async Task<EmployeeWorkResponse?> AllocateEmployeeAsync(Guid workId, AllocateEmployeeRequest request, CancellationToken ct = default)
    {
        var work = await workRepository.GetByIdForUserAsync(workId, currentUser.UserId, ct);
        if (work is null) return null;

        var allocation = work.AllocateEmployee(request.EmployeeId, request.EstimatedHours, request.HourlyRate);
        workRepository.TrackAdded(allocation);
        await unitOfWork.SaveChangesAsync(ct);
        return MapAllocation(allocation);
    }

    public async Task<EmployeeWorkResponse?> UpdateAllocationAsync(Guid workId, Guid allocationId, UpdateEmployeeAllocationRequest request, CancellationToken ct = default)
    {
        var work = await workRepository.GetByIdForUserAsync(workId, currentUser.UserId, ct);
        if (work is null) return null;

        var allocation = work.UpdateAllocation(allocationId, request.EmployeeId, request.EstimatedHours, request.HourlyRate);
        if (allocation is null) return null;

        await unitOfWork.SaveChangesAsync(ct);
        return MapAllocation(allocation);
    }

    public async Task<bool?> DeallocateEmployeeAsync(Guid workId, Guid employeeId, CancellationToken ct = default)
    {
        var work = await workRepository.GetByIdForUserAsync(workId, currentUser.UserId, ct);
        if (work is null) return null;

        var allocation = work.Allocations.FirstOrDefault(a => a.EmployeeId == employeeId);
        if (allocation is null) return false;

        work.DeallocateEmployee(employeeId);
        workRepository.TrackRemoved(allocation);
        await unitOfWork.SaveChangesAsync(ct);
        return true;
    }

    public async Task<IReadOnlyList<MaterialResponse>> SearchSimilarMaterialsAsync(string query, CancellationToken ct = default)
    {
        if (string.IsNullOrWhiteSpace(query))
        {
            return [];
        }

        var similarMaterials = await workRepository.FindSimilarMaterialsAsync(query, ct);
        return similarMaterials.Select(MapMaterial).ToList();
    }

    private static WorkResponse MapWork(Work work) => new(
        work.Id,
        work.Name,
        work.Description,
        work.Materials.Select(MapMaterial).ToList(),
        work.ExtraCosts.Select(MapExtraCost).ToList(),
        work.Allocations.Select(MapAllocation).ToList());

    private static MaterialResponse MapMaterial(Material material) =>
        new(material.Id, material.Name, material.Description, material.Unit, material.UnitValue, material.Quantity);

    private static ExtraCostResponse MapExtraCost(ExtraCost extraCost) =>
        new(extraCost.Id, extraCost.Description, extraCost.Value);

    private static EmployeeWorkResponse MapAllocation(EmployeeWork allocation) =>
        new(allocation.Id, allocation.EmployeeId, allocation.EstimatedHours, allocation.HourlyRate);
}
