using BankManagementAPI.Models;
using Microsoft.Extensions.Options;
using MongoDB.Driver;

namespace BankManagementAPI.Services
{
    public class AccountService
    {
        private readonly IMongoCollection<Account> _accounts;

        public AccountService(IOptions<BankDatabaseSettings> bankDatabaseSettings)
        {
            var client = new MongoClient(bankDatabaseSettings.Value.ConnectionString);
            var database = client.GetDatabase(bankDatabaseSettings.Value.DatabaseName);
            _accounts = database.GetCollection<Account>(bankDatabaseSettings.Value.AccountsCollectionName);
        }

        public async Task<List<Account>> GetAsync() =>
            await _accounts.Find(_ => true).SortByDescending(a => a.CreatedAt).ToListAsync();

        public async Task<Account?> GetAsync(string id) =>
            await _accounts.Find(a => a.Id == id).FirstOrDefaultAsync();

        public async Task<Account?> GetByAccountNumberAsync(string accountNumber) =>
            await _accounts.Find(a => a.AccountNumber == accountNumber).FirstOrDefaultAsync();

        public async Task<List<Account>> GetByCustomerIdAsync(string customerId) =>
            await _accounts.Find(a => a.CustomerId == customerId).ToListAsync();

        public async Task<Account> CreateAsync(Account newAccount)
        {
            newAccount.CreatedAt = DateTime.UtcNow;
            if (string.IsNullOrWhiteSpace(newAccount.AccountNumber))
            {
                newAccount.AccountNumber = GenerateAccountNumber();
            }
            await _accounts.InsertOneAsync(newAccount);
            return newAccount;
        }

        public async Task<bool> UpdateAsync(string id, Account updatedAccount)
        {
            updatedAccount.Id = id;
            var result = await _accounts.ReplaceOneAsync(a => a.Id == id, updatedAccount);
            return result.ModifiedCount > 0;
        }

        public async Task<bool> UpdateBalanceAsync(string id, decimal newBalance)
        {
            var update = Builders<Account>.Update.Set(a => a.Balance, newBalance);
            var result = await _accounts.UpdateOneAsync(a => a.Id == id, update);
            return result.ModifiedCount > 0;
        }

        public async Task<bool> RemoveAsync(string id)
        {
            var result = await _accounts.DeleteOneAsync(a => a.Id == id);
            return result.DeletedCount > 0;
        }

        private static string GenerateAccountNumber()
        {
            var rnd = new Random();
            return "BNK" + DateTime.UtcNow.Ticks.ToString().Substring(10) + rnd.Next(100, 999);
        }
    }
}
