using BankManagementAPI.Models;
using BankManagementAPI.Services;
using Microsoft.AspNetCore.Mvc;

namespace BankManagementAPI.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class TransactionsController : ControllerBase
    {
        private readonly TransactionService _transactionService;

        public TransactionsController(TransactionService transactionService)
        {
            _transactionService = transactionService;
        }

        [HttpGet]
        public async Task<ActionResult<List<Transaction>>> Get() => await _transactionService.GetAsync();

        [HttpGet("{id:length(24)}")]
        public async Task<ActionResult<Transaction>> Get(string id)
        {
            var transaction = await _transactionService.GetAsync(id);
            if (transaction is null) return NotFound(new { message = "Transaction not found." });
            return transaction;
        }
    }
}
