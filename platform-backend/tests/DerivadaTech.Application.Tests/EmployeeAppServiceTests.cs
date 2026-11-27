using CommonTestUtillities.Requests;
using DerivadaTech.Application.Abstractions;
using DerivadaTech.Application.Services;
using DerivadaTech.Domain.Aggregates.Employee;
using DerivadaTech.Domain.Interfaces;
using FluentAssertions;
using Microsoft.AspNetCore.Identity;
using Moq;

namespace DerivadaTech.Application.Tests;

public class EmployeeAppServiceTests
{
    private readonly Mock<IEmployeeRepository> _employeeRepositoryMock;
    private readonly Mock<IUnitOfWork> _unitOfWorkMock;
    private readonly Mock<ICurrentUserService> _currentUserMock;
    private readonly EmployeeAppService _service;
    private readonly Guid _userId;

    public EmployeeAppServiceTests()
    {
        _employeeRepositoryMock = new Mock<IEmployeeRepository>();
        _unitOfWorkMock = new Mock<IUnitOfWork>();
        _currentUserMock = new Mock<ICurrentUserService>();
        _userId = Guid.NewGuid();
        _currentUserMock.Setup(x => x.UserId).Returns(_userId);

        _service = new EmployeeAppService(
            _employeeRepositoryMock.Object,
            _unitOfWorkMock.Object,
            _currentUserMock.Object,
            new PasswordHasher<Employee>());
    }

    [Fact]
    public async Task Create_Should_Succeed()
    {
        // Arrange
        var request = RequestCreateEmployeeBuilder.Build();

        // Act
        var result = await _service.CreateAsync(request);

        // Assert
        result.Should().NotBeNull();
        result.Name.Should().Be(request.Name);
        result.Email.Should().Be(request.Email.ToLowerInvariant());
        result.HourlyRate.Should().Be(request.HourlyRate);

        _employeeRepositoryMock.Verify(x => x.AddAsync(It.IsAny<Employee>(), It.IsAny<CancellationToken>()), Times.Once);
        _unitOfWorkMock.Verify(x => x.SaveChangesAsync(It.IsAny<CancellationToken>()), Times.Once);
    }

    [Fact]
    public async Task GetAll_Should_Return_List()
    {
        // Arrange
        var employees = new List<Employee>
        {
            Employee.Create(_userId, "Emp 1", "emp1@test.com", 50),
            Employee.Create(_userId, "Emp 2", "emp2@test.com", 60)
        };
        _employeeRepositoryMock.Setup(x => x.GetAllAsync(_userId, It.IsAny<CancellationToken>()))
            .ReturnsAsync(employees);

        // Act
        var result = await _service.GetAllAsync();

        // Assert
        result.Should().HaveCount(2);
        result[0].Name.Should().Be("Emp 1");
        result[1].Name.Should().Be("Emp 2");
    }

    [Fact]
    public async Task GetById_Should_Return_Employee_When_Exists()
    {
        // Arrange
        var employee = Employee.Create(_userId, "Emp 1", "emp1@test.com", 50);
        _employeeRepositoryMock.Setup(x => x.GetByIdAsync(employee.Id, _userId, It.IsAny<CancellationToken>()))
            .ReturnsAsync(employee);

        // Act
        var result = await _service.GetByIdAsync(employee.Id);

        // Assert
        result.Should().NotBeNull();
        result!.Name.Should().Be("Emp 1");
    }

    [Fact]
    public async Task Update_Should_Succeed_When_Exists()
    {
        // Arrange
        var employee = Employee.Create(_userId, "Old Name", "old@test.com", 50);
        var request = RequestUpdateEmployeeBuilder.Build();
        _employeeRepositoryMock.Setup(x => x.GetByIdAsync(employee.Id, _userId, It.IsAny<CancellationToken>()))
            .ReturnsAsync(employee);

        // Act
        var result = await _service.UpdateAsync(employee.Id, request);

        // Assert
        result.Should().NotBeNull();
        result!.Name.Should().Be(request.Name);
        result.Email.Should().Be(request.Email.ToLowerInvariant());
        _unitOfWorkMock.Verify(x => x.SaveChangesAsync(It.IsAny<CancellationToken>()), Times.Once);
    }

    [Fact]
    public async Task Delete_Should_Succeed_When_Exists()
    {
        // Arrange
        var employee = Employee.Create(_userId, "Emp 1", "emp1@test.com", 50);
        _employeeRepositoryMock.Setup(x => x.GetByIdAsync(employee.Id, _userId, It.IsAny<CancellationToken>()))
            .ReturnsAsync(employee);

        // Act
        var result = await _service.DeleteAsync(employee.Id);

        // Assert
        result.Should().BeTrue();
        _employeeRepositoryMock.Verify(x => x.Remove(employee), Times.Once);
        _unitOfWorkMock.Verify(x => x.SaveChangesAsync(It.IsAny<CancellationToken>()), Times.Once);
    }
}
