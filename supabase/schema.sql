create extension if not exists pgcrypto;

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  avatar_url text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table if not exists public.workspaces (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text,
  owner_id uuid references public.profiles(id) on delete cascade not null,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table if not exists public.workspace_members (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid references public.workspaces(id) on delete cascade not null,
  user_id uuid references public.profiles(id) on delete cascade not null,
  role text default 'member' check (role in ('owner', 'admin', 'member', 'viewer')),
  created_at timestamptz default now(),
  unique(workspace_id, user_id)
);

create table if not exists public.tasks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  title text not null,
  description text,
  task_type text not null check (task_type in ('daily', 'weekly', 'monthly', 'yearly', 'custom')),
  start_date date,
  due_date date,
  target_month int check (target_month is null or (target_month between 1 and 12)),
  target_year int check (target_year is null or target_year >= 2000),
  priority text default 'medium' check (priority in ('low', 'medium', 'high')),
  category text check (category is null or category in ('pekerjaan', 'pribadi', 'belajar', 'proyek', 'lainnya')),
  status text default 'not_started' check (status in ('not_started', 'in_progress', 'completed', 'paused', 'overdue')),
  progress int default 0 check (progress between 0 and 100),
  progress_note text,
  completed_at timestamptz,
  points_awarded boolean default false,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

alter table public.tasks add column if not exists workspace_id uuid references public.workspaces(id) on delete set null;
alter table public.tasks add column if not exists assignee_id uuid references public.profiles(id) on delete set null;
alter table public.tasks add column if not exists visibility text default 'private' check (visibility in ('private', 'team'));

create table if not exists public.task_checklists (
  id uuid primary key default gen_random_uuid(),
  task_id uuid references public.tasks(id) on delete cascade not null,
  user_id uuid references auth.users(id) on delete cascade not null,
  title text not null,
  is_completed boolean default false,
  completed_at timestamptz,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table if not exists public.user_points (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade unique not null,
  total_points int default 0,
  level int default 1,
  current_daily_streak int default 0,
  longest_daily_streak int default 0,
  current_weekly_streak int default 0,
  current_monthly_streak int default 0,
  last_active_date date,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table if not exists public.achievements (
  id uuid primary key default gen_random_uuid(),
  code text unique not null,
  name text not null,
  description text,
  icon text,
  required_value int,
  points_reward int default 0,
  created_at timestamptz default now()
);

create table if not exists public.user_achievements (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  achievement_id uuid references public.achievements(id) on delete cascade not null,
  progress int default 0,
  is_unlocked boolean default false,
  unlocked_at timestamptz,
  created_at timestamptz default now(),
  updated_at timestamptz default now(),
  unique(user_id, achievement_id)
);

create table if not exists public.point_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  task_id uuid references public.tasks(id) on delete set null,
  points int not null,
  reason text,
  created_at timestamptz default now()
);

create index if not exists tasks_user_due_idx on public.tasks(user_id, due_date);
create index if not exists tasks_user_period_idx on public.tasks(user_id, target_year, target_month);
create index if not exists tasks_workspace_idx on public.tasks(workspace_id, due_date);
create index if not exists tasks_assignee_idx on public.tasks(assignee_id);
create index if not exists workspace_members_user_idx on public.workspace_members(user_id);
create index if not exists workspace_members_workspace_idx on public.workspace_members(workspace_id);
create index if not exists checklists_task_idx on public.task_checklists(task_id);
create index if not exists point_logs_user_task_idx on public.point_logs(user_id, task_id);

drop trigger if exists set_profiles_updated_at on public.profiles;
create trigger set_profiles_updated_at before update on public.profiles
for each row execute function public.set_updated_at();

drop trigger if exists set_workspaces_updated_at on public.workspaces;
create trigger set_workspaces_updated_at before update on public.workspaces
for each row execute function public.set_updated_at();

drop trigger if exists set_tasks_updated_at on public.tasks;
create trigger set_tasks_updated_at before update on public.tasks
for each row execute function public.set_updated_at();

drop trigger if exists set_task_checklists_updated_at on public.task_checklists;
create trigger set_task_checklists_updated_at before update on public.task_checklists
for each row execute function public.set_updated_at();

drop trigger if exists set_user_points_updated_at on public.user_points;
create trigger set_user_points_updated_at before update on public.user_points
for each row execute function public.set_updated_at();

drop trigger if exists set_user_achievements_updated_at on public.user_achievements;
create trigger set_user_achievements_updated_at before update on public.user_achievements
for each row execute function public.set_updated_at();

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, avatar_url)
  values (new.id, coalesce(new.raw_user_meta_data->>'full_name', ''), null)
  on conflict (id) do nothing;

  insert into public.user_points (user_id)
  values (new.id)
  on conflict (user_id) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

create or replace function public.is_workspace_member(p_workspace_id uuid, p_user_id uuid default auth.uid())
returns boolean
language sql
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.workspace_members
    where workspace_id = p_workspace_id
    and user_id = p_user_id
  );
