-- Run this once in the Supabase SQL Editor for an existing RoomScore database.

create table if not exists public.monthly_budgets (
  id uuid primary key default gen_random_uuid(),
  room_id uuid not null references public.rooms(id) on delete cascade,
  month_start date not null,
  amount numeric(12, 2) not null check (amount > 0),
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz default now(),
  updated_at timestamptz default now(),
  unique(room_id, month_start),
  check (month_start = date_trunc('month', month_start)::date)
);

create table if not exists public.expenses (
  id uuid primary key default gen_random_uuid(),
  room_id uuid not null references public.rooms(id) on delete cascade,
  description text not null check (char_length(trim(description)) between 1 and 100),
  amount numeric(12, 2) not null check (amount > 0),
  expense_date date not null default current_date,
  added_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz default now()
);

create index if not exists expenses_room_date_idx
  on public.expenses(room_id, expense_date desc);

alter table public.monthly_budgets enable row level security;
alter table public.expenses enable row level security;

drop policy if exists "Room members can view budgets" on public.monthly_budgets;
create policy "Room members can view budgets"
  on public.monthly_budgets for select
  using (public.is_room_member(room_id, auth.uid()));

drop policy if exists "Room members can create budgets" on public.monthly_budgets;
create policy "Room members can create budgets"
  on public.monthly_budgets for insert
  with check (public.is_room_member(room_id, auth.uid()));

drop policy if exists "Room members can update budgets" on public.monthly_budgets;
create policy "Room members can update budgets"
  on public.monthly_budgets for update
  using (public.is_room_member(room_id, auth.uid()))
  with check (public.is_room_member(room_id, auth.uid()));

drop policy if exists "Room members can view expenses" on public.expenses;
create policy "Room members can view expenses"
  on public.expenses for select
  using (public.is_room_member(room_id, auth.uid()));

drop policy if exists "Room members can add expenses" on public.expenses;
create policy "Room members can add expenses"
  on public.expenses for insert
  with check (
    public.is_room_member(room_id, auth.uid())
    and added_by = auth.uid()
  );

drop policy if exists "Room members can delete expenses" on public.expenses;
create policy "Room members can delete expenses"
  on public.expenses for delete
  using (public.is_room_member(room_id, auth.uid()));
