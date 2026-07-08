document.getElementById("api-base-label").textContent = API_BASE.replace("/api", "");

let allCustomers = [];
let deleteTargetId = null;

const customerModal = document.getElementById("customer-modal");
const deleteModal = document.getElementById("delete-modal");
const form = document.getElementById("customer-form");

function openCustomerModal(customer = null) {
  document.getElementById("customer-form").reset();
  document.getElementById("customer-id").value = "";
  document.getElementById("customer-modal-title").textContent = customer ? "Edit Customer" : "New Customer";

  if (customer) {
    document.getElementById("customer-id").value = customer.id;
    document.getElementById("cust-fullname").value = customer.fullName || "";
    document.getElementById("cust-email").value = customer.email || "";
    document.getElementById("cust-phone").value = customer.phone || "";
    document.getElementById("cust-address").value = customer.address || "";
    document.getElementById("cust-dob").value = customer.dateOfBirth ? customer.dateOfBirth.substring(0, 10) : "";
    document.getElementById("cust-nid").value = customer.nationalId || "";
  }
  customerModal.classList.add("open");
}

function closeCustomerModal() { customerModal.classList.remove("open"); }

document.getElementById("btn-new-customer").addEventListener("click", () => openCustomerModal());
document.getElementById("customer-modal-close").addEventListener("click", closeCustomerModal);
document.getElementById("customer-cancel").addEventListener("click", closeCustomerModal);
customerModal.addEventListener("click", (e) => { if (e.target === customerModal) closeCustomerModal(); });

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  const id = document.getElementById("customer-id").value;
  const payload = {
    fullName: document.getElementById("cust-fullname").value.trim(),
    email: document.getElementById("cust-email").value.trim(),
    phone: document.getElementById("cust-phone").value.trim(),
    address: document.getElementById("cust-address").value.trim(),
    dateOfBirth: document.getElementById("cust-dob").value || null,
    nationalId: document.getElementById("cust-nid").value.trim(),
  };

  const saveBtn = document.getElementById("customer-save");
  saveBtn.disabled = true;
  saveBtn.textContent = "Saving…";

  try {
    if (id) {
      await Api.updateCustomer(id, payload);
      showToast("Customer updated.");
    } else {
      await Api.createCustomer(payload);
      showToast("Customer created.");
    }
    closeCustomerModal();
    loadCustomers();
  } catch (err) {
    showToast(err.message, "error");
  } finally {
    saveBtn.disabled = false;
    saveBtn.textContent = "Save Customer";
  }
});

function openDeleteModal(id, name) {
  deleteTargetId = id;
  document.getElementById("delete-modal-text").textContent =
    `Are you sure you want to remove "${name}"? This cannot be undone.`;
  deleteModal.classList.add("open");
}
function closeDeleteModal() { deleteModal.classList.remove("open"); deleteTargetId = null; }

document.getElementById("delete-modal-close").addEventListener("click", closeDeleteModal);
document.getElementById("delete-cancel").addEventListener("click", closeDeleteModal);
deleteModal.addEventListener("click", (e) => { if (e.target === deleteModal) closeDeleteModal(); });

document.getElementById("delete-confirm").addEventListener("click", async () => {
  if (!deleteTargetId) return;
  try {
    await Api.deleteCustomer(deleteTargetId);
    showToast("Customer removed.");
    closeDeleteModal();
    loadCustomers();
  } catch (err) {
    showToast(err.message, "error");
  }
});

function renderCustomers(customers) {
  const body = document.getElementById("customers-body");
  document.getElementById("result-count").textContent = `${customers.length} record${customers.length === 1 ? "" : "s"}`;

  if (customers.length === 0) {
    body.innerHTML = `<tr><td colspan="6"><div class="empty-state"><div class="empty-state__title">No customers found</div>Add a new customer to get started.</div></td></tr>`;
    return;
  }

  body.innerHTML = customers.map(c => `
    <tr>
      <td><strong>${escapeHtml(c.fullName)}</strong></td>
      <td class="text-muted">${escapeHtml(c.email)}</td>
      <td class="mono">${escapeHtml(c.phone)}</td>
      <td class="mono text-muted">${c.id}</td>
      <td class="text-muted">${formatDate(c.createdAt)}</td>
      <td>
        <div class="row-actions">
          <button class="btn btn--ghost btn--sm" data-edit="${c.id}">Edit</button>
          <button class="btn btn--danger btn--sm" data-delete="${c.id}" data-name="${escapeHtml(c.fullName)}">Remove</button>
        </div>
      </td>
    </tr>
  `).join("");

  body.querySelectorAll("[data-edit]").forEach(btn => {
    btn.addEventListener("click", () => {
      const customer = allCustomers.find(c => c.id === btn.dataset.edit);
      openCustomerModal(customer);
    });
  });
  body.querySelectorAll("[data-delete]").forEach(btn => {
    btn.addEventListener("click", () => openDeleteModal(btn.dataset.delete, btn.dataset.name));
  });
}

function escapeHtml(str) {
  const div = document.createElement("div");
  div.textContent = str ?? "";
  return div.innerHTML;
}

async function loadCustomers() {
  try {
    allCustomers = await Api.getCustomers();
    renderCustomers(allCustomers);
  } catch (err) {
    showToast(`Could not load customers: ${err.message}`, "error");
  }
}

let searchTimeout;
document.getElementById("search-input").addEventListener("input", (e) => {
  clearTimeout(searchTimeout);
  const term = e.target.value.trim();
  searchTimeout = setTimeout(async () => {
    try {
      const results = term ? await Api.getCustomers(term) : await Api.getCustomers();
      renderCustomers(results);
    } catch (err) {
      showToast(err.message, "error");
    }
  }, 300);
});

loadCustomers();
