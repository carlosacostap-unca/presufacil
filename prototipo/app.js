const storageKey = "presufacil_prototype_budgets";

const state = {
  budgets: [],
  currentId: null,
  items: []
};

const views = document.querySelectorAll(".view");
const navButtons = document.querySelectorAll("[data-view-target]");
const itemsTable = document.getElementById("itemsTable");
const budgetForm = document.getElementById("budgetForm");
const toast = document.getElementById("toast");

const fields = {
  clientName: document.getElementById("clientName"),
  clientContact: document.getElementById("clientContact"),
  businessName: document.getElementById("businessName"),
  budgetStatus: document.getElementById("budgetStatus"),
  issueDate: document.getElementById("issueDate"),
  validDays: document.getElementById("validDays"),
  discountPercent: document.getElementById("discountPercent"),
  taxPercent: document.getElementById("taxPercent"),
  notes: document.getElementById("notes")
};

const currencyFormatter = new Intl.NumberFormat("es-AR", {
  style: "currency",
  currency: "ARS",
  maximumFractionDigits: 0
});

function todayISO() {
  return new Date().toISOString().slice(0, 10);
}

function formatDate(dateString) {
  if (!dateString) return "-";
  const date = new Date(`${dateString}T00:00:00`);
  return date.toLocaleDateString("es-AR");
}

function addDays(dateString, days) {
  const date = new Date(`${dateString}T00:00:00`);
  date.setDate(date.getDate() + Number(days || 0));
  return date.toISOString().slice(0, 10);
}

function money(value) {
  return currencyFormatter.format(Number(value || 0));
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("is-visible");
  window.clearTimeout(showToast.timeout);
  showToast.timeout = window.setTimeout(() => {
    toast.classList.remove("is-visible");
  }, 2400);
}

function loadBudgets() {
  try {
    state.budgets = JSON.parse(localStorage.getItem(storageKey)) || [];
  } catch {
    state.budgets = [];
  }
}

function persistBudgets() {
  localStorage.setItem(storageKey, JSON.stringify(state.budgets));
}

function nextBudgetNumber() {
  const maxNumber = state.budgets.reduce((max, budget) => {
    return Math.max(max, Number(budget.number || 0));
  }, 0);
  return maxNumber + 1;
}

function createItem(description = "", quantity = 1, price = 0) {
  return {
    id: makeId(),
    description,
    quantity: Number(quantity),
    price: Number(price)
  };
}