$$;

create or replace function public.workspace_role(p_workspace_id uuid, p_user_id uuid default auth.uid())
returns text
language sql
security definer
set search_path = public
as $$
  select role
  from public.workspace_members
  where workspace_id = p_workspace_id
  and user_id = p_user_id
  limit 1;
$$;

create or replace function public.get_user_id_by_email(email_input text)
returns uuid
language sql
security definer
set search_path = public
as $$
  select id
  from auth.users
  where lower(email) = lower(email_input)
  limit 1;
$$;

insert into public.achievements (code, name, description, icon, required_value, points_reward)
values
  ('first_step', 'First Step', 'Menyelesaikan task pertama.', 'star', 1, 10),
  ('daily_finisher', 'Daily Finisher', 'Menyelesaikan semua task hari ini.', 'calendar-check', 1, 20),
  ('weekly_warrior', 'Weekly Warrior', 'Menyelesaikan task selama 7 hari berturut-turut.', 'flame', 7, 50),
  ('monthly_hero', 'Monthly Hero', 'Progress bulanan mencapai 100%.', 'trophy', 100, 100),
  ('consistent_planner', 'Consistent Planner', 'Membuat task selama 30 hari berturut-turut.', 'badge-check', 30, 100),
  ('deadline_master', 'Deadline Master', 'Menyelesaikan 10 task sebelum deadline.', 'target', 10, 75),
  ('no_delay', 'No Delay', 'Tidak ada task terlambat dalam 1 bulan.', 'shield-check', 1, 75),
  ('focus_mode', 'Focus Mode', 'Menyelesaikan 5 task prioritas tinggi.', 'zap', 5, 50),
  ('checklist_master', 'Checklist Master', 'Menyelesaikan 50 checklist.', 'medal', 50, 75),
  ('annual_champion', 'Annual Champion', 'Progress tahunan mencapai 100%.', 'award', 100, 200)
on conflict (code) do update set
  name = excluded.name,
  description = excluded.description,
  icon = excluded.icon,
  required_value = excluded.required_value,
  points_reward = excluded.points_reward;

alter table public.profiles enable row level security;
alter table public.workspaces enable row level security;
alter table public.workspace_members enable row level security;
alter table public.tasks enable row level security;
alter table public.task_checklists enable row level security;
alter table public.user_points enable row level security;
alter table public.achievements enable row level security;
alter table public.user_achievements enable row level security;
alter table public.point_logs enable row level security;

drop policy if exists "profiles select own" on public.profiles;
create policy "profiles select own" on public.profiles for select using (
  auth.uid() = id
  or exists (
    select 1
    from public.workspace_members own_member
    join public.workspace_members other_member on other_member.workspace_id = own_member.workspace_id
    where own_member.user_id = auth.uid()
    and other_member.user_id = profiles.id
  )
);
drop policy if exists "profiles insert own" on public.profiles;
create policy "profiles insert own" on public.profiles for insert with check (auth.uid() = id);
drop policy if exists "profiles update own" on public.profiles;
create policy "profiles update own" on public.profiles for update using (auth.uid() = id) with check (auth.uid() = id);
drop policy if exists "profiles delete own" on public.profiles;
create policy "profiles delete own" on public.profiles for delete using (auth.uid() = id);

