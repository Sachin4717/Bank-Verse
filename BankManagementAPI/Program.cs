using BankManagementAPI.Models;
using BankManagementAPI.Services;

var builder = WebApplication.CreateBuilder(args);

// Configure MongoDB settings
builder.Services.Configure<BankDatabaseSettings>(
    builder.Configuration.GetSection("BankDatabaseSettings"));

// Register services
builder.Services.AddSingleton<CustomerService>();
builder.Services.AddSingleton<AccountService>();
builder.Services.AddSingleton<TransactionService>();

builder.Services.AddControllers();
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

// Allow the static HTML/CSS/JS frontend (served separately) to call the API
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowFrontend", policy =>
    {
        policy.AllowAnyOrigin()
              .AllowAnyMethod()
              .AllowAnyHeader();
    });
});

var app = builder.Build();

if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.UseCors("AllowFrontend");
app.UseAuthorization();
app.MapControllers();

app.Run();