function makeId() {
  if (window.crypto?.randomUUID) {
    return window.crypto.randomUUID();
  }
  return `id-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function getFormData() {
  return {
    clientName: fields.clientName.value.trim(),
    clientContact: fields.clientContact.value.trim(),
    businessName: fields.businessName.value.trim() || "Mi Emprendimiento",
    status: fields.budgetStatus.value,
    issueDate: fields.issueDate.value || todayISO(),
    validDays: Number(fields.validDays.value || 7),
    discountPercent: Number(fields.discountPercent.value || 0),
    taxPercent: Number(fields.taxPercent.value || 0),
    notes: fields.notes.value.trim()
  };
}

function calculateTotals(items = state.items, data = getFormData()) {
  const subtotal = items.reduce((sum, item) => {
    return sum + Number(item.quantity || 0) * Number(item.price || 0);
  }, 0);
  const discount = subtotal * (Number(data.discountPercent || 0) / 100);
  const baseAfterDiscount = subtotal - discount;
  const tax = baseAfterDiscount * (Number(data.taxPercent || 0) / 100);
  const total = baseAfterDiscount + tax;

  return {
    subtotal,
    discount,
    tax,
    total
  };
}

function renderItems() {
  itemsTable.innerHTML = "";

  state.items.forEach((item, index) => {
    const row = document.createElement("div");
    row.className = "item-row";
    row.innerHTML = `
      <label>
        Descripcion
        <input type="text" data-item-field="description" data-item-id="${item.id}" value="${escapeHtml(item.description)}" placeholder="Ej: Diseno de flyer">
      </label>
      <label>
        Cantidad
        <input type="number" min="0" step="1" data-item-field="quantity" data-item-id="${item.id}" value="${item.quantity}">
      </label>
      <label>
        Precio unitario
        <input type="number" min="0" step="100" data-item-field="price" data-item-id="${item.id}" value="${item.price}">
      </label>
      <label>
        Subtotal
        <span class="line-total">${money(Number(item.quantity || 0) * Number(item.price || 0))}</span>
      </label>
      <button class="icon-button" type="button" data-remove-item="${item.id}" aria-label="Eliminar item ${index + 1}">x</button>
    `;
    itemsTable.appendChild(row);
  });

  updateCalculations();
}

function escapeHtml(value) {
  return String(value || "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function updateCalculations() {
  const totals = calculateTotals();
  document.getElementById("subtotalValue").textContent = money(totals.subtotal);
  document.getElementById("discountValue").textContent = money(totals.discount);
  document.getElementById("taxValue").textContent = money(totals.tax);
  document.getElementById("totalValue").textContent = money(totals.total);
  renderPreview();
  renderDashboard();
}

function currentBudgetDraft() {
  const data = getFormData();
  const totals = calculateTotals(state.items, data);
  return {
    id: state.currentId || makeId(),
    number: state.currentId ? findBudget(state.currentId)?.number : nextBudgetNumber(),
    createdAt: state.currentId ? findBudget(state.currentId)?.createdAt : new Date().toISOString(),
    ...data,
    dueDate: addDays(data.issueDate, data.validDays),
    items: structuredClone(state.items),
    totals
  };
}

function findBudget(id) {
  return state.budgets.find((budget) => budget.id === id);
}

function saveBudget() {
  const budget = currentBudgetDraft();

  if (!budget.clientName) {
    showToast("Cargue el nombre del cliente antes de guardar.");
    showView("editor");
    fields.clientName.focus();
    return;
  }

  const validItems = budget.items.filter((item) => item.description.trim() && Number(item.quantity) > 0);
  if (!validItems.length) {
    showToast("Agregue al menos un item con descripcion y cantidad.");
    return;
  }

  budget.items = validItems;
  budget.totals = calculateTotals(validItems, budget);

  const existingIndex = state.budgets.findIndex((item) => item.id === budget.id);
  if (existingIndex >= 0) {
    state.budgets[existingIndex] = budget;
  } else {
    state.budgets.unshift(budget);
  }

  state.currentId = budget.id;
  state.items = structuredClone(budget.items);
  persistBudgets();
  renderAll();
  showToast(`Presupuesto ${formatBudgetNumber(budget.number)} guardado.`);
  showView("preview");
}

function formatBudgetNumber(number) {
  return `#${String(number || 1).padStart(4, "0")}`;
}

function renderPreview() {
  const budget = currentBudgetDraft();
  const preview = document.getElementById("quotePreview");

  const rows = budget.items.length
    ? budget.items.map((item) => `
      <tr>
        <td>${escapeHtml(item.description || "Item sin descripcion")}</td>
        <td class="number-cell">${Number(item.quantity || 0)}</td>
        <td class="number-cell">${money(item.price)}</td>
        <td class="number-cell">${money(Number(item.quantity || 0) * Number(item.price || 0))}</td>
      </tr>
    `).join("")
    : `<tr><td colspan="4">Agregue items para completar el presupuesto.</td></tr>`;

  preview.innerHTML = `
    <div class="quote-header">
      <div>
        <h3>${escapeHtml(budget.businessName)}</h3>
        <span>Presupuesto para ${escapeHtml(budget.clientName || "cliente sin cargar")}</span>
      </div>
      <div class="quote-number">
        <div>${formatBudgetNumber(budget.number)}</div>
        <span class="status-pill">${escapeHtml(budget.status)}</span>
      </div>
    </div>

    <div class="quote-info">
      <div class="info-box">
        <span>Contacto</span>
        <strong>${escapeHtml(budget.clientContact || "-")}</strong>
      </div>
      <div class="info-box">
        <span>Fecha de emision</span>
        <strong>${formatDate(budget.issueDate)}</strong>
      </div>
      <div class="info-box">
        <span>Valido hasta</span>
        <strong>${formatDate(budget.dueDate)}</strong>
      </div>
    </div>

    <table class="quote-table">
      <thead>
        <tr>
          <th>Detalle</th>
          <th class="number-cell">Cant.</th>
          <th class="number-cell">Unitario</th>
          <th class="number-cell">Subtotal</th>
        </tr>
      </thead>
      <tbody>${rows}</tbody>
    </table>

    <div class="quote-totals">
      <div><span>Subtotal</span><strong>${money(budget.totals.subtotal)}</strong></div>
      <div><span>Descuento (${budget.discountPercent}%)</span><strong>${money(budget.totals.discount)}</strong></div>
      <div><span>Recargo (${budget.taxPercent}%)</span><strong>${money(budget.totals.tax)}</strong></div>
      <div class="final"><span>Total</span><strong>${money(budget.totals.total)}</strong></div>
    </div>

    <p><strong>Observaciones:</strong> ${escapeHtml(budget.notes || "Sin observaciones.")}</p>
  `;
}

