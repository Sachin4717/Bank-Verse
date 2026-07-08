# Ledger & Vault — Bank Management System

A complete CRUD bank management system:
- **Backend:** ASP.NET Core 8 Web API + MongoDB.Driver
- **Database:** MongoDB (Customers, Accounts, Transactions collections)
- **Frontend:** Plain HTML/CSS/JavaScript (no build step) calling the API with `fetch`

## Features

- **Customers** — full CRUD, search by name/email/phone, blocked from deletion while they hold open accounts.
- **Accounts** — full CRUD, auto-generated account numbers, account type (Savings/Current), status (Active/Frozen/Closed), blocked from deletion unless balance is zero.
- **Transactions** — Deposit, Withdraw, and Transfer between accounts. Every transaction is written to an append-only `Transactions` collection and atomically updates account balances. The ledger page is read-only (transactions are never edited or deleted, like a real bank statement).
- **Dashboard** — live totals (customers, accounts, holdings, transaction count) plus recent activity.

## 1. Prerequisites

- [.NET 8 SDK](https://dotnet.microsoft.com/download)
- MongoDB running locally (`mongodb://localhost:27017`) or a connection string to MongoDB Atlas
- Any static file server for the frontend (or just open the HTML files directly in a browser)

## 2. Configure the database connection

Edit `BankManagementAPI/appsettings.json`:

```json
"BankDatabaseSettings": {
  "ConnectionString": "mongodb://localhost:27017",
  "DatabaseName": "BankManagementDB",
  "CustomersCollectionName": "Customers",
  "AccountsCollectionName": "Accounts",
  "TransactionsCollectionName": "Transactions"
}
```

For MongoDB Atlas, replace `ConnectionString` with your Atlas URI, e.g.
`mongodb+srv://<user>:<password>@cluster0.mongodb.net/`.

No manual schema setup is required — MongoDB creates the database and collections automatically the first time you insert a document.

## 3. Run the backend API

```bash
cd BankManagementAPI
dotnet restore
dotnet run
```

By default Kestrel will print the URLs it's listening on, typically:
- `http://localhost:5000`
- `https://localhost:7000` (or similar, varies by machine)

Open `http://localhost:5000/swagger` to explore and test every endpoint interactively.

> If your API starts on a different port, update `API_BASE` at the top of
> `Frontend/js/api.js` to match (e.g. `http://localhost:5000/api`).

## 4. Run the frontend

The frontend is plain static HTML/CSS/JS — no npm/build step needed. Two options:

**Option A — open directly:**
Just double-click `Frontend/index.html` (or open it in your browser).

**Option B — serve it (recommended, avoids any browser file:// quirks):**
```bash
cd Frontend
python3 -m http.server 5500
```
Then visit `http://localhost:5500`.

Because the API has CORS enabled for all origins, the frontend can be hosted from any port/host.

## 5. API Reference

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/customers?search=` | List/search customers |
| GET | `/api/customers/{id}` | Get one customer |
| GET | `/api/customers/{id}/accounts` | Accounts belonging to a customer |
| POST | `/api/customers` | Create customer |
| PUT | `/api/customers/{id}` | Update customer |
| DELETE | `/api/customers/{id}` | Delete customer (blocked if accounts exist) |
| GET | `/api/accounts` | List all accounts |
| GET | `/api/accounts/{id}` | Get one account |
| GET | `/api/accounts/{id}/transactions` | Transactions for an account |
| POST | `/api/accounts` | Open a new account |
| PUT | `/api/accounts/{id}` | Update account (type/status/owner) |
| DELETE | `/api/accounts/{id}` | Delete account (blocked unless balance = 0) |
| POST | `/api/accounts/{id}/deposit` | `{ amount, description }` |
| POST | `/api/accounts/{id}/withdraw` | `{ amount, description }` |
| POST | `/api/accounts/{id}/transfer` | `{ toAccountId, amount, description }` |
| GET | `/api/transactions` | Full transaction ledger |
| GET | `/api/transactions/{id}` | Get one transaction |

## 6. Project structure

```
BankManagementSystem/
├── BankManagementAPI/          # ASP.NET Core Web API
│   ├── Controllers/
│   ├── Models/
│   ├── Services/
│   ├── Program.cs
│   └── appsettings.json
└── Frontend/                   # Static HTML/CSS/JS
    ├── css/style.css
    ├── js/{api,customers,accounts}.js
    ├── index.html
    ├── customers.html
    ├── accounts.html
    └── transactions.html
```

## Notes

- Account balances are never edited directly through the Update Account form — they only change via Deposit/Withdraw/Transfer, mirroring how a real bank enforces an auditable ledger.
- This was built in an offline sandbox without internet access, so `dotnet restore` has not been run here — run it yourself on first setup to download `MongoDB.Driver` and `Swashbuckle.AspNetCore` from NuGet.
