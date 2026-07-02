-- Run this once in Supabase: Dashboard -> SQL Editor -> New query -> paste -> Run

create table if not exists candidates (
  id uuid primary key,
  resend_id text unique,
  job text not null,
  company_name text not null,
  name text,
  email text not null,
  status text default 'sent',
  opens integer default 0,
  clicks integer default 0,
  interested boolean default false,
  responded_at timestamptz,
  last_event text,
  sent_at timestamptz default now(),
  updated_at timestamptz default now()
);

create index if not exists idx_candidates_resend_id on candidates (resend_id);
create index if not exists idx_candidates_job on candidates (job);

-- Row Level Security stays ON (Supabase's default). The app only ever talks
-- to this table using the service role key from server-side API routes,
-- which bypasses RLS entirely -- so no policies need to be added here.
-- Just make sure SUPABASE_SERVICE_ROLE_KEY is never exposed to the browser.
alter table candidates enable row level security;
