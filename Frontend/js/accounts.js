document.getElementById("api-base-label").textContent = API_BASE.replace("/api", "");

let allAccounts = [];
let allCustomers = [];
let deleteTargetId = null;
let txnMode = "deposit"; // 'deposit' | 'withdraw'
let txnAccountId = null;
let transferFromId = null;

const accountModal = document.getElementById("account-modal");
const txnModal = document.getElementById("txn-modal");
const transferModal = document.getElementById("transfer-modal");
const deleteModal = document.getElementById("delete-modal");

function customerName(customerId) {
  const c = allCustomers.find(c => c.id === customerId);
  return c ? c.fullName : "Unknown customer";
}

function escapeHtml(str) {
  const div = document.createElement("div");
  div.textContent = str ?? "";
  return div.innerHTML;
}

/* ---------------- Open / Edit Account ---------------- */
function populateCustomerSelect(selectEl, selectedId = "") {
  selectEl.innerHTML = allCustomers.map(c =>
    `<option value="${c.id}" ${c.id === selectedId ? "selected" : ""}>${escapeHtml(c.fullName)} — ${escapeHtml(c.email)}</option>`
  ).join("");
}

function openAccountModal(account = null) {
  document.getElementById("account-form").reset();
  document.getElementById("account-id").value = "";
  document.getElementById("account-modal-title").textContent = account ? "Edit Account" : "Open Account";
  populateCustomerSelect(document.getElementById("acc-customer"));

  const balanceField = document.getElementById("opening-balance-field");
  if (account) {
    document.getElementById("account-id").value = account.id;
    document.getElementById("acc-customer").value = account.customerId;
    document.getElementById("acc-type").value = account.accountType;
    document.getElementById("acc-status").value = account.status;
    balanceField.style.display = "none"; // balance only editable via transactions
  } else {
    balanceField.style.display = "block";
    document.getElementById("acc-balance").value = 0;
  }
  accountModal.classList.add("open");
}
function closeAccountModal() { accountModal.classList.remove("open"); }

document.getElementById("btn-new-account").addEventListener("click", () => openAccountModal());
document.getElementById("account-modal-close").addEventListener("click", closeAccountModal);
document.getElementById("account-cancel").addEventListener("click", closeAccountModal);
accountModal.addEventListener("click", (e) => { if (e.target === accountModal) closeAccountModal(); });

document.getElementById("account-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  const id = document.getElementById("account-id").value;
  const saveBtn = document.getElementById("account-save");
  saveBtn.disabled = true;
  saveBtn.textContent = "Saving…";

  try {
    if (id) {
      await Api.updateAccount(id, {
        customerId: document.getElementById("acc-customer").value,
        accountType: document.getElementById("acc-type").value,
        status: document.getElementById("acc-status").value,
      });
      showToast("Account updated.");
    } else {
      await Api.createAccount({
        customerId: document.getElementById("acc-customer").value,
        accountType: document.getElementById("acc-type").value,
        status: document.getElementById("acc-status").value,
        balance: parseFloat(document.getElementById("acc-balance").value) || 0,
      });
      showToast("Account opened.");
    }
    closeAccountModal();
    loadAccounts();
  } catch (err) {
    showToast(err.message, "error");
  } finally {
    saveBtn.disabled = false;
    saveBtn.textContent = "Save Account";
  }
});

/* ---------------- Deposit / Withdraw ---------------- */
function openTxnModal(mode, account) {
  txnMode = mode;
  txnAccountId = account.id;
  document.getElementById("txn-form").reset();
  document.getElementById("txn-modal-title").textContent = mode === "deposit" ? "Deposit Funds" : "Withdraw Funds";
  document.getElementById("txn-save").textContent = mode === "deposit" ? "Confirm Deposit" : "Confirm Withdrawal";
  document.getElementById("txn-account-label").textContent =
    `${account.accountNumber} · Current balance: ${formatCurrency(account.balance)}`;
  txnModal.classList.add("open");
}
function closeTxnModal() { txnModal.classList.remove("open"); }

document.getElementById("txn-modal-close").addEventListener("click", closeTxnModal);
document.getElementById("txn-cancel").addEventListener("click", closeTxnModal);
txnModal.addEventListener("click", (e) => { if (e.target === txnModal) closeTxnModal(); });

document.getElementById("txn-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  const amount = parseFloat(document.getElementById("txn-amount").value);
  const description = document.getElementById("txn-description").value.trim();
  const saveBtn = document.getElementById("txn-save");
  saveBtn.disabled = true;

  try {
    if (txnMode === "deposit") {
      await Api.deposit(txnAccountId, { amount, description });
      showToast("Deposit successful.");
    } else {
      await Api.withdraw(txnAccountId, { amount, description });
      showToast("Withdrawal successful.");
    }
    closeTxnModal();
    loadAccounts();
  } catch (err) {
    showToast(err.message, "error");
  } finally {
    saveBtn.disabled = false;
  }
});

