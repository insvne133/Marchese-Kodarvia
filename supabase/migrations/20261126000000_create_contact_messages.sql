create table public.contact_messages (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  name text not null check (char_length(name) between 1 and 100),
  email text not null check (char_length(email) between 3 and 200 and email like '%_@_%'),
  message text not null check (char_length(message) between 1 and 2000)
);

alter table public.contact_messages enable row level security;

revoke all on public.contact_messages from anon, authenticated;
grant insert (name, email, message) on public.contact_messages to anon;

create policy "anon can insert contact messages"
  on public.contact_messages
  for insert
  to anon
  with check (true);
