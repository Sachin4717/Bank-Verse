using BankManagementAPI.Models;
using Microsoft.Extensions.Options;
using MongoDB.Driver;

namespace BankManagementAPI.Services
{
    public class TransactionService
    {
        private readonly IMongoCollection<Transaction> _transactions;
        private readonly AccountService _accountService;

        public TransactionService(IOptions<BankDatabaseSettings> bankDatabaseSettings, AccountService accountService)
        {
            var client = new MongoClient(bankDatabaseSettings.Value.ConnectionString);
            var database = client.GetDatabase(bankDatabaseSettings.Value.DatabaseName);
            _transactions = database.GetCollection<Transaction>(bankDatabaseSettings.Value.TransactionsCollectionName);
            _accountService = accountService;
        }

        public async Task<List<Transaction>> GetAsync() =>
            await _transactions.Find(_ => true).SortByDescending(t => t.Date).ToListAsync();

        public async Task<Transaction?> GetAsync(string id) =>
            await _transactions.Find(t => t.Id == id).FirstOrDefaultAsync();

        public async Task<List<Transaction>> GetByAccountIdAsync(string accountId) =>
            await _transactions.Find(t => t.AccountId == accountId).SortByDescending(t => t.Date).ToListAsync();

        public async Task<(bool Success, string Message, Transaction? Transaction)> DepositAsync(string accountId, decimal amount, string? description)
        {
            if (amount <= 0) return (false, "Amount must be greater than zero.", null);

            var account = await _accountService.GetAsync(accountId);
            if (account == null) return (false, "Account not found.", null);

            var newBalance = account.Balance + amount;
            await _accountService.UpdateBalanceAsync(accountId, newBalance);

            var transaction = new Transaction
            {
                AccountId = accountId,
                Type = "Deposit",
                Amount = amount,
                BalanceAfter = newBalance,
                Description = description ?? "Cash deposit",
                Date = DateTime.UtcNow
            };
            await _transactions.InsertOneAsync(transaction);
            return (true, "Deposit successful.", transaction);
        }

        public async Task<(bool Success, string Message, Transaction? Transaction)> WithdrawAsync(string accountId, decimal amount, string? description)
        {
            if (amount <= 0) return (false, "Amount must be greater than zero.", null);

            var account = await _accountService.GetAsync(accountId);
            if (account == null) return (false, "Account not found.", null);
            if (account.Balance < amount) return (false, "Insufficient balance.", null);

            var newBalance = account.Balance - amount;
            await _accountService.UpdateBalanceAsync(accountId, newBalance);

            var transaction = new Transaction
            {
                AccountId = accountId,
                Type = "Withdraw",
                Amount = amount,
                BalanceAfter = newBalance,
                Description = description ?? "Cash withdrawal",
                Date = DateTime.UtcNow
            };
            await _transactions.InsertOneAsync(transaction);
            return (true, "Withdrawal successful.", transaction);
        }

        public async Task<(bool Success, string Message)> TransferAsync(string fromAccountId, string toAccountId, decimal amount, string? description)
        {
            if (amount <= 0) return (false, "Amount must be greater than zero.");
            if (fromAccountId == toAccountId) return (false, "Cannot transfer to the same account.");

            var fromAccount = await _accountService.GetAsync(fromAccountId);
            var toAccount = await _accountService.GetAsync(toAccountId);
            if (fromAccount == null || toAccount == null) return (false, "One or both accounts not found.");
            if (fromAccount.Balance < amount) return (false, "Insufficient balance.");

            var fromNewBalance = fromAccount.Balance - amount;
            var toNewBalance = toAccount.Balance + amount;

            await _accountService.UpdateBalanceAsync(fromAccountId, fromNewBalance);
            await _accountService.UpdateBalanceAsync(toAccountId, toNewBalance);

            await _transactions.InsertOneAsync(new Transaction
            {
                AccountId = fromAccountId,
                Type = "TransferOut",
                Amount = amount,
                BalanceAfter = fromNewBalance,
                Description = description ?? $"Transfer to {toAccount.AccountNumber}",
                RelatedAccountId = toAccountId,
                Date = DateTime.UtcNow
            });

            await _transactions.InsertOneAsync(new Transaction
            {
                AccountId = toAccountId,
                Type = "TransferIn",
                Amount = amount,
                BalanceAfter = toNewBalance,
                Description = description ?? $"Transfer from {fromAccount.AccountNumber}",
                RelatedAccountId = fromAccountId,
                Date = DateTime.UtcNow
            });

            return (true, "Transfer successful.");
        }
    }
}
