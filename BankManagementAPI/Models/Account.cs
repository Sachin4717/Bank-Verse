using MongoDB.Bson;
using MongoDB.Bson.Serialization.Attributes;

namespace BankManagementAPI.Models
{
    public class Account
    {
        [BsonId]
        [BsonRepresentation(BsonType.ObjectId)]
        public string? Id { get; set; }

        [BsonElement("customerId")]
        public string CustomerId { get; set; } = null!;

        [BsonElement("accountNumber")]
        public string? AccountNumber { get; set; }

        [BsonElement("accountType")]
        public string AccountType { get; set; } = "Savings";

        [BsonElement("balance")]
        public decimal Balance { get; set; } = 0;

        [BsonElement("status")]
        public string Status { get; set; } = "Active";

        [BsonElement("createdAt")]
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    }
}