drop policy if exists "workspaces select member" on public.workspaces;
create policy "workspaces select member" on public.workspaces for select using (owner_id = auth.uid() or public.is_workspace_member(id));
drop policy if exists "workspaces insert owner" on public.workspaces;
create policy "workspaces insert owner" on public.workspaces for insert with check (auth.uid() = owner_id);
drop policy if exists "workspaces update admin" on public.workspaces;
create policy "workspaces update admin" on public.workspaces for update using (public.workspace_role(id) in ('owner', 'admin')) with check (public.workspace_role(id) in ('owner', 'admin'));
drop policy if exists "workspaces delete owner" on public.workspaces;
create policy "workspaces delete owner" on public.workspaces for delete using (public.workspace_role(id) = 'owner');

drop policy if exists "workspace_members select member" on public.workspace_members;
create policy "workspace_members select member" on public.workspace_members for select using (public.is_workspace_member(workspace_id));
drop policy if exists "workspace_members insert admin" on public.workspace_members;
create policy "workspace_members insert admin" on public.workspace_members for insert with check (
  public.workspace_role(workspace_id) in ('owner', 'admin')
  or (
    auth.uid() = user_id
    and role = 'owner'
    and exists (
      select 1 from public.workspaces
      where workspaces.id = workspace_members.workspace_id
      and workspaces.owner_id = auth.uid()
    )
  )
);
drop policy if exists "workspace_members update admin" on public.workspace_members;
create policy "workspace_members update admin" on public.workspace_members for update using (public.workspace_role(workspace_id) in ('owner', 'admin')) with check (public.workspace_role(workspace_id) in ('owner', 'admin'));
drop policy if exists "workspace_members delete admin" on public.workspace_members;
create policy "workspace_members delete admin" on public.workspace_members for delete using (
  public.workspace_role(workspace_id) in ('owner', 'admin')
  or auth.uid() = user_id
);

drop policy if exists "tasks select own" on public.tasks;
create policy "tasks select own" on public.tasks for select using (auth.uid() = user_id and workspace_id is null);
drop policy if exists "tasks insert own" on public.tasks;
create policy "tasks insert own" on public.tasks for insert with check (auth.uid() = user_id and workspace_id is null);
drop policy if exists "tasks update own" on public.tasks;
create policy "tasks update own" on public.tasks for update using (auth.uid() = user_id and workspace_id is null) with check (auth.uid() = user_id and workspace_id is null);
drop policy if exists "tasks delete own" on public.tasks;
create policy "tasks delete own" on public.tasks for delete using (auth.uid() = user_id and workspace_id is null);
drop policy if exists "tasks select workspace" on public.tasks;
create policy "tasks select workspace" on public.tasks for select using (workspace_id is not null and public.is_workspace_member(workspace_id));
drop policy if exists "tasks insert workspace" on public.tasks;
create policy "tasks insert workspace" on public.tasks for insert with check (
  auth.uid() = user_id
  and workspace_id is not null
  and public.is_workspace_member(workspace_id)
);
drop policy if exists "tasks update workspace" on public.tasks;
create policy "tasks update workspace" on public.tasks for update using (
  workspace_id is not null
  and public.is_workspace_member(workspace_id)
) with check (
  workspace_id is not null
  and public.is_workspace_member(workspace_id)
);
drop policy if exists "tasks delete workspace" on public.tasks;
create policy "tasks delete workspace" on public.tasks for delete using (
  workspace_id is not null
  and (
    auth.uid() = user_id
    or public.workspace_role(workspace_id) in ('owner', 'admin')
  )
);

