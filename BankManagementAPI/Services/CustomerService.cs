using BankManagementAPI.Models;
using Microsoft.Extensions.Options;
using MongoDB.Driver;

namespace BankManagementAPI.Services
{
    public class CustomerService
    {
        private readonly IMongoCollection<Customer> _customers;

        public CustomerService(IOptions<BankDatabaseSettings> bankDatabaseSettings)
        {
            var client = new MongoClient(bankDatabaseSettings.Value.ConnectionString);
            var database = client.GetDatabase(bankDatabaseSettings.Value.DatabaseName);
            _customers = database.GetCollection<Customer>(bankDatabaseSettings.Value.CustomersCollectionName);
        }

        public async Task<List<Customer>> GetAsync() =>
            await _customers.Find(_ => true).SortByDescending(c => c.CreatedAt).ToListAsync();

        public async Task<Customer?> GetAsync(string id) =>
            await _customers.Find(c => c.Id == id).FirstOrDefaultAsync();

        public async Task<List<Customer>> SearchAsync(string term)
        {
            var filter = Builders<Customer>.Filter.Or(
                Builders<Customer>.Filter.Regex(c => c.FullName, new MongoDB.Bson.BsonRegularExpression(term, "i")),
                Builders<Customer>.Filter.Regex(c => c.Email, new MongoDB.Bson.BsonRegularExpression(term, "i")),
                Builders<Customer>.Filter.Regex(c => c.Phone, new MongoDB.Bson.BsonRegularExpression(term, "i"))
            );
            return await _customers.Find(filter).ToListAsync();
        }

        public async Task<Customer> CreateAsync(Customer newCustomer)
        {
            newCustomer.CreatedAt = DateTime.UtcNow;
            await _customers.InsertOneAsync(newCustomer);
            return newCustomer;
        }

        public async Task<bool> UpdateAsync(string id, Customer updatedCustomer)
        {
            updatedCustomer.Id = id;
            var result = await _customers.ReplaceOneAsync(c => c.Id == id, updatedCustomer);
            return result.ModifiedCount > 0;
        }

        public async Task<bool> RemoveAsync(string id)
        {
            var result = await _customers.DeleteOneAsync(c => c.Id == id);
            return result.DeletedCount > 0;
        }
    }
}