function renderDashboard() {
  const total = state.budgets.reduce((sum, budget) => sum + Number(budget.totals?.total || 0), 0);
  const latest = state.budgets[0];

  document.getElementById("metricCount").textContent = state.budgets.length;
  document.getElementById("metricTotal").textContent = money(total);
  document.getElementById("metricLast").textContent = latest ? formatBudgetNumber(latest.number) : "-";

  const latestCard = document.getElementById("latestBudgetCard");
  if (!latest) {
    latestCard.className = "empty-state";
    latestCard.textContent = "Todavia no hay presupuestos guardados.";
    return;
  }

  latestCard.className = "";
  latestCard.innerHTML = `
    <h3>${formatBudgetNumber(latest.number)} - ${escapeHtml(latest.clientName)}</h3>
    <p class="saved-meta">
      <span>${escapeHtml(latest.status)}</span>
      <span>${formatDate(latest.issueDate)}</span>
      <strong>${money(latest.totals.total)}</strong>
    </p>
  `;
}

function renderSavedList() {
  const list = document.getElementById("savedList");
  list.innerHTML = "";

  if (!state.budgets.length) {
    list.innerHTML = `<div class="empty-state">Todavia no hay presupuestos guardados.</div>`;
    return;
  }

  state.budgets.forEach((budget) => {
    const card = document.createElement("article");
    card.className = "saved-card";
    card.innerHTML = `
      <div>
        <h3>${formatBudgetNumber(budget.number)} - ${escapeHtml(budget.clientName)}</h3>
        <div class="saved-meta">
          <span class="status-pill">${escapeHtml(budget.status)}</span>
          <span>Emision: ${formatDate(budget.issueDate)}</span>
          <span>Vence: ${formatDate(budget.dueDate)}</span>
          <strong>${money(budget.totals.total)}</strong>
        </div>
      </div>
      <div class="button-group">
        <button class="secondary-button" type="button" data-edit-budget="${budget.id}">Editar</button>
        <button class="primary-button" type="button" data-view-budget="${budget.id}">Ver</button>
      </div>
    `;
    list.appendChild(card);
  });
}

function renderAll() {
  renderItems();
  renderPreview();
  renderDashboard();
  renderSavedList();
}

