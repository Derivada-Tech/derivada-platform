using DerivadaTech.Application.DTOs;
using DerivadaTech.Application.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace DerivadaTech.API.Controllers;

[ApiController]
[Authorize]
[Route("api/customers")]
public class CustomersController(CustomerAppService customerAppService) : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> GetAll(CancellationToken ct)
    {
        var customers = await customerAppService.GetAllAsync(ct);
        return Ok(customers);
    }

    [HttpGet("{id:guid}", Name = "GetCustomerById")]
    public async Task<IActionResult> GetById(Guid id, CancellationToken ct)
    {
        var customer = await customerAppService.GetByIdAsync(id, ct);
        return customer is null ? NotFound() : Ok(customer);
    }

    [HttpPost]
    [Authorize(Policy = "CanWrite")]
    public async Task<IActionResult> Create([FromBody] CreateCustomerRequest request, CancellationToken ct)
    {
        if (string.IsNullOrWhiteSpace(request.Name))
        {
            return ValidationProblem(new ValidationProblemDetails(new Dictionary<string, string[]>
            {
                ["name"] = ["Nome é obrigatório."]
            }));
        }

        var customer = await customerAppService.CreateAsync(request, ct);
        return CreatedAtRoute("GetCustomerById", new { id = customer.Id }, customer);
    }

    [HttpPut("{id:guid}")]
    [Authorize(Policy = "CanWrite")]
    public async Task<IActionResult> Update(Guid id, [FromBody] UpdateCustomerRequest request, CancellationToken ct)
    {
        if (string.IsNullOrWhiteSpace(request.Name))
        {
            return ValidationProblem(new ValidationProblemDetails(new Dictionary<string, string[]>
            {
                ["name"] = ["Nome é obrigatório."]
            }));
        }

        var customer = await customerAppService.UpdateAsync(id, request, ct);
        return customer is null ? NotFound() : Ok(customer);
    }

    [HttpDelete("{id:guid}")]
    [Authorize(Policy = "CanWrite")]
    public async Task<IActionResult> Delete(Guid id, CancellationToken ct)
    {
        var deleted = await customerAppService.DeleteAsync(id, ct);
        return deleted ? NoContent() : NotFound();
    }
}
