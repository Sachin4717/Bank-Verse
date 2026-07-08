using BankManagementAPI.Models;
using BankManagementAPI.Services;
using Microsoft.AspNetCore.Mvc;

namespace BankManagementAPI.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class CustomersController : ControllerBase
    {
        private readonly CustomerService _customerService;
        private readonly AccountService _accountService;

        public CustomersController(CustomerService customerService, AccountService accountService)
        {
            _customerService = customerService;
            _accountService = accountService;
        }

        [HttpGet]
        public async Task<ActionResult<List<Customer>>> GetAll([FromQuery] string? search)
        {
            if (!string.IsNullOrWhiteSpace(search))
                return await _customerService.SearchAsync(search);
            return await _customerService.GetAsync();
        }

        [HttpGet("{id:length(24)}")]
        public async Task<ActionResult<Customer>> GetById(string id)
        {
            var customer = await _customerService.GetAsync(id);
            if (customer is null) return NotFound(new { message = "Customer not found." });
            return customer;
        }

        [HttpGet("{id:length(24)}/accounts")]
        public async Task<ActionResult<List<Account>>> GetCustomerAccounts(string id)
        {
            var customer = await _customerService.GetAsync(id);
            if (customer is null) return NotFound(new { message = "Customer not found." });
            return await _accountService.GetByCustomerIdAsync(id);
        }

        [HttpPost]
        public async Task<ActionResult<Customer>> Post(Customer newCustomer)
        {
            if (string.IsNullOrWhiteSpace(newCustomer.FullName) || string.IsNullOrWhiteSpace(newCustomer.Email))
                return BadRequest(new { message = "Full name and email are required." });

            var created = await _customerService.CreateAsync(newCustomer);
            return CreatedAtAction(nameof(GetById), new { id = created.Id }, created);
        }

        [HttpPut("{id:length(24)}")]
        public async Task<IActionResult> Update(string id, Customer updatedCustomer)
        {
            var existing = await _customerService.GetAsync(id);
            if (existing is null) return NotFound(new { message = "Customer not found." });

            await _customerService.UpdateAsync(id, updatedCustomer);
            return NoContent();
        }

        [HttpDelete("{id:length(24)}")]
        public async Task<IActionResult> Delete(string id)
        {
            var existing = await _customerService.GetAsync(id);
            if (existing is null) return NotFound(new { message = "Customer not found." });

            var accounts = await _accountService.GetByCustomerIdAsync(id);
            if (accounts.Count > 0)
                return BadRequest(new { message = "Cannot delete customer with existing accounts. Delete accounts first." });

            await _customerService.RemoveAsync(id);
            return NoContent();
        }
    }
}