function showView(viewId) {
  views.forEach((view) => view.classList.toggle("is-visible", view.id === viewId));
  navButtons.forEach((button) => {
    button.classList.toggle("is-active", button.dataset.viewTarget === viewId);
  });
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function resetForm() {
  state.currentId = null;
  fields.clientName.value = "";
  fields.clientContact.value = "";
  fields.businessName.value = "Mi Emprendimiento";
  fields.budgetStatus.value = "Borrador";
  fields.issueDate.value = todayISO();
  fields.validDays.value = 7;
  fields.discountPercent.value = 0;
  fields.taxPercent.value = 0;
  fields.notes.value = "";
  state.items = [createItem()];
  renderAll();
  showView("editor");
}

function loadBudgetIntoForm(budget) {
  state.currentId = budget.id;
  fields.clientName.value = budget.clientName;
  fields.clientContact.value = budget.clientContact;
  fields.businessName.value = budget.businessName;
  fields.budgetStatus.value = budget.status;
  fields.issueDate.value = budget.issueDate;
  fields.validDays.value = budget.validDays;
  fields.discountPercent.value = budget.discountPercent;
  fields.taxPercent.value = budget.taxPercent;
  fields.notes.value = budget.notes;
  state.items = structuredClone(budget.items);
  renderAll();
}

function loadDemo() {
  fields.clientName.value = "Valeria Ruiz";
  fields.clientContact.value = "valeria@marcaejemplo.com";
  fields.businessName.value = "Estudio Creativo Norte";
  fields.budgetStatus.value = "Borrador";
  fields.issueDate.value = todayISO();
  fields.validDays.value = 10;
  fields.discountPercent.value = 5;
  fields.taxPercent.value = 0;
  fields.notes.value = "El presupuesto incluye una ronda de ajustes.";
  state.items = [
    createItem("Diseno de identidad visual basica", 1, 85000),
    createItem("Piezas para redes sociales", 6, 9500),
    createItem("Adaptacion para impresion", 2, 12000)
  ];
  renderAll();
  showToast("Ejemplo cargado.");
}

function summaryText() {
  const budget = currentBudgetDraft();
  const itemLines = budget.items
    .filter((item) => item.description.trim())
    .map((item) => `- ${item.description}: ${item.quantity} x ${money(item.price)} = ${money(item.quantity * item.price)}`)
    .join("\n");

  return [
    `${budget.businessName} - Presupuesto ${formatBudgetNumber(budget.number)}`,
    `Cliente: ${budget.clientName || "Sin cargar"}`,
    `Valido hasta: ${formatDate(budget.dueDate)}`,
    "",
    itemLines || "Sin items cargados.",
    "",
    `Total: ${money(budget.totals.total)}`,
    budget.notes ? `Observaciones: ${budget.notes}` : ""
  ].filter(Boolean).join("\n");
}

navButtons.forEach((button) => {
  button.addEventListener("click", () => showView(button.dataset.viewTarget));
});

document.getElementById("newBudgetButton").addEventListener("click", resetForm);
document.getElementById("addItemButton").addEventListener("click", () => {
  state.items.push(createItem());
  renderItems();
});
document.getElementById("loadDemoButton").addEventListener("click", loadDemo);
document.getElementById("saveBudgetButton").addEventListener("click", saveBudget);
document.getElementById("printButton").addEventListener("click", () => window.print());
document.getElementById("copySummaryButton").addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(summaryText());
    showToast("Texto del presupuesto copiado.");
  } catch {
    showToast("No se pudo copiar automaticamente.");
  }
});

document.getElementById("clearSavedButton").addEventListener("click", () => {
  if (!state.budgets.length) return;
  if (!window.confirm("Desea eliminar los presupuestos guardados del prototipo?")) return;
  state.budgets = [];
  state.currentId = null;
  persistBudgets();
  renderAll();
  showToast("Presupuestos guardados eliminados.");
});

itemsTable.addEventListener("input", (event) => {
  const input = event.target;
  const itemId = input.dataset.itemId;
  const field = input.dataset.itemField;
  if (!itemId || !field) return;

  const item = state.items.find((entry) => entry.id === itemId);
  if (!item) return;

  item[field] = field === "description" ? input.value : Number(input.value || 0);
  const row = input.closest(".item-row");
  const lineTotal = row?.querySelector(".line-total");
  if (lineTotal) {
    lineTotal.textContent = money(Number(item.quantity || 0) * Number(item.price || 0));
  }
  updateCalculations();
});

itemsTable.addEventListener("click", (event) => {
  const itemId = event.target.dataset.removeItem;
  if (!itemId) return;
  state.items = state.items.filter((item) => item.id !== itemId);
  if (!state.items.length) state.items.push(createItem());
  renderItems();
});

budgetForm.addEventListener("input", updateCalculations);
budgetForm.addEventListener("change", updateCalculations);

document.getElementById("savedList").addEventListener("click", (event) => {
  const editId = event.target.dataset.editBudget;
  const viewId = event.target.dataset.viewBudget;
  const budget = findBudget(editId || viewId);
  if (!budget) return;
  loadBudgetIntoForm(budget);
  showView(editId ? "editor" : "preview");
});

function init() {
  loadBudgets();
  fields.issueDate.value = todayISO();
  state.items = [createItem("Consultoria inicial", 1, 25000)];
  renderAll();
}

init();
