import { hasSupabaseConfig, supabase } from "./supabase";
import type { Budget, BudgetRecord } from "./types";

const localStorageKey = "presufacil_budgets_fallback";

function toRecord(budget: Budget): Omit<BudgetRecord, "created_at"> {
  return {
    id: budget.id,
    number: budget.number,
    client_name: budget.clientName,
    client_contact: budget.clientContact || null,
    business_name: budget.businessName,
    status: budget.status,
    issue_date: budget.issueDate,
    valid_days: budget.validDays,
    due_date: budget.dueDate,
    discount_percent: budget.discountPercent,
    tax_percent: budget.taxPercent,
    notes: budget.notes || null,
    items: budget.items,
    totals: budget.totals
  };
}

function fromRecord(record: BudgetRecord): Budget {
  return {
    id: record.id,
    number: record.number,
    clientName: record.client_name,
    clientContact: record.client_contact || "",
    businessName: record.business_name,
    status: record.status,
    issueDate: record.issue_date,
    validDays: record.valid_days,
    dueDate: record.due_date,
    discountPercent: record.discount_percent,
    taxPercent: record.tax_percent,
    notes: record.notes || "",
    items: record.items || [],
    totals: record.totals,
    createdAt: record.created_at
  };
}

function readLocalBudgets(): Budget[] {
  if (typeof window === "undefined") return [];
  try {
    return JSON.parse(localStorage.getItem(localStorageKey) || "[]") as Budget[];
  } catch {
    return [];
  }
}

function writeLocalBudgets(budgets: Budget[]) {
  localStorage.setItem(localStorageKey, JSON.stringify(budgets));
}

export async function listBudgets(): Promise<Budget[]> {
  if (hasSupabaseConfig && supabase) {
    const { data, error } = await supabase
      .from("budgets")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) throw error;
    return (data || []).map((record) => fromRecord(record as BudgetRecord));
  }

  return readLocalBudgets();
}

export async function saveBudget(budget: Budget): Promise<Budget> {
  if (hasSupabaseConfig && supabase) {
    const { data, error } = await supabase
      .from("budgets")
      .upsert(toRecord(budget))
      .select("*")
      .single();

    if (error) throw error;
    return fromRecord(data as BudgetRecord);
  }

  const budgets = readLocalBudgets();
  const existingIndex = budgets.findIndex((item) => item.id === budget.id);
  const nextBudget = {
    ...budget,
    createdAt: budget.createdAt || new Date().toISOString()
  };

  if (existingIndex >= 0) {
    budgets[existingIndex] = nextBudget;
  } else {
    budgets.unshift(nextBudget);
  }

  writeLocalBudgets(budgets);
  return nextBudget;
}

export async function deleteAllBudgets(): Promise<void> {
  if (hasSupabaseConfig && supabase) {
    const { error } = await supabase
      .from("budgets")
      .delete()
      .neq("id", "00000000-0000-0000-0000-000000000000");

    if (error) throw error;
    return;
  }

  writeLocalBudgets([]);
}
