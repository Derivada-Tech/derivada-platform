using CommonTestUtillities.Requests;
using DerivadaTech.Application.Abstractions;
using DerivadaTech.Application.Services;
using DerivadaTech.Domain.Aggregates.Work;
using DerivadaTech.Domain.Interfaces;
using FluentAssertions;
using Moq;

namespace DerivadaTech.Application.Tests;

public class WorkAppServiceTests
{
    private readonly Mock<IWorkRepository> _workRepositoryMock;
    private readonly Mock<IUnitOfWork> _unitOfWorkMock;
    private readonly Mock<ICurrentUserService> _currentUserMock;
    private readonly WorkAppService _service;
    private readonly Guid _userId;

    public WorkAppServiceTests()
    {
        _workRepositoryMock = new Mock<IWorkRepository>();
        _unitOfWorkMock = new Mock<IUnitOfWork>();
        _currentUserMock = new Mock<ICurrentUserService>();
        _userId = Guid.NewGuid();
        _currentUserMock.Setup(x => x.UserId).Returns(_userId);

        _service = new WorkAppService(
            _workRepositoryMock.Object,
            _unitOfWorkMock.Object,
            _currentUserMock.Object);
    }

    [Fact]
    public async Task Create_Should_Succeed()
    {
        
        var request = RequestCreateWorkBuilder.Build();

        
        var result = await _service.CreateAsync(request);

        
        result.Should().NotBeNull();
        result.Name.Should().Be(request.Name);
        _workRepositoryMock.Verify(x => x.AddAsync(It.IsAny<Work>(), It.IsAny<CancellationToken>()), Times.Once);
        _unitOfWorkMock.Verify(x => x.SaveChangesAsync(It.IsAny<CancellationToken>()), Times.Once);
    }

    [Fact]
    public async Task GetAll_Should_Return_List()
    {
        var works = new List<Work>
        {
            Work.Create("Work 1", "Desc 1"),
            Work.Create("Work 2", "Desc 2")
        };
        _workRepositoryMock.Setup(x => x.GetAllByUserAsync(_userId, It.IsAny<CancellationToken>()))
            .ReturnsAsync(works);

        var result = await _service.GetAllAsync();

        result.Should().HaveCount(2);
    }

    [Fact]
    public async Task AddMaterial_Should_Succeed()
    {
        
        var work = Work.Create("Work 1", "Desc 1");
        var request = RequestAddMaterialBuilder.Build();
        _workRepositoryMock.Setup(x => x.GetByIdForUserAsync(work.Id, _userId, It.IsAny<CancellationToken>()))
            .ReturnsAsync(work);

        
        var result = await _service.AddMaterialAsync(work.Id, request);

        
        result.Should().NotBeNull();
        result!.Name.Should().Be(request.Name);
        work.Materials.Should().HaveCount(1);
        _workRepositoryMock.Verify(x => x.TrackAdded(It.IsAny<Material>()), Times.Once);
        _unitOfWorkMock.Verify(x => x.SaveChangesAsync(It.IsAny<CancellationToken>()), Times.Once);
    }

    [Fact]
    public async Task AddExtraCost_Should_Succeed()
    {
        
        var work = Work.Create("Work 1", "Desc 1");
        var request = RequestAddExtraCostBuilder.Build();
        _workRepositoryMock.Setup(x => x.GetByIdForUserAsync(work.Id, _userId, It.IsAny<CancellationToken>()))
            .ReturnsAsync(work);

        
        var result = await _service.AddExtraCostAsync(work.Id, request);

        
        result.Should().NotBeNull();
        result!.Description.Should().Be(request.Description);
        work.ExtraCosts.Should().HaveCount(1);
        _workRepositoryMock.Verify(x => x.TrackAdded(It.IsAny<ExtraCost>()), Times.Once);
        _unitOfWorkMock.Verify(x => x.SaveChangesAsync(It.IsAny<CancellationToken>()), Times.Once);
    }

    [Fact]
    public async Task AllocateEmployee_Should_Succeed()
    {
        
        var work = Work.Create("Work 1", "Desc 1");
        var request = RequestAllocateEmployeeBuilder.Build();
        _workRepositoryMock.Setup(x => x.GetByIdForUserAsync(work.Id, _userId, It.IsAny<CancellationToken>()))
            .ReturnsAsync(work);

        
        var result = await _service.AllocateEmployeeAsync(work.Id, request);

        
        result.Should().NotBeNull();
        result!.EmployeeId.Should().Be(request.EmployeeId);
        work.Allocations.Should().HaveCount(1);
        _workRepositoryMock.Verify(x => x.TrackAdded(It.IsAny<EmployeeWork>()), Times.Once);
        _unitOfWorkMock.Verify(x => x.SaveChangesAsync(It.IsAny<CancellationToken>()), Times.Once);
    }
}
