-- ROOMSCORE DATABASE SCHEMA
-- Execute this script in your Supabase SQL Editor

-- -------------------------------------------------------------
-- 1. Profiles Table
-- -------------------------------------------------------------
create table public.profiles (
  id uuid references auth.users(id) on delete cascade primary key,
  name text not null,
  created_at timestamptz default now()
);

-- -------------------------------------------------------------
-- 2. Rooms Table
-- -------------------------------------------------------------
create table public.rooms (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  code text unique not null,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz default now()
);

-- -------------------------------------------------------------
-- 3. Room Members Table
-- -------------------------------------------------------------
create table public.room_members (
  id uuid primary key default gen_random_uuid(),
  room_id uuid references public.rooms(id) on delete cascade,
  user_id uuid references public.profiles(id) on delete cascade,
  joined_at timestamptz default now(),
  unique(room_id, user_id)
);

-- -------------------------------------------------------------
-- 4. Tasks Table (Chore definitions)
-- -------------------------------------------------------------
create table public.tasks (
  id uuid primary key default gen_random_uuid(),
  room_id uuid references public.rooms(id) on delete cascade,
  task_name text not null,
  points integer not null,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz default now()
);

-- -------------------------------------------------------------
-- 5. Task Logs Table (Chore completions)
-- -------------------------------------------------------------
create table public.task_logs (
  id uuid primary key default gen_random_uuid(),
  room_id uuid references public.rooms(id) on delete cascade,
  task_id uuid references public.tasks(id) on delete cascade,
  completed_by uuid references public.profiles(id) on delete cascade,
  completed_at timestamptz default now(),
  notes text
);

-- -------------------------------------------------------------
-- 6. Monthly Budgets and Expenses
-- -------------------------------------------------------------
create table public.monthly_budgets (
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

create table public.expenses (
  id uuid primary key default gen_random_uuid(),
  room_id uuid not null references public.rooms(id) on delete cascade,
  description text not null check (char_length(trim(description)) between 1 and 100),
  amount numeric(12, 2) not null check (amount > 0),
  expense_date date not null default current_date,
  added_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz default now()
);

create index expenses_room_date_idx on public.expenses(room_id, expense_date desc);

-- -------------------------------------------------------------
-- 7. Helper Functions for RLS (Avoid Recursion)
-- -------------------------------------------------------------

-- Checks if a user is a member of a given room
create or replace function public.is_room_member(room_uuid uuid, user_uuid uuid)
returns boolean as $$
begin
  return exists (
    select 1 from public.room_members
    where room_id = room_uuid and user_id = user_uuid
  );
end;
$$ language plpgsql security definer;

-- -------------------------------------------------------------
-- 8. Profile Creation Trigger
-- -------------------------------------------------------------

-- Trigger function that creates a profile entry automatically when a user signs up
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, name)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'name', split_part(new.email, '@', 1))
  );
  return new;
end;
$$ language plpgsql security definer;

-- Trigger execution
create or replace trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- -------------------------------------------------------------
-- 9. Row Level Security (RLS) Policies
-- -------------------------------------------------------------

-- Enable RLS on all public tables
alter table public.profiles enable row level security;
alter table public.rooms enable row level security;
alter table public.room_members enable row level security;
alter table public.tasks enable row level security;
alter table public.task_logs enable row level security;
alter table public.monthly_budgets enable row level security;
alter table public.expenses enable row level security;

-- PROFILES Policies
create policy "Profiles are viewable by authenticated users"
  on public.profiles for select
  using (auth.uid() is not null);

create policy "Users can update their own profile"
  on public.profiles for update
  using (auth.uid() = id);

-- ROOMS Policies
create policy "Rooms are viewable by members or creators"
  on public.rooms for select
  using (
    auth.uid() = created_by
    or
    public.is_room_member(id, auth.uid())
  );

create policy "Authenticated users can create rooms"
  on public.rooms for insert
  with check (auth.uid() is not null);

-- ROOM_MEMBERS Policies
create policy "Room memberships are viewable by room members or self"
  on public.room_members for select
  using (
    auth.uid() = user_id
    or
    public.is_room_member(room_id, auth.uid())
  );

create policy "Users can join rooms"
  on public.room_members for insert
  with check (auth.uid() = user_id);

create policy "Users can leave rooms"
  on public.room_members for delete
  using (auth.uid() = user_id);

-- TASKS Policies
create policy "Tasks are viewable by room members"
  on public.tasks for select
  using (public.is_room_member(room_id, auth.uid()));

create policy "Room members can insert tasks"
  on public.tasks for insert
  with check (public.is_room_member(room_id, auth.uid()));

create policy "Room members can update tasks"
  on public.tasks for update
  using (public.is_room_member(room_id, auth.uid()));

create policy "Room members can delete tasks"
  on public.tasks for delete
  using (public.is_room_member(room_id, auth.uid()));

-- TASK_LOGS Policies
create policy "Task logs are viewable by room members"
  on public.task_logs for select
  using (public.is_room_member(room_id, auth.uid()));

create policy "Room members can log chore completions"
  on public.task_logs for insert
  with check (public.is_room_member(room_id, auth.uid()));

create policy "Room members can delete task logs"
  on public.task_logs for delete
  using (public.is_room_member(room_id, auth.uid()));

-- MONTHLY_BUDGETS Policies
create policy "Room members can view budgets"
  on public.monthly_budgets for select
  using (public.is_room_member(room_id, auth.uid()));

create policy "Room members can create budgets"
  on public.monthly_budgets for insert
  with check (public.is_room_member(room_id, auth.uid()));

create policy "Room members can update budgets"
  on public.monthly_budgets for update
  using (public.is_room_member(room_id, auth.uid()))
  with check (public.is_room_member(room_id, auth.uid()));

-- EXPENSES Policies
create policy "Room members can view expenses"
  on public.expenses for select
  using (public.is_room_member(room_id, auth.uid()));

create policy "Room members can add expenses"
  on public.expenses for insert
  with check (
    public.is_room_member(room_id, auth.uid())
    and added_by = auth.uid()
  );

create policy "Room members can delete expenses"
  on public.expenses for delete
  using (public.is_room_member(room_id, auth.uid()));

-- -------------------------------------------------------------
-- 10. Sample Seed Data Instructions
-- -------------------------------------------------------------
-- Initial chores list can be generated automatically client-side upon room creation,
-- including default chores (Wash Dishes, Bring Water, Cooking, Cleaning Room, etc.)
-- to ensure a seamless onboarding experience.
