# Ledger & Vault --- Bank Management System

```{=html}
<p align="center">
```
`<b>`{=html}A modern Bank Management System built with ASP.NET Core 8,
MongoDB and Vanilla JavaScript.`</b>`{=html}`<br>`{=html} Manage
customers, accounts and transactions with a secure, ledger-based
workflow.
```{=html}
</p>
```

------------------------------------------------------------------------

## Overview

Ledger & Vault is a full-stack CRUD banking application demonstrating
real-world banking operations.

### Tech Stack

  Layer         Technology
  ------------- -------------------------
  Backend       ASP.NET Core 8 Web API
  Database      MongoDB / MongoDB Atlas
  Frontend      HTML, CSS, JavaScript
  API Testing   Swagger UI

------------------------------------------------------------------------

# Features

## Customer Management

-   Create, Read, Update and Delete customers
-   Search by name, email or phone
-   Prevent deletion while accounts exist

## Account Management

-   Savings & Current Accounts
-   Auto-generated account numbers
-   Active/Frozen/Closed status
-   Delete only when balance is zero

## Transactions

-   Deposit
-   Withdraw
-   Transfer
-   Immutable ledger
-   Automatic balance updates

## Dashboard

-   Total customers
-   Total accounts
-   Total holdings
-   Total transactions
-   Recent activity

------------------------------------------------------------------------

# Prerequisites

-   .NET 8 SDK
-   MongoDB Local or MongoDB Atlas
-   Git
-   Modern Browser

------------------------------------------------------------------------

# Database Configuration

Edit `BankManagementAPI/appsettings.json`

``` json
"BankDatabaseSettings": {
  "ConnectionString": "mongodb://localhost:27017",
  "DatabaseName": "BankManagementDB",
  "CustomersCollectionName": "Customers",
  "AccountsCollectionName": "Accounts",
  "TransactionsCollectionName": "Transactions"
}
```

Replace the connection string with your MongoDB Atlas URI if deploying
online.

------------------------------------------------------------------------

# Run Backend

``` bash
cd BankManagementAPI
dotnet restore
dotnet run
```

Swagger:

``` text
http://localhost:5000/swagger
```

------------------------------------------------------------------------

# Run Frontend

Open `Frontend/index.html`

or

``` bash
cd Frontend
python3 -m http.server 5500
```

------------------------------------------------------------------------

# API Endpoints

  Method   Endpoint
  -------- -----------------------------
  GET      /api/customers
  POST     /api/customers
  PUT      /api/customers/{id}
  DELETE   /api/customers/{id}
  GET      /api/accounts
  POST     /api/accounts
  PUT      /api/accounts/{id}
  DELETE   /api/accounts/{id}
  POST     /api/accounts/{id}/deposit
  POST     /api/accounts/{id}/withdraw
  POST     /api/accounts/{id}/transfer
  GET      /api/transactions

------------------------------------------------------------------------

# Project Structure

``` text
BankManagementSystem/
├── BankManagementAPI/
│   ├── Controllers/
│   ├── Models/
│   ├── Services/
│   ├── Program.cs
│   └── appsettings.json
└── Frontend/
    ├── css/
    ├── js/
    ├── index.html
    ├── customers.html
    ├── accounts.html
    └── transactions.html
```

------------------------------------------------------------------------

# Banking Rules

-   Balances change only via Deposit, Withdraw and Transfer.
-   Transactions are immutable.
-   Customers with active accounts cannot be deleted.
-   Accounts with non-zero balance cannot be deleted.

------------------------------------------------------------------------

# Future Improvements

-   JWT Authentication
-   Role-Based Access
-   Email Notifications
-   PDF Statements
-   Loan Management
-   Analytics Dashboard

------------------------------------------------------------------------

# License

Educational and portfolio project.
