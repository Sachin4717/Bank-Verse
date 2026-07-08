// Change this if your API runs on a different host/port.
// Default ASP.NET Core dev port for this project: https://localhost:7000 or http://localhost:5000
const API_BASE = "http://localhost:5000/api";

async function apiRequest(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });

  if (res.status === 204) return null;

  let data = null;
  try { data = await res.json(); } catch (e) { /* no body */ }

  if (!res.ok) {
    const message = (data && data.message) || `Request failed (${res.status})`;
    throw new Error(message);
  }
  return data;
}

const Api = {
  // Customers
  getCustomers: (search = "") => apiRequest(`/customers${search ? `?search=${encodeURIComponent(search)}` : ""}`),
  getCustomer: (id) => apiRequest(`/customers/${id}`),
  getCustomerAccounts: (id) => apiRequest(`/customers/${id}/accounts`),
  createCustomer: (payload) => apiRequest(`/customers`, { method: "POST", body: JSON.stringify(payload) }),
  updateCustomer: (id, payload) => apiRequest(`/customers/${id}`, { method: "PUT", body: JSON.stringify(payload) }),
  deleteCustomer: (id) => apiRequest(`/customers/${id}`, { method: "DELETE" }),

  // Accounts
  getAccounts: () => apiRequest(`/accounts`),
  getAccount: (id) => apiRequest(`/accounts/${id}`),
  getAccountTransactions: (id) => apiRequest(`/accounts/${id}/transactions`),
  createAccount: (payload) => apiRequest(`/accounts`, { method: "POST", body: JSON.stringify(payload) }),
  updateAccount: (id, payload) => apiRequest(`/accounts/${id}`, { method: "PUT", body: JSON.stringify(payload) }),
  deleteAccount: (id) => apiRequest(`/accounts/${id}`, { method: "DELETE" }),
  deposit: (id, payload) => apiRequest(`/accounts/${id}/deposit`, { method: "POST", body: JSON.stringify(payload) }),
  withdraw: (id, payload) => apiRequest(`/accounts/${id}/withdraw`, { method: "POST", body: JSON.stringify(payload) }),
  transfer: (id, payload) => apiRequest(`/accounts/${id}/transfer`, { method: "POST", body: JSON.stringify(payload) }),

  // Transactions
  getTransactions: () => apiRequest(`/transactions`),
};

function formatCurrency(amount) {
  return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 2 }).format(amount || 0);
}

function formatDate(dateStr) {
  if (!dateStr) return "—";
  const d = new Date(dateStr);
  return d.toLocaleString("en-IN", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });
}

function showToast(message, type = "success") {
  let container = document.getElementById("toast-container");
  if (!container) {
    container = document.createElement("div");
    container.id = "toast-container";
    document.body.appendChild(container);
  }
  const toast = document.createElement("div");
  toast.className = `toast toast--${type}`;
  toast.textContent = message;
  container.appendChild(toast);
  setTimeout(() => toast.classList.add("toast--visible"), 10);
  setTimeout(() => {
    toast.classList.remove("toast--visible");
    setTimeout(() => toast.remove(), 300);
  }, 3500);
}