drop policy if exists "task_checklists select own" on public.task_checklists;
create policy "task_checklists select own" on public.task_checklists for select using (auth.uid() = user_id);
drop policy if exists "task_checklists select workspace" on public.task_checklists;
create policy "task_checklists select workspace" on public.task_checklists for select using (
  exists (
    select 1 from public.tasks
    where tasks.id = task_checklists.task_id
    and tasks.workspace_id is not null
    and public.is_workspace_member(tasks.workspace_id)
  )
);
drop policy if exists "task_checklists insert own" on public.task_checklists;
create policy "task_checklists insert own" on public.task_checklists for insert with check (
  auth.uid() = user_id
  and exists (
    select 1 from public.tasks
    where tasks.id = task_checklists.task_id
    and tasks.user_id = auth.uid()
  )
);
drop policy if exists "task_checklists insert workspace" on public.task_checklists;
create policy "task_checklists insert workspace" on public.task_checklists for insert with check (
  auth.uid() = user_id
  and exists (
    select 1 from public.tasks
    where tasks.id = task_checklists.task_id
    and tasks.workspace_id is not null
    and public.is_workspace_member(tasks.workspace_id)
  )
);
drop policy if exists "task_checklists update own" on public.task_checklists;
create policy "task_checklists update own" on public.task_checklists for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
drop policy if exists "task_checklists update workspace" on public.task_checklists;
create policy "task_checklists update workspace" on public.task_checklists for update using (
  exists (
    select 1 from public.tasks
    where tasks.id = task_checklists.task_id
    and tasks.workspace_id is not null
    and public.is_workspace_member(tasks.workspace_id)
  )
) with check (
  exists (
    select 1 from public.tasks
    where tasks.id = task_checklists.task_id
    and tasks.workspace_id is not null
    and public.is_workspace_member(tasks.workspace_id)
  )
);
drop policy if exists "task_checklists delete own" on public.task_checklists;
create policy "task_checklists delete own" on public.task_checklists for delete using (auth.uid() = user_id);
drop policy if exists "task_checklists delete workspace" on public.task_checklists;
create policy "task_checklists delete workspace" on public.task_checklists for delete using (
  exists (
    select 1 from public.tasks
    where tasks.id = task_checklists.task_id
    and tasks.workspace_id is not null
    and public.is_workspace_member(tasks.workspace_id)
  )
);

drop policy if exists "user_points select own" on public.user_points;
create policy "user_points select own" on public.user_points for select using (auth.uid() = user_id);
drop policy if exists "user_points insert own" on public.user_points;
create policy "user_points insert own" on public.user_points for insert with check (auth.uid() = user_id);
drop policy if exists "user_points update own" on public.user_points;
create policy "user_points update own" on public.user_points for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
drop policy if exists "user_points delete own" on public.user_points;
create policy "user_points delete own" on public.user_points for delete using (auth.uid() = user_id);

drop policy if exists "achievements read all" on public.achievements;
create policy "achievements read all" on public.achievements for select using (true);

drop policy if exists "user_achievements select own" on public.user_achievements;
create policy "user_achievements select own" on public.user_achievements for select using (auth.uid() = user_id);
drop policy if exists "user_achievements insert own" on public.user_achievements;
create policy "user_achievements insert own" on public.user_achievements for insert with check (auth.uid() = user_id);
drop policy if exists "user_achievements update own" on public.user_achievements;
create policy "user_achievements update own" on public.user_achievements for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
drop policy if exists "user_achievements delete own" on public.user_achievements;
create policy "user_achievements delete own" on public.user_achievements for delete using (auth.uid() = user_id);

drop policy if exists "point_logs select own" on public.point_logs;
create policy "point_logs select own" on public.point_logs for select using (auth.uid() = user_id);
drop policy if exists "point_logs insert own" on public.point_logs;
create policy "point_logs insert own" on public.point_logs for insert with check (auth.uid() = user_id);
drop policy if exists "point_logs update own" on public.point_logs;
create policy "point_logs update own" on public.point_logs for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
drop policy if exists "point_logs delete own" on public.point_logs;
create policy "point_logs delete own" on public.point_logs for delete using (auth.uid() = user_id);
