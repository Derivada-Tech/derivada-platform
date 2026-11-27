using CommonTestUtillities.Requests;
using DerivadaTech.Application.Abstractions;
using DerivadaTech.Application.Services;
using DerivadaTech.Domain.Aggregates.Customers;
using DerivadaTech.Domain.Interfaces;
using FluentAssertions;
using Moq;

namespace DerivadaTech.Application.Tests;

public class CustomerAppServiceTests
{
    [Fact]
    public async Task Create_Should_Succeed()
    {
        // Arrange
        var request = RequestCreateCustomerBuilder.Build();
        var customerRepositoryMock = new Mock<ICustomerRepository>();
        var unitOfWorkMock = new Mock<IUnitOfWork>();
        var currentUserMock = new Mock<ICurrentUserService>();
        
        currentUserMock.Setup(x => x.UserId).Returns(Guid.NewGuid());

        var service = new CustomerAppService(
            customerRepositoryMock.Object,
            unitOfWorkMock.Object,
            currentUserMock.Object);

        // Act
        var result = await service.CreateAsync(request);

        // Assert
        result.Should().NotBeNull();
        result.Name.Should().Be(request.Name);
        customerRepositoryMock.Verify(x => x.AddAsync(It.IsAny<Customer>(), It.IsAny<CancellationToken>()), Times.Once);
        unitOfWorkMock.Verify(x => x.SaveChangesAsync(It.IsAny<CancellationToken>()), Times.Once);
    }
}
