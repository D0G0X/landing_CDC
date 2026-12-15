-- Esquema inicial CCU ULEAM para un proyecto Supabase limpio.
-- El proyecto de pruebas del equipo ya ejecutó este esquema desde SQL Editor;
-- no volver a correr esta migración encima de ese proyecto.

create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create table public.events (
  id uuid primary key default gen_random_uuid(),
  title text not null check (length(trim(title)) > 0),
  slug text not null unique check (length(trim(slug)) > 0),
  description text not null,
  event_date date,
  start_time time,
  end_time time,
  location text not null default 'Centro de Convenciones ULEAM · Manta',
  status text not null default 'draft' check (status in ('draft', 'published', 'hidden')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (end_time is null or start_time is null or end_time > start_time)
);

create index events_status_date_idx on public.events (status, event_date desc);
create trigger events_set_updated_at before update on public.events
for each row execute function public.set_updated_at();

create table public.event_images (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events(id) on delete cascade,
  storage_path text not null unique,
  alt_text text not null check (length(trim(alt_text)) > 0),
  is_cover boolean not null default false,
  display_order integer not null default 0 check (display_order >= 0),
  created_at timestamptz not null default now()
);
create index event_images_event_order_idx on public.event_images (event_id, display_order);
create unique index event_images_one_cover_per_event_idx on public.event_images (event_id) where is_cover;

create table public.quotations (
  id uuid primary key default gen_random_uuid(),
  full_name text not null check (length(trim(full_name)) > 0),
  email text not null check (length(trim(email)) > 3),
  phone text not null check (length(trim(phone)) > 0),
  organization text,
  event_type text not null check (length(trim(event_type)) > 0),
  event_date date,
  estimated_attendees integer check (estimated_attendees is null or estimated_attendees > 0),
  description text not null check (length(trim(description)) > 0),
  status text not null default 'received'
    check (status in ('received', 'reviewing', 'quoted', 'accepted', 'rejected', 'closed')),
  admin_notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index quotations_status_created_idx on public.quotations (status, created_at desc);
create trigger quotations_set_updated_at before update on public.quotations
for each row execute function public.set_updated_at();

create table public.reviews (
  id uuid primary key default gen_random_uuid(),
  full_name text not null check (length(trim(full_name)) > 0),
  rating smallint not null check (rating between 1 and 5),
  comment text not null check (length(trim(comment)) > 0),
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  created_at timestamptz not null default now(),
  moderated_at timestamptz
);
create index reviews_status_created_idx on public.reviews (status, created_at desc);

create table public.admin_users (
  id uuid primary key default gen_random_uuid(),
  clerk_user_id text not null unique check (length(trim(clerk_user_id)) > 0),
  full_name text not null check (length(trim(full_name)) > 0),
  email text not null check (length(trim(email)) > 3),
  role text not null default 'editor' check (role in ('admin', 'editor')),
  active boolean not null default true,
  created_at timestamptz not null default now()
);
create index admin_users_active_role_idx on public.admin_users (active, role);

alter table public.events enable row level security;
alter table public.event_images enable row level security;
alter table public.quotations enable row level security;
alter table public.reviews enable row level security;
alter table public.admin_users enable row level security;

create policy "Public can read published events" on public.events
for select to anon, authenticated using (status = 'published');
create policy "Public can read images of published events" on public.event_images
for select to anon, authenticated using (
  exists (select 1 from public.events where events.id = event_images.event_id and events.status = 'published')
);
create policy "Public can submit quotations" on public.quotations
for insert to anon, authenticated with check (status = 'received');
create policy "Public can submit pending reviews" on public.reviews
for insert to anon, authenticated with check (status = 'pending');

insert into storage.buckets (id, name, public)
values ('event-gallery', 'event-gallery', true)
on conflict (id) do update set public = excluded.public;