/* ---------------- Transfer ---------------- */
function openTransferModal(account) {
  transferFromId = account.id;
  document.getElementById("transfer-form").reset();
  document.getElementById("transfer-from-label").textContent =
    `From ${account.accountNumber} · Current balance: ${formatCurrency(account.balance)}`;
  const toSelect = document.getElementById("transfer-to");
  toSelect.innerHTML = allAccounts
    .filter(a => a.id !== account.id)
    .map(a => `<option value="${a.id}">${a.accountNumber} — ${escapeHtml(customerName(a.customerId))}</option>`)
    .join("");
  transferModal.classList.add("open");
}
function closeTransferModal() { transferModal.classList.remove("open"); }

document.getElementById("transfer-modal-close").addEventListener("click", closeTransferModal);
document.getElementById("transfer-cancel").addEventListener("click", closeTransferModal);
transferModal.addEventListener("click", (e) => { if (e.target === transferModal) closeTransferModal(); });

document.getElementById("transfer-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  const saveBtn = document.getElementById("transfer-save");
  saveBtn.disabled = true;
  try {
    await Api.transfer(transferFromId, {
      toAccountId: document.getElementById("transfer-to").value,
      amount: parseFloat(document.getElementById("transfer-amount").value),
      description: document.getElementById("transfer-description").value.trim(),
    });
    showToast("Transfer successful.");
    closeTransferModal();
    loadAccounts();
  } catch (err) {
    showToast(err.message, "error");
  } finally {
    saveBtn.disabled = false;
  }
});

/* ---------------- Delete ---------------- */
function openDeleteModal(id, label) {
  deleteTargetId = id;
  document.getElementById("delete-modal-text").textContent =
    `Are you sure you want to delete account "${label}"? Balance must be zero.`;
  deleteModal.classList.add("open");
}
function closeDeleteModal() { deleteModal.classList.remove("open"); deleteTargetId = null; }

document.getElementById("delete-modal-close").addEventListener("click", closeDeleteModal);
document.getElementById("delete-cancel").addEventListener("click", closeDeleteModal);
deleteModal.addEventListener("click", (e) => { if (e.target === deleteModal) closeDeleteModal(); });

document.getElementById("delete-confirm").addEventListener("click", async () => {
  if (!deleteTargetId) return;
  try {
    await Api.deleteAccount(deleteTargetId);
    showToast("Account deleted.");
    closeDeleteModal();
    loadAccounts();
  } catch (err) {
    showToast(err.message, "error");
  }
});

/* ---------------- Render ---------------- */
function renderAccounts() {
  const body = document.getElementById("accounts-body");
  document.getElementById("result-count").textContent = `${allAccounts.length} account${allAccounts.length === 1 ? "" : "s"}`;

  if (allAccounts.length === 0) {
    body.innerHTML = `<tr><td colspan="6"><div class="empty-state"><div class="empty-state__title">No accounts yet</div>Open an account to get started.</div></td></tr>`;
    return;
  }

  body.innerHTML = allAccounts.map(a => `
    <tr>
      <td class="mono"><strong>${a.accountNumber}</strong></td>
      <td>${escapeHtml(customerName(a.customerId))}</td>
      <td><span class="badge badge--${a.accountType.toLowerCase()}">${a.accountType}</span></td>
      <td><span class="badge badge--${a.status.toLowerCase()}">${a.status}</span></td>
      <td class="text-right mono">${formatCurrency(a.balance)}</td>
      <td>
        <div class="row-actions">
          <button class="btn btn--ghost btn--sm" data-deposit="${a.id}">Deposit</button>
          <button class="btn btn--ghost btn--sm" data-withdraw="${a.id}">Withdraw</button>
          <button class="btn btn--ghost btn--sm" data-transfer="${a.id}">Transfer</button>
          <button class="btn btn--ghost btn--sm" data-edit="${a.id}">Edit</button>
          <button class="btn btn--danger btn--sm" data-delete="${a.id}">Delete</button>
        </div>
      </td>
    </tr>
  `).join("");

  body.querySelectorAll("[data-deposit]").forEach(btn =>
    btn.addEventListener("click", () => openTxnModal("deposit", allAccounts.find(a => a.id === btn.dataset.deposit))));
  body.querySelectorAll("[data-withdraw]").forEach(btn =>
    btn.addEventListener("click", () => openTxnModal("withdraw", allAccounts.find(a => a.id === btn.dataset.withdraw))));
  body.querySelectorAll("[data-transfer]").forEach(btn =>
    btn.addEventListener("click", () => openTransferModal(allAccounts.find(a => a.id === btn.dataset.transfer))));
  body.querySelectorAll("[data-edit]").forEach(btn =>
    btn.addEventListener("click", () => openAccountModal(allAccounts.find(a => a.id === btn.dataset.edit))));
  body.querySelectorAll("[data-delete]").forEach(btn => {
    const acc = allAccounts.find(a => a.id === btn.dataset.delete);
    btn.addEventListener("click", () => openDeleteModal(acc.id, acc.accountNumber));
  });
}

async function loadAccounts() {
  try {
    [allAccounts, allCustomers] = await Promise.all([Api.getAccounts(), Api.getCustomers()]);
    renderAccounts();
  } catch (err) {
    showToast(`Could not load accounts: ${err.message}`, "error");
  }
}

loadAccounts();
