create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  created_at timestamptz not null default now()
);

create table if not exists public.agent_runs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  topic text not null,
  status text not null check (status in ('completed', 'failed')),
  price_sats integer,
  created_at timestamptz not null default now()
);

create table if not exists public.payment_events (
  id uuid primary key default gen_random_uuid(),
  run_id uuid not null references public.agent_runs(id) on delete cascade,
  event_index integer not null,
  type text not null,
  message text not null,
  data jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.research_results (
  id uuid primary key default gen_random_uuid(),
  run_id uuid not null unique references public.agent_runs(id) on delete cascade,
  summary text,
  key_findings text[] not null default '{}',
  recommended_actions text[] not null default '{}',
  payload jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.api_keys (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  key_hash text not null unique,
  prefix text not null,
  last_used_at timestamptz,
  created_at timestamptz not null default now(),
  revoked_at timestamptz
);

alter table public.profiles enable row level security;
alter table public.agent_runs enable row level security;
alter table public.payment_events enable row level security;
alter table public.research_results enable row level security;
alter table public.api_keys enable row level security;

create policy "Users can read own profile"
  on public.profiles for select
  using (auth.uid() = id);

create policy "Users can read own runs"
  on public.agent_runs for select
  using (auth.uid() = user_id);

create policy "Users can read own run events"
  on public.payment_events for select
  using (
    exists (
      select 1 from public.agent_runs
      where agent_runs.id = payment_events.run_id
      and agent_runs.user_id = auth.uid()
    )
  );

create policy "Users can read own research results"
  on public.research_results for select
  using (
    exists (
      select 1 from public.agent_runs
      where agent_runs.id = research_results.run_id
      and agent_runs.user_id = auth.uid()
    )
  );

create policy "Users can read own api keys"
  on public.api_keys for select
  using (auth.uid() = user_id);

create policy "Users can revoke own api keys"
  on public.api_keys for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
