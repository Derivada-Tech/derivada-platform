using DerivadaTech.Domain.Aggregates.Customers;
using DerivadaTech.Domain.Aggregates.Employee;
using DerivadaTech.Domain.Aggregates.Services;
using DerivadaTech.Domain.Aggregates.Users;
using DerivadaTech.Domain.Aggregates.Work;
using DerivadaTech.Domain.Interfaces;
using DerivadaTech.Infrastructure.Persistence.Contexts;
using DerivadaTech.Infrastructure.Persistence.Repositories;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Diagnostics;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;

namespace DerivadaTech.Infrastructure;

public static class DependencyInjection
{
    public static IServiceCollection AddInfrastructure(
        this IServiceCollection services,
        IConfiguration configuration)
    {
        var connectionString = configuration.GetConnectionString("DefaultConnection")
            ?? throw new InvalidOperationException(
                "ConnectionStrings:DefaultConnection is not configured. Set the POSTGRES_* environment variables.");

        services.AddDbContext<AppDbContext>(options =>
            options
                .UseNpgsql(connectionString)
                .ConfigureWarnings(warnings =>
                    warnings.Ignore(RelationalEventId.OptionalDependentWithoutIdentifyingPropertyWarning)));

        services.AddScoped<IUserRepository, UserRepository>();
        services.AddScoped<IWorkRepository, WorkRepository>();
        services.AddScoped<IServiceRepository, ServiceRepository>();
        services.AddScoped<ICustomerRepository, CustomerRepository>();
        services.AddScoped<IEmployeeRepository, EmployeeRepository>();
        services.AddScoped<IUnitOfWork>(sp => sp.GetRequiredService<AppDbContext>());

        services.AddScoped<DerivadaTech.Application.Abstractions.ICadFileReaderService, DerivadaTech.Infrastructure.Services.CadFileReaderService>();

        return services;
    }
}
