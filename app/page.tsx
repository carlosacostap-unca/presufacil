"use client";

import { useEffect, useMemo, useState } from "react";
import { addDays, calculateTotals, makeId, todayISO } from "@/lib/budget-math";
import { deleteAllBudgets, listBudgets, saveBudget } from "@/lib/budget-store";
import { hasSupabaseConfig } from "@/lib/supabase";
import type { Budget, BudgetItem, BudgetStatus } from "@/lib/types";

type View = "dashboard" | "editor" | "preview" | "saved";

type FormState = {
  clientName: string;
  clientContact: string;
  businessName: string;
  status: BudgetStatus;
  issueDate: string;
  validDays: number;
  discountPercent: number;
  taxPercent: number;
  notes: string;
};

const initialForm: FormState = {
  clientName: "",
  clientContact: "",
  businessName: "Mi Emprendimiento",
  status: "Borrador",
  issueDate: todayISO(),
  validDays: 7,
  discountPercent: 0,
  taxPercent: 0,
  notes: ""
};

const moneyFormatter = new Intl.NumberFormat("es-AR", {
  style: "currency",
  currency: "ARS",
  maximumFractionDigits: 0
});

function money(value: number) {
  return moneyFormatter.format(Number(value || 0));
}

function formatDate(dateString: string) {
  if (!dateString) return "-";
  return new Date(`${dateString}T00:00:00`).toLocaleDateString("es-AR");
}

function formatBudgetNumber(number: number) {
  return `#${String(number || 1).padStart(4, "0")}`;
}

function createItem(description = "", quantity = 1, price = 0): BudgetItem {
  return {
    id: makeId(),
    description,
    quantity,
    price
  };
}

