using CommonTestUtillities.Requests;
using DerivadaTech.Application.Abstractions;
using DerivadaTech.Application.DTOs;
using DerivadaTech.Application.Services;
using DerivadaTech.Domain.Aggregates.Customers;
using DerivadaTech.Domain.Aggregates.Services;
using DerivadaTech.Domain.Aggregates.Work;
using DerivadaTech.Domain.Interfaces;
using FluentAssertions;
using Moq;

namespace DerivadaTech.Application.Tests;

public class ServiceAppServiceTests
{
    private readonly Mock<IServiceRepository> _serviceRepositoryMock;
    private readonly Mock<ICustomerRepository> _customerRepositoryMock;
    private readonly Mock<IWorkRepository> _workRepositoryMock;
    private readonly Mock<IUnitOfWork> _unitOfWorkMock;
    private readonly Mock<ICurrentUserService> _currentUserMock;
    private readonly ServiceAppService _service;
    private readonly Guid _userId;

    public ServiceAppServiceTests()
    {
        _serviceRepositoryMock = new Mock<IServiceRepository>();
        _customerRepositoryMock = new Mock<ICustomerRepository>();
        _workRepositoryMock = new Mock<IWorkRepository>();
        _unitOfWorkMock = new Mock<IUnitOfWork>();
        _currentUserMock = new Mock<ICurrentUserService>();
        _userId = Guid.NewGuid();
        _currentUserMock.Setup(x => x.UserId).Returns(_userId);

        _service = new ServiceAppService(
            _serviceRepositoryMock.Object,
            _customerRepositoryMock.Object,
            _workRepositoryMock.Object,
            _unitOfWorkMock.Object,
            _currentUserMock.Object);
    }

    [Fact]
    public async Task Create_Should_Succeed()
    {
        // Arrange
        var request = RequestCreateServiceBuilder.Build();
        _workRepositoryMock.Setup(x => x.GetByIdsAsync(It.IsAny<IEnumerable<Guid>>(), It.IsAny<CancellationToken>()))
            .ReturnsAsync(new List<Work>());

        // Act
        var result = await _service.CreateAsync(request);

        // Assert
        result.Should().NotBeNull();
        result!.Name.Should().Be(request.Name);
        _serviceRepositoryMock.Verify(x => x.AddAsync(It.IsAny<Service>(), It.IsAny<CancellationToken>()), Times.Once);
        _unitOfWorkMock.Verify(x => x.SaveChangesAsync(It.IsAny<CancellationToken>()), Times.Once);
    }

    [Fact]
    public async Task Create_Should_Associate_Customer_When_CustomerId_Is_Provided()
    {
        // Arrange
        var customer = Customer.Create(_userId, "Customer 1", null, null, null, null);
        var request = new CreateServiceRequest("Service 1", "Desc 1", customer.Id);

        _customerRepositoryMock.Setup(x => x.GetByIdAsync(customer.Id, _userId, It.IsAny<CancellationToken>()))
            .ReturnsAsync(customer);
        _workRepositoryMock.Setup(x => x.GetByIdsAsync(It.IsAny<IEnumerable<Guid>>(), It.IsAny<CancellationToken>()))
            .ReturnsAsync(new List<Work>());

        Service? capturedService = null;
        _serviceRepositoryMock.Setup(x => x.AddAsync(It.IsAny<Service>(), It.IsAny<CancellationToken>()))
            .Callback<Service, CancellationToken>((service, _) => capturedService = service)
            .Returns(Task.CompletedTask);

        // Act
        var result = await _service.CreateAsync(request);

        // Assert
        result.Should().NotBeNull();
        result!.CustomerId.Should().Be(customer.Id);
        capturedService.Should().NotBeNull();
        capturedService!.CustomerId.Should().Be(customer.Id);
    }

    [Fact]
    public async Task UpdateStatus_Should_Update_Service_Status()
    {
        // Arrange
        var service = Service.Create(_userId, "Service 1", "Desc 1");
        var request = new UpdateServiceStatusRequest("completed");
        _serviceRepositoryMock.Setup(x => x.GetByIdAsync(service.Id, _userId, It.IsAny<CancellationToken>()))
            .ReturnsAsync(service);
        _workRepositoryMock.Setup(x => x.GetByIdsAsync(It.IsAny<IEnumerable<Guid>>(), It.IsAny<CancellationToken>()))
            .ReturnsAsync(new List<Work>());

        // Act
        var result = await _service.UpdateStatusAsync(service.Id, request);

        // Assert
        result.Should().NotBeNull();
        result!.Status.Should().Be("completed");
        service.Status.Should().Be(ServiceStatus.completed);
        _unitOfWorkMock.Verify(x => x.SaveChangesAsync(It.IsAny<CancellationToken>()), Times.Once);
    }

    [Fact]
    public async Task GetAll_Should_Return_List()
    {
        // Arrange
        var services = new List<Service>
        {
            Service.Create(_userId, "Service 1", "Desc 1"),
            Service.Create(_userId, "Service 2", "Desc 2")
        };
        _serviceRepositoryMock.Setup(x => x.GetAllAsync(_userId, It.IsAny<CancellationToken>()))
            .ReturnsAsync(services);
        _workRepositoryMock.Setup(x => x.GetByIdsAsync(It.IsAny<IEnumerable<Guid>>(), It.IsAny<CancellationToken>()))
            .ReturnsAsync(new List<Work>());

        // Act
        var result = await _service.GetAllAsync();

        // Assert
        result.Should().HaveCount(2);
    }

    [Fact]
    public async Task GetById_Should_Return_Service_When_Exists()
    {
        // Arrange
        var service = Service.Create(_userId, "Service 1", "Desc 1");
        _serviceRepositoryMock.Setup(x => x.GetByIdAsync(service.Id, _userId, It.IsAny<CancellationToken>()))
            .ReturnsAsync(service);
        _workRepositoryMock.Setup(x => x.GetByIdsAsync(It.IsAny<IEnumerable<Guid>>(), It.IsAny<CancellationToken>()))
            .ReturnsAsync(new List<Work>());

        // Act
        var result = await _service.GetByIdAsync(service.Id);

        // Assert
        result.Should().NotBeNull();
        result!.Name.Should().Be("Service 1");
    }

    [Fact]
    public async Task CreateWork_Should_Add_Work_To_Service()
    {
        // Arrange
        var service = Service.Create(_userId, "Service 1", "Desc 1");
        var request = new CreateWorkRequest("New Work", "Work Desc");
        _serviceRepositoryMock.Setup(x => x.GetByIdAsync(service.Id, _userId, It.IsAny<CancellationToken>()))
            .ReturnsAsync(service);
        _workRepositoryMock.Setup(x => x.GetByIdsAsync(It.IsAny<IEnumerable<Guid>>(), It.IsAny<CancellationToken>()))
            .ReturnsAsync(new List<Work>());

        // Act
        var result = await _service.CreateWorkAsync(service.Id, request);

        // Assert
        result.Should().NotBeNull();
        service.Items.Should().HaveCount(1);
        _workRepositoryMock.Verify(x => x.AddAsync(It.IsAny<Work>(), It.IsAny<CancellationToken>()), Times.Once);
        _unitOfWorkMock.Verify(x => x.SaveChangesAsync(It.IsAny<CancellationToken>()), Times.Once);
    }
}
