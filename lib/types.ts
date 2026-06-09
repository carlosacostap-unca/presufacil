export type BudgetStatus = "Borrador" | "Enviado" | "Aceptado" | "Rechazado";

export type BudgetItem = {
  id: string;
  description: string;
  quantity: number;
  price: number;
};

export type BudgetTotals = {
  subtotal: number;
  discount: number;
  tax: number;
  total: number;
};

export type Budget = {
  id: string;
  number: number;
  clientName: string;
  clientContact: string;
  businessName: string;
  status: BudgetStatus;
  issueDate: string;
  validDays: number;
  dueDate: string;
  discountPercent: number;
  taxPercent: number;
  notes: string;
  items: BudgetItem[];
  totals: BudgetTotals;
  createdAt: string;
};

export type BudgetRecord = {
  id: string;
  number: number;
  client_name: string;
  client_contact: string | null;
  business_name: string;
  status: BudgetStatus;
  issue_date: string;
  valid_days: number;
  due_date: string;
  discount_percent: number;
  tax_percent: number;
  notes: string | null;
  items: BudgetItem[];
  totals: BudgetTotals;
  created_at: string;
};
