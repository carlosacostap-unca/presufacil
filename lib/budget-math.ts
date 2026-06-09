import type { BudgetItem, BudgetTotals } from "./types";

export function calculateTotals(
  items: BudgetItem[],
  discountPercent: number,
  taxPercent: number
): BudgetTotals {
  const subtotal = items.reduce((sum, item) => {
    return sum + Number(item.quantity || 0) * Number(item.price || 0);
  }, 0);
  const discount = subtotal * (Number(discountPercent || 0) / 100);
  const baseAfterDiscount = subtotal - discount;
  const tax = baseAfterDiscount * (Number(taxPercent || 0) / 100);

  return {
    subtotal,
    discount,
    tax,
    total: baseAfterDiscount + tax
  };
}

export function addDays(dateString: string, days: number): string {
  const date = new Date(`${dateString}T00:00:00`);
  date.setDate(date.getDate() + Number(days || 0));
  return date.toISOString().slice(0, 10);
}

export function todayISO(): string {
  return new Date().toISOString().slice(0, 10);
}

export function makeId(): string {
  if (globalThis.crypto?.randomUUID) {
    return globalThis.crypto.randomUUID();
  }
  return `id-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}
