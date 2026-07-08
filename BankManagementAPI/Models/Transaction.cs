using MongoDB.Bson;
using MongoDB.Bson.Serialization.Attributes;

namespace BankManagementAPI.Models
{
    public class Transaction
    {
        [BsonId]
        [BsonRepresentation(BsonType.ObjectId)]
        public string? Id { get; set; }

        [BsonElement("accountId")]
        public string AccountId { get; set; } = null!;

        [BsonElement("type")]
        public string Type { get; set; } = null!;

        [BsonElement("amount")]
        public decimal Amount { get; set; }

        [BsonElement("balanceAfter")]
        public decimal BalanceAfter { get; set; }

        [BsonElement("description")]
        public string? Description { get; set; }

        [BsonElement("relatedAccountId")]
        public string? RelatedAccountId { get; set; }

        [BsonElement("date")]
        public DateTime Date { get; set; } = DateTime.UtcNow;
    }
}