export default function Home() {
  const [view, setView] = useState<View>("dashboard");
  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [currentId, setCurrentId] = useState<string | null>(null);
  const [form, setForm] = useState<FormState>(initialForm);
  const [items, setItems] = useState<BudgetItem[]>([createItem("Consultoria inicial", 1, 25000)]);
  const [toast, setToast] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function load() {
      try {
        setBudgets(await listBudgets());
      } catch (loadError) {
        setError("No se pudieron cargar los presupuestos. Revise la configuracion de Supabase.");
        console.error(loadError);
      } finally {
        setIsLoading(false);
      }
    }

    load();
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timeout = window.setTimeout(() => setToast(""), 2400);
    return () => window.clearTimeout(timeout);
  }, [toast]);

  const currentBudget = useMemo(() => {
    const existing = currentId ? budgets.find((budget) => budget.id === currentId) : null;
    const number = existing?.number ?? nextBudgetNumber(budgets);
    const totals = calculateTotals(items, form.discountPercent, form.taxPercent);
    const issueDate = form.issueDate || todayISO();

    return {
      id: currentId || makeId(),
      number,
      createdAt: existing?.createdAt || new Date().toISOString(),
      ...form,
      issueDate,
      dueDate: addDays(issueDate, form.validDays),
      items,
      totals
    } satisfies Budget;
  }, [budgets, currentId, form, items]);

  const totalQuoted = budgets.reduce((sum, budget) => sum + budget.totals.total, 0);
  const latestBudget = budgets[0];

  function showMessage(message: string) {
    setToast(message);
  }

  function nextView(next: View) {
    setView(next);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function updateForm<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  function updateItem(id: string, field: keyof BudgetItem, value: string | number) {
    setItems((current) =>
      current.map((item) => {
        if (item.id !== id) return item;
        return {
          ...item,
          [field]: field === "description" ? String(value) : Number(value || 0)
        };
      })
    );
  }

  function resetForm() {
    setCurrentId(null);
    setForm({ ...initialForm, issueDate: todayISO() });
    setItems([createItem()]);
    nextView("editor");
  }

  function loadDemo() {
    setCurrentId(null);
    setForm({
      clientName: "Valeria Ruiz",
      clientContact: "valeria@marcaejemplo.com",
      businessName: "Estudio Creativo Norte",
      status: "Borrador",
      issueDate: todayISO(),
      validDays: 10,
      discountPercent: 5,
      taxPercent: 0,
      notes: "El presupuesto incluye una ronda de ajustes."
    });
    setItems([
      createItem("Diseno de identidad visual basica", 1, 85000),
      createItem("Piezas para redes sociales", 6, 9500),
      createItem("Adaptacion para impresion", 2, 12000)
    ]);
    showMessage("Ejemplo cargado.");
  }

  async function handleSave() {
    setError("");

    if (!currentBudget.clientName.trim()) {
      showMessage("Cargue el nombre del cliente antes de guardar.");
      nextView("editor");
      return;
    }

    const validItems = currentBudget.items.filter((item) => {
      return item.description.trim() && Number(item.quantity) > 0;
    });

    if (!validItems.length) {
      showMessage("Agregue al menos un item con descripcion y cantidad.");
      return;
    }

    const budgetToSave = {
      ...currentBudget,
      items: validItems,
      totals: calculateTotals(validItems, currentBudget.discountPercent, currentBudget.taxPercent)
    };

    try {
      const saved = await saveBudget(budgetToSave);
      setBudgets((current) => {
        const existingIndex = current.findIndex((budget) => budget.id === saved.id);
        if (existingIndex >= 0) {
          const copy = [...current];
          copy[existingIndex] = saved;
          return copy;
        }
        return [saved, ...current];
      });
      setCurrentId(saved.id);
      setItems(saved.items);
      showMessage(`Presupuesto ${formatBudgetNumber(saved.number)} guardado.`);
      nextView("preview");
    } catch (saveError) {
      setError("No se pudo guardar el presupuesto. Revise Supabase o use la configuracion local.");
      console.error(saveError);
    }
  }

  function loadBudget(budget: Budget, targetView: View) {
    setCurrentId(budget.id);
    setForm({
      clientName: budget.clientName,
      clientContact: budget.clientContact,
      businessName: budget.businessName,
      status: budget.status,
      issueDate: budget.issueDate,
      validDays: budget.validDays,
      discountPercent: budget.discountPercent,
      taxPercent: budget.taxPercent,
      notes: budget.notes
    });
    setItems(budget.items);
    nextView(targetView);
  }

  async function clearBudgets() {
    if (!budgets.length) return;
    if (!window.confirm("Desea eliminar los presupuestos guardados?")) return;

    try {
      await deleteAllBudgets();
      setBudgets([]);
      setCurrentId(null);
      showMessage("Presupuestos eliminados.");
    } catch (deleteError) {
      setError("No se pudieron eliminar los presupuestos.");
      console.error(deleteError);
    }
  }

  async function copySummary() {
    const lines = [
      `${currentBudget.businessName} - Presupuesto ${formatBudgetNumber(currentBudget.number)}`,
      `Cliente: ${currentBudget.clientName || "Sin cargar"}`,
      `Valido hasta: ${formatDate(currentBudget.dueDate)}`,
      "",
      ...currentBudget.items
        .filter((item) => item.description.trim())
        .map((item) => {
          return `- ${item.description}: ${item.quantity} x ${money(item.price)} = ${money(item.quantity * item.price)}`;
        }),
      "",
      `Total: ${money(currentBudget.totals.total)}`,
      currentBudget.notes ? `Observaciones: ${currentBudget.notes}` : ""
    ].filter(Boolean);

    try {
      await navigator.clipboard.writeText(lines.join("\n"));
      showMessage("Texto del presupuesto copiado.");
    } catch {
      showMessage("No se pudo copiar automaticamente.");
    }
  }

  return (
    <div className="app-shell">
      <aside className="sidebar" aria-label="Navegacion principal">
        <div className="brand">
          <span className="brand-mark">PF</span>
          <div>
            <strong>PresuFacil</strong>
            <small>Next.js + Supabase</small>
          </div>
        </div>

        <nav className="nav-list">
          <NavButton current={view} target="dashboard" onClick={nextView}>
            Panel
          </NavButton>
          <NavButton current={view} target="editor" onClick={nextView}>
            Nuevo presupuesto
          </NavButton>
          <NavButton current={view} target="preview" onClick={nextView}>
            Vista final
          </NavButton>
          <NavButton current={view} target="saved" onClick={nextView}>
            Guardados
          </NavButton>
        </nav>
      </aside>

      <main className="main-content">
        <section className="topbar">
          <div>
            <p className="eyebrow">Generador de presupuestos</p>
            <h1>Presupuestos claros para enviar sin rehacer calculos.</h1>
          </div>
          <button className="primary-button" type="button" onClick={resetForm}>
            Nuevo presupuesto
          </button>
        </section>

        {!hasSupabaseConfig ? (
          <div className="notice">
            La app esta funcionando en modo local porque todavia no se configuraron las variables de Supabase.
          </div>
        ) : null}

        {error ? <div className="notice">{error}</div> : null}

        <section className={`view ${view === "dashboard" ? "is-visible" : ""}`} aria-labelledby="dashboardTitle">
          <div className="section-heading">
            <div>
              <p className="eyebrow">Panel principal</p>
              <h2 id="dashboardTitle">Resumen del trabajo</h2>
            </div>
          </div>

          <div className="metrics-grid">
            <Metric label="Presupuestos" value={isLoading ? "..." : String(budgets.length)} />
            <Metric label="Total cotizado" value={money(totalQuoted)} />
            <Metric label="Ultimo numero" value={latestBudget ? formatBudgetNumber(latestBudget.number) : "-"} />
          </div>

          <div className="content-grid">
            <article className="panel">
              <div className="panel-heading">
                <h3>Flujo principal</h3>
              </div>
              <ol className="flow-list">
                <li>Cargar cliente y datos del presupuesto.</li>
                <li>Agregar productos o servicios con cantidad y precio.</li>
                <li>Aplicar descuento, recargo y vencimiento.</li>
                <li>Revisar la vista final y guardar.</li>
              </ol>
            </article>

            <article className="panel">
              <div className="panel-heading">
                <h3>Ultimo presupuesto</h3>
              </div>
              {latestBudget ? (
                <LatestBudget budget={latestBudget} />
              ) : (
                <div className="empty-state">Todavia no hay presupuestos guardados.</div>
              )}
            </article>
          </div>
        </section>

        <section className={`view ${view === "editor" ? "is-visible" : ""}`} aria-labelledby="editorTitle">
          <div className="section-heading">
            <div>
              <p className="eyebrow">Creacion</p>
              <h2 id="editorTitle">Nuevo presupuesto</h2>
            </div>
            <div className="button-group">
              <button className="secondary-button" type="button" onClick={loadDemo}>
                Cargar ejemplo
              </button>
              <button className="primary-button" type="button" onClick={handleSave}>
                Guardar
              </button>
            </div>
          </div>

          <form className="budget-form">
            <div className="form-grid">
              <label>
                Cliente
                <input
                  value={form.clientName}
                  onChange={(event) => updateForm("clientName", event.target.value)}
                  placeholder="Ej: Ana Gomez"
                  required
                />
              </label>
              <label>
                Email o telefono
                <input
                  value={form.clientContact}
                  onChange={(event) => updateForm("clientContact", event.target.value)}
                  placeholder="Ej: ana@email.com"
                />
              </label>
              <label>
                Emprendimiento
                <input
                  value={form.businessName}
                  onChange={(event) => updateForm("businessName", event.target.value)}
                  placeholder="Ej: Taller Norte"
                />
              </label>
              <label>
                Estado
                <select
                  value={form.status}
                  onChange={(event) => updateForm("status", event.target.value as BudgetStatus)}
                >
                  <option value="Borrador">Borrador</option>
                  <option value="Enviado">Enviado</option>
                  <option value="Aceptado">Aceptado</option>
                  <option value="Rechazado">Rechazado</option>
                </select>
              </label>
              <label>
                Fecha de emision
                <input
                  type="date"
                  value={form.issueDate}
                  onChange={(event) => updateForm("issueDate", event.target.value)}
                />
              </label>
              <label>
                Validez en dias
                <input
                  type="number"
                  min="1"
                  step="1"
                  value={form.validDays}
                  onChange={(event) => updateForm("validDays", Number(event.target.value || 1))}
                />
              </label>
            </div>

            <div className="items-panel">
              <div className="panel-heading">
                <h3>Items del presupuesto</h3>
                <button
                  className="secondary-button"
                  type="button"
                  onClick={() => setItems((current) => [...current, createItem()])}
                >
                  Agregar item
                </button>
              </div>

              <div className="items-table" aria-label="Items del presupuesto">
                {items.map((item, index) => (
                  <div className="item-row" key={item.id}>
                    <label>
                      Descripcion
                      <input
                        value={item.description}
                        onChange={(event) => updateItem(item.id, "description", event.target.value)}
                        placeholder="Ej: Diseno de flyer"
                      />
                    </label>
                    <label>
                      Cantidad
                      <input
                        type="number"
                        min="0"
                        step="1"
                        value={item.quantity}
                        onChange={(event) => updateItem(item.id, "quantity", event.target.value)}
                      />
                    </label>
                    <label>
                      Precio unitario
                      <input
                        type="number"
                        min="0"
                        step="100"
                        value={item.price}
                        onChange={(event) => updateItem(item.id, "price", event.target.value)}
                      />
                    </label>
                    <label>
                      Subtotal
                      <span className="line-total">{money(item.quantity * item.price)}</span>
                    </label>
                    <button
                      className="icon-button"
                      type="button"
                      aria-label={`Eliminar item ${index + 1}`}
                      onClick={() =>
                        setItems((current) => {
                          const filtered = current.filter((entry) => entry.id !== item.id);
                          return filtered.length ? filtered : [createItem()];
                        })
                      }
                    >
                      x
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div className="form-grid compact-grid">
              <label>
                Descuento (%)
                <input
                  type="number"
                  min="0"
                  max="100"
                  step="0.01"
                  value={form.discountPercent}
                  onChange={(event) => updateForm("discountPercent", Number(event.target.value || 0))}
                />
              </label>
              <label>
                Recargo o impuesto (%)
                <input
                  type="number"
                  min="0"
                  max="100"
                  step="0.01"
                  value={form.taxPercent}
                  onChange={(event) => updateForm("taxPercent", Number(event.target.value || 0))}
                />
              </label>
              <label>
                Observaciones
                <input
                  value={form.notes}
                  onChange={(event) => updateForm("notes", event.target.value)}
                  placeholder="Ej: Incluye materiales y mano de obra"
                />
              </label>
            </div>
          </form>

          <TotalsPanel budget={currentBudget} />
        </section>

        <section className={`view ${view === "preview" ? "is-visible" : ""}`} aria-labelledby="previewTitle">
          <div className="section-heading">
            <div>
              <p className="eyebrow">Resultado</p>
              <h2 id="previewTitle">Vista final del presupuesto</h2>
            </div>
            <div className="button-group">
              <button className="secondary-button" type="button" onClick={copySummary}>
                Copiar texto
              </button>
              <button className="primary-button" type="button" onClick={() => window.print()}>
                Imprimir
              </button>
            </div>
          </div>

          <QuotePreview budget={currentBudget} />
        </section>

        <section className={`view ${view === "saved" ? "is-visible" : ""}`} aria-labelledby="savedTitle">
          <div className="section-heading">
            <div>
              <p className="eyebrow">Historial</p>
              <h2 id="savedTitle">Presupuestos guardados</h2>
            </div>
            <button className="secondary-button" type="button" onClick={clearBudgets}>
              Limpiar guardados
            </button>
          </div>

          <div className="saved-list">
            {budgets.length ? (
              budgets.map((budget) => (
                <article className="saved-card" key={budget.id}>
                  <div>
                    <h3>
                      {formatBudgetNumber(budget.number)} - {budget.clientName}
                    </h3>
                    <div className="saved-meta">
                      <span className="status-pill">{budget.status}</span>
                      <span>Emision: {formatDate(budget.issueDate)}</span>
                      <span>Vence: {formatDate(budget.dueDate)}</span>
                      <strong>{money(budget.totals.total)}</strong>
                    </div>
                  </div>
                  <div className="button-group">
                    <button className="secondary-button" type="button" onClick={() => loadBudget(budget, "editor")}>
                      Editar
                    </button>
                    <button className="primary-button" type="button" onClick={() => loadBudget(budget, "preview")}>
                      Ver
                    </button>
                  </div>
                </article>
              ))
            ) : (
              <div className="empty-state">Todavia no hay presupuestos guardados.</div>
            )}
          </div>
        </section>
      </main>

      <div className={`toast ${toast ? "is-visible" : ""}`} role="status" aria-live="polite">
        {toast}
      </div>
    </div>
  );
}

function NavButton({
  current,
  target,
  onClick,
  children
}: {
  current: View;
  target: View;
  onClick: (view: View) => void;
  children: React.ReactNode;
}) {
  return (
    <button
      className={`nav-button ${current === target ? "is-active" : ""}`}
      type="button"
      onClick={() => onClick(target)}
    >
      {children}
    </button>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <article className="metric-card">
      <span>{label}</span>
      <strong>{value}</strong>
    </article>
  );
}

function LatestBudget({ budget }: { budget: Budget }) {
  return (
    <div>
      <h3>
        {formatBudgetNumber(budget.number)} - {budget.clientName}
      </h3>
      <p className="saved-meta">
        <span>{budget.status}</span>
        <span>{formatDate(budget.issueDate)}</span>
        <strong>{money(budget.totals.total)}</strong>
      </p>
    </div>
  );
}

function TotalsPanel({ budget }: { budget: Budget }) {
  return (
    <aside className="totals-panel" aria-live="polite">
      <div>
        <span>Subtotal</span>
        <strong>{money(budget.totals.subtotal)}</strong>
      </div>
      <div>
        <span>Descuento</span>
        <strong>{money(budget.totals.discount)}</strong>
      </div>
      <div>
        <span>Recargo</span>
        <strong>{money(budget.totals.tax)}</strong>
      </div>
      <div className="grand-total">
        <span>Total final</span>
        <strong>{money(budget.totals.total)}</strong>
      </div>
    </aside>
  );
}

function QuotePreview({ budget }: { budget: Budget }) {
  const visibleItems = budget.items.filter((item) => item.description.trim());

  return (
    <article className="quote-preview">
      <div className="quote-header">
        <div>
          <h3>{budget.businessName}</h3>
          <span>Presupuesto para {budget.clientName || "cliente sin cargar"}</span>
        </div>
        <div className="quote-number">
          <div>{formatBudgetNumber(budget.number)}</div>
          <span className="status-pill">{budget.status}</span>
        </div>
      </div>

      <div className="quote-info">
        <div className="info-box">
          <span>Contacto</span>
          <strong>{budget.clientContact || "-"}</strong>
        </div>
        <div className="info-box">
          <span>Fecha de emision</span>
          <strong>{formatDate(budget.issueDate)}</strong>
        </div>
        <div className="info-box">
          <span>Valido hasta</span>
          <strong>{formatDate(budget.dueDate)}</strong>
        </div>
      </div>

      <table className="quote-table">
        <thead>
          <tr>
            <th>Detalle</th>
            <th className="number-cell">Cant.</th>
            <th className="number-cell">Unitario</th>
            <th className="number-cell">Subtotal</th>
          </tr>
        </thead>
        <tbody>
          {visibleItems.length ? (
            visibleItems.map((item) => (
              <tr key={item.id}>
                <td>{item.description}</td>
                <td className="number-cell">{item.quantity}</td>
                <td className="number-cell">{money(item.price)}</td>
                <td className="number-cell">{money(item.quantity * item.price)}</td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan={4}>Agregue items para completar el presupuesto.</td>
            </tr>
          )}
        </tbody>
      </table>

      <div className="quote-totals">
        <div>
          <span>Subtotal</span>
          <strong>{money(budget.totals.subtotal)}</strong>
        </div>
        <div>
          <span>Descuento ({budget.discountPercent}%)</span>
          <strong>{money(budget.totals.discount)}</strong>
        </div>
        <div>
          <span>Recargo ({budget.taxPercent}%)</span>
          <strong>{money(budget.totals.tax)}</strong>
        </div>
        <div className="final">
          <span>Total</span>
          <strong>{money(budget.totals.total)}</strong>
        </div>
      </div>

      <p>
        <strong>Observaciones:</strong> {budget.notes || "Sin observaciones."}
      </p>
    </article>
  );
}

function nextBudgetNumber(budgets: Budget[]) {
  return budgets.reduce((max, budget) => Math.max(max, budget.number), 0) + 1;
}
