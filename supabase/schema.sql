create table if not exists public.budgets (
  id uuid primary key,
  number integer not null,
  client_name text not null,
  client_contact text,
  business_name text not null,
  status text not null default 'Borrador',
  issue_date date not null,
  valid_days integer not null default 7,
  due_date date not null,
  discount_percent numeric not null default 0,
  tax_percent numeric not null default 0,
  notes text,
  items jsonb not null default '[]'::jsonb,
  totals jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

alter table public.budgets enable row level security;

create policy "Allow public read for course prototype"
on public.budgets
for select
to anon
using (true);

create policy "Allow public insert for course prototype"
on public.budgets
for insert
to anon
with check (true);

create policy "Allow public update for course prototype"
on public.budgets
for update
to anon
using (true)
with check (true);

create policy "Allow public delete for course prototype"
on public.budgets
for delete
to anon
using (true);

create index if not exists budgets_created_at_idx on public.budgets (created_at desc);
