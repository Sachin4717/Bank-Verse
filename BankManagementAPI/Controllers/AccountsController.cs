using BankManagementAPI.Models;
using BankManagementAPI.Services;
using Microsoft.AspNetCore.Mvc;

namespace BankManagementAPI.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class AccountsController : ControllerBase
    {
        private readonly AccountService _accountService;
        private readonly CustomerService _customerService;
        private readonly TransactionService _transactionService;

        public AccountsController(AccountService accountService, CustomerService customerService, TransactionService transactionService)
        {
            _accountService = accountService;
            _customerService = customerService;
            _transactionService = transactionService;
        }

        [HttpGet]
        public async Task<ActionResult<List<Account>>> Get() => await _accountService.GetAsync();

        [HttpGet("{id:length(24)}")]
        public async Task<ActionResult<Account>> Get(string id)
        {
            var account = await _accountService.GetAsync(id);
            if (account is null) return NotFound(new { message = "Account not found." });
            return account;
        }

        [HttpGet("{id:length(24)}/transactions")]
        public async Task<ActionResult<List<Transaction>>> GetAccountTransactions(string id)
        {
            var account = await _accountService.GetAsync(id);
            if (account is null) return NotFound(new { message = "Account not found." });
            return await _transactionService.GetByAccountIdAsync(id);
        }

        [HttpPost]
public async Task<IActionResult> Post([FromBody] Account newAccount)
{
    if (newAccount == null)
        return BadRequest("Account data is null.");

    if (string.IsNullOrWhiteSpace(newAccount.CustomerId))
        return BadRequest("CustomerId is required.");

    var customer = await _customerService.GetAsync(newAccount.CustomerId);

    if (customer == null)
        return BadRequest($"Customer '{newAccount.CustomerId}' not found.");

    var created = await _accountService.CreateAsync(newAccount);

    return CreatedAtAction(nameof(Get), new { id = created.Id }, created);
}

        [HttpPut("{id:length(24)}")]
        public async Task<IActionResult> Update(string id, Account updatedAccount)
        {
            var existing = await _accountService.GetAsync(id);
            if (existing is null) return NotFound(new { message = "Account not found." });

            updatedAccount.Balance = existing.Balance; // balance only changes via transactions
            updatedAccount.AccountNumber = existing.AccountNumber;
            await _accountService.UpdateAsync(id, updatedAccount);
            return NoContent();
        }

        [HttpDelete("{id:length(24)}")]
        public async Task<IActionResult> Delete(string id)
        {
            var existing = await _accountService.GetAsync(id);
            if (existing is null) return NotFound(new { message = "Account not found." });
            if (existing.Balance != 0)
                return BadRequest(new { message = "Cannot delete an account with a non-zero balance." });

            await _accountService.RemoveAsync(id);
            return NoContent();
        }

        public class AmountRequest
        {
            public decimal Amount { get; set; }
            public string? Description { get; set; }
        }

        [HttpPost("{id:length(24)}/deposit")]
        public async Task<IActionResult> Deposit(string id, AmountRequest request)
        {
            var (success, message, transaction) = await _transactionService.DepositAsync(id, request.Amount, request.Description);
            if (!success) return BadRequest(new { message });
            return Ok(new { message, transaction });
        }

        [HttpPost("{id:length(24)}/withdraw")]
        public async Task<IActionResult> Withdraw(string id, AmountRequest request)
        {
            var (success, message, transaction) = await _transactionService.WithdrawAsync(id, request.Amount, request.Description);
            if (!success) return BadRequest(new { message });
            return Ok(new { message, transaction });
        }

        public class TransferRequest
        {
            public string ToAccountId { get; set; } = null!;
            public decimal Amount { get; set; }
            public string? Description { get; set; }
        }

        [HttpPost("{id:length(24)}/transfer")]
        public async Task<IActionResult> Transfer(string id, TransferRequest request)
        {
            var (success, message) = await _transactionService.TransferAsync(id, request.ToAccountId, request.Amount, request.Description);
            if (!success) return BadRequest(new { message });
            return Ok(new { message });
        }
    }
}
