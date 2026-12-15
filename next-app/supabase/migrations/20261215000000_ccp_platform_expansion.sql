-- CCP platform expansion: spaces, catalogue, visits, quote details and operations calendar.
-- Additive only: preserves the existing events, quotations, reviews and admin data.
begin;

create table if not exists public.spaces (
  id uuid primary key default gen_random_uuid(),
  name text not null check (length(trim(name)) between 1 and 160),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  summary text not null default '',
  description text not null default '',
  status text not null default 'draft' check (status in ('draft','published','hidden')),
  cover_storage_path text,
  area_sqm numeric(9,2) check (area_sqm is null or area_sqm > 0),
  dimensions text,
  technical_features text[] not null default '{}',
  equipment text[] not null default '{}',
  plan_storage_path text,
  plan_mime_type text,
  display_order integer not null default 0 check (display_order >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists spaces_status_order_idx on public.spaces(status, display_order, name);
drop trigger if exists spaces_set_updated_at on public.spaces;
create trigger spaces_set_updated_at before update on public.spaces
for each row execute function public.set_updated_at();

create table if not exists public.space_images (
  id uuid primary key default gen_random_uuid(),
  space_id uuid not null references public.spaces(id) on delete cascade,
  storage_path text not null unique,
  alt_text text not null check (length(trim(alt_text)) between 1 and 300),
  is_cover boolean not null default false,
  display_order integer not null default 0 check (display_order >= 0),
  created_at timestamptz not null default now()
);
create index if not exists space_images_order_idx on public.space_images(space_id, display_order);
create unique index if not exists space_images_one_cover_idx on public.space_images(space_id) where is_cover;

create table if not exists public.space_capacities (
  id uuid primary key default gen_random_uuid(),
  space_id uuid not null references public.spaces(id) on delete cascade,
  setup_type text not null check (length(trim(setup_type)) between 1 and 100),
  capacity integer check (capacity is null or capacity > 0),
  is_verified boolean not null default false,
  source_note text,
  unique(space_id, setup_type)
);

create table if not exists public.space_documents (
  id uuid primary key default gen_random_uuid(),
  space_id uuid not null references public.spaces(id) on delete cascade,
  title text not null check (length(trim(title)) between 1 and 180),
  storage_path text not null unique,
  mime_type text not null,
  document_kind text not null default 'technical_sheet' check (document_kind in ('technical_sheet','plan','other')),
  is_public boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.event_types (
  id uuid primary key default gen_random_uuid(),
  name text not null unique check (length(trim(name)) between 1 and 120),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  description text not null default '',
  status text not null default 'draft' check (status in ('draft','published','hidden')),
  display_order integer not null default 0 check (display_order >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.services (
  id uuid primary key default gen_random_uuid(),
  name text not null unique check (length(trim(name)) between 1 and 160),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  description text not null default '',
  image_storage_path text,
  status text not null default 'draft' check (status in ('draft','published','hidden')),
  display_order integer not null default 0 check (display_order >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists services_status_order_idx on public.services(status, display_order, name);

alter table public.events add column if not exists event_end_date date;
alter table public.events add column if not exists is_confirmed boolean not null default false;
alter table public.events add column if not exists public_visibility text not null default 'public';
alter table public.events add column if not exists event_type_id uuid references public.event_types(id) on delete set null;
alter table public.events add column if not exists verification_note text;
alter table public.events alter column location set default 'Centro de Convenciones del Pacífico · Manta';
update public.events set location = 'Centro de Convenciones del Pacífico · Manta' where location = 'Centro de Convenciones ULEAM · Manta';
do $$ begin
  if not exists (select 1 from pg_constraint where conname = 'events_public_visibility_check') then
    alter table public.events add constraint events_public_visibility_check check (public_visibility in ('public','private'));
  end if;
  if not exists (select 1 from pg_constraint where conname = 'events_date_range_check') then
    alter table public.events add constraint events_date_range_check check (event_end_date is null or event_date is null or event_end_date >= event_date);
  end if;
end $$;
create index if not exists events_public_calendar_idx on public.events(event_date, start_time) where status = 'published' and public_visibility = 'public' and is_confirmed;

create table if not exists public.event_spaces (
  event_id uuid not null references public.events(id) on delete cascade,
  space_id uuid not null references public.spaces(id) on delete restrict,
  primary key(event_id, space_id)
);

alter table public.quotations add column if not exists setup_date date;
alter table public.quotations add column if not exists event_end_date date;
alter table public.quotations add column if not exists teardown_date date;
alter table public.quotations add column if not exists setup_time time;
alter table public.quotations add column if not exists event_start_time time;
alter table public.quotations add column if not exists event_end_time time;
alter table public.quotations add column if not exists teardown_time time;
alter table public.quotations add column if not exists special_requirements text not null default '';
alter table public.quotations add column if not exists tracking_reference text;
alter table public.quotations add column if not exists idempotency_key text;
update public.quotations set tracking_reference = 'CCP-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 10)) where tracking_reference is null;
alter table public.quotations alter column tracking_reference set default ('CCP-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 10)));
alter table public.quotations alter column tracking_reference set not null;
create unique index if not exists quotations_tracking_reference_idx on public.quotations(tracking_reference);
create unique index if not exists quotations_idempotency_key_idx on public.quotations(idempotency_key) where idempotency_key is not null;
do $$ begin
  if not exists (select 1 from pg_constraint where conname = 'quotations_chronology_check') then
    alter table public.quotations add constraint quotations_chronology_check check (
      (event_end_date is null or event_date is null or event_end_date >= event_date)
      and (setup_date is null or event_date is null or setup_date <= event_date)
      and (teardown_date is null or event_end_date is null or teardown_date >= event_end_date)
    );
  end if;
end $$;

create table if not exists public.quotation_spaces (
  quotation_id uuid not null references public.quotations(id) on delete cascade,
  space_id uuid not null references public.spaces(id) on delete restrict,
  primary key(quotation_id, space_id)
);
create table if not exists public.quotation_services (
  quotation_id uuid not null references public.quotations(id) on delete cascade,
  service_id uuid not null references public.services(id) on delete restrict,
  primary key(quotation_id, service_id)
);
create table if not exists public.quotation_status_history (
  id uuid primary key default gen_random_uuid(),
  quotation_id uuid not null references public.quotations(id) on delete cascade,
  from_status text,
  to_status text not null check (to_status in ('received','reviewing','quoted','accepted','rejected','closed')),
  note text,
  changed_by text,
  created_at timestamptz not null default now()
);
create index if not exists quotation_history_order_idx on public.quotation_status_history(quotation_id, created_at desc);

alter table public.reviews add column if not exists verification_status text not null default 'unverified';
alter table public.reviews add column if not exists verification_note text;
do $$ begin
  if not exists (select 1 from pg_constraint where conname = 'reviews_verification_status_check') then
    alter table public.reviews add constraint reviews_verification_status_check check (verification_status in ('unverified','verified'));
  end if;
end $$;
create index if not exists reviews_public_verified_idx on public.reviews(status, verification_status, created_at desc);
drop policy if exists "Public can read approved reviews" on public.reviews;

create table if not exists public.visit_requests (
  id uuid primary key default gen_random_uuid(),
  tracking_reference text not null unique default ('VIS-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 10))),
  full_name text not null check (length(trim(full_name)) between 1 and 160),
  organization text,
  email text not null check (length(trim(email)) between 3 and 254),
  phone text not null check (length(trim(phone)) between 6 and 40),
  visit_type text not null check (visit_type in ('technical','commercial','institutional','other')),
  preferred_date date,
  estimated_visitors integer check (estimated_visitors is null or estimated_visitors > 0),
  notes text not null default '',
  status text not null default 'received' check (status in ('received','reviewing','coordinating','confirmed','cancelled','closed')),
  admin_notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.visit_requests add column if not exists idempotency_key text;
create unique index if not exists visit_requests_idempotency_key_idx on public.visit_requests(idempotency_key) where idempotency_key is not null;
create index if not exists visit_requests_status_created_idx on public.visit_requests(status, created_at desc);
drop trigger if exists visit_requests_set_updated_at on public.visit_requests;
create trigger visit_requests_set_updated_at before update on public.visit_requests
for each row execute function public.set_updated_at();

create table if not exists public.public_request_rate_limits (
  form_type text not null check (form_type in ('quotation','visit')),
  key_hash text not null check (key_hash ~ '^[0-9a-f]{64}$'),
  last_submitted_at timestamptz not null default now(),
  primary key(form_type,key_hash)
);
alter table public.public_request_rate_limits enable row level security;
revoke all on public.public_request_rate_limits from public, anon, authenticated;
grant select, insert, update on public.public_request_rate_limits to service_role;
create or replace function public.enforce_public_request_cooldown(p_form_type text,p_key_hash text)
returns void language plpgsql security definer set search_path = '' as $$
declare accepted boolean;
begin
  if p_form_type not in ('quotation','visit') or p_key_hash !~ '^[0-9a-f]{64}$' then raise exception 'invalid_rate_limit_key'; end if;
  insert into public.public_request_rate_limits(form_type,key_hash) values(p_form_type,p_key_hash)
  on conflict (form_type,key_hash) do update set last_submitted_at = now()
  where public.public_request_rate_limits.last_submitted_at < now() - interval '60 seconds'
  returning true into accepted;
  if accepted is distinct from true then raise exception 'request_rate_limited'; end if;
end;
$$;
revoke all on function public.enforce_public_request_cooldown(text,text) from public,anon,authenticated;
grant execute on function public.enforce_public_request_cooldown(text,text) to service_role;

create or replace function public.create_visit_request(p_payload jsonb)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare created public.visit_requests%rowtype; existing public.visit_requests%rowtype;
begin
  if nullif(trim(p_payload->>'idempotencyKey'), '') is not null then
    select * into existing from public.visit_requests where idempotency_key = trim(p_payload->>'idempotencyKey');
    if existing.id is not null then return jsonb_build_object('id', existing.id, 'trackingReference', existing.tracking_reference); end if;
  end if;
  perform public.enforce_public_request_cooldown('visit', p_payload->>'emailHash');
  insert into public.visit_requests(full_name,organization,email,phone,visit_type,preferred_date,estimated_visitors,notes,idempotency_key)
  values (
    trim(p_payload->>'fullName'), nullif(trim(p_payload->>'organization'), ''), trim(p_payload->>'email'), trim(p_payload->>'phone'),
    p_payload->>'visitType', nullif(p_payload->>'preferredDate','')::date, nullif(p_payload->>'estimatedVisitors','')::integer,
    coalesce(trim(p_payload->>'notes'), ''), nullif(trim(p_payload->>'idempotencyKey'), '')
  ) on conflict (idempotency_key) where idempotency_key is not null do nothing
  returning * into created;
  if created.id is null then
    select * into existing from public.visit_requests where idempotency_key = nullif(trim(p_payload->>'idempotencyKey'), '');
    return jsonb_build_object('id', existing.id, 'trackingReference', existing.tracking_reference);
  end if;
  return jsonb_build_object('id', created.id, 'trackingReference', created.tracking_reference);
end;
$$;
revoke all on function public.create_visit_request(jsonb) from public, anon, authenticated;
grant execute on function public.create_visit_request(jsonb) to service_role;

create table if not exists public.calendar_entries (
  id uuid primary key default gen_random_uuid(),
  space_id uuid references public.spaces(id) on delete restrict,
  event_id uuid references public.events(id) on delete set null,
  quotation_id uuid references public.quotations(id) on delete set null,
  entry_type text not null check (entry_type in ('event','reservation','setup','teardown','block','maintenance','other')),
  status text not null default 'confirmed' check (status in ('tentative','confirmed','cancelled')),
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  is_public boolean not null default false,
  title text not null check (length(trim(title)) between 1 and 180),
  notes text,
  created_by text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (ends_at > starts_at)
);
create index if not exists calendar_entries_space_range_idx on public.calendar_entries(space_id, starts_at, ends_at) where status <> 'cancelled';
create index if not exists calendar_entries_public_idx on public.calendar_entries(starts_at) where is_public and status = 'confirmed';
drop trigger if exists calendar_entries_set_updated_at on public.calendar_entries;
create trigger calendar_entries_set_updated_at before update on public.calendar_entries
for each row execute function public.set_updated_at();

create or replace function public.create_quotation_request(p_payload jsonb)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  created public.quotations%rowtype;
  existing public.quotations%rowtype;
  selected_id text;
begin
  if nullif(trim(p_payload->>'idempotencyKey'), '') is not null then
    select * into existing from public.quotations where idempotency_key = trim(p_payload->>'idempotencyKey');
    if existing.id is not null then return jsonb_build_object('id', existing.id, 'trackingReference', existing.tracking_reference); end if;
  end if;
  perform public.enforce_public_request_cooldown('quotation', p_payload->>'emailHash');
  insert into public.quotations (
    full_name, email, phone, organization, event_type, event_date, event_end_date,
    setup_date, teardown_date, setup_time, event_start_time, event_end_time, teardown_time,
    estimated_attendees, description, special_requirements, idempotency_key
  ) values (
    trim(p_payload->>'fullName'), trim(p_payload->>'email'), trim(p_payload->>'phone'),
    nullif(trim(p_payload->>'organization'), ''), trim(p_payload->>'eventType'),
    nullif(p_payload->>'eventDate','')::date, nullif(p_payload->>'eventEndDate','')::date,
    nullif(p_payload->>'setupDate','')::date, nullif(p_payload->>'teardownDate','')::date,
    nullif(p_payload->>'setupTime','')::time, nullif(p_payload->>'eventStartTime','')::time,
    nullif(p_payload->>'eventEndTime','')::time, nullif(p_payload->>'teardownTime','')::time,
    nullif(p_payload->>'estimatedAttendees','')::integer,
    coalesce(nullif(trim(p_payload->>'description'), ''), 'Solicitud web'),
    coalesce(trim(p_payload->>'specialRequirements'), ''), nullif(trim(p_payload->>'idempotencyKey'), '')
  ) on conflict (idempotency_key) where idempotency_key is not null do nothing
  returning * into created;

  if created.id is null then
    select * into existing from public.quotations where idempotency_key = nullif(trim(p_payload->>'idempotencyKey'), '');
    return jsonb_build_object('id', existing.id, 'trackingReference', existing.tracking_reference);
  end if;

  for selected_id in select distinct items.value from jsonb_array_elements_text(coalesce(p_payload->'spaceIds', '[]'::jsonb)) as items(value) loop
    insert into public.quotation_spaces(quotation_id, space_id) values (created.id, selected_id::uuid);
  end loop;
  for selected_id in select distinct items.value from jsonb_array_elements_text(coalesce(p_payload->'serviceIds', '[]'::jsonb)) as items(value) loop
    insert into public.quotation_services(quotation_id, service_id) values (created.id, selected_id::uuid);
  end loop;
  insert into public.quotation_status_history(quotation_id, from_status, to_status, note)
    values (created.id, null, 'received', 'Solicitud recibida por el formulario público.');
  return jsonb_build_object('id', created.id, 'trackingReference', created.tracking_reference);
end;
$$;
revoke all on function public.create_quotation_request(jsonb) from public, anon, authenticated;
grant execute on function public.create_quotation_request(jsonb) to service_role;

create or replace function public.create_calendar_entry_checked(
  p_space_id uuid, p_entry_type text, p_starts_at timestamptz, p_ends_at timestamptz,
  p_title text, p_event_id uuid default null, p_quotation_id uuid default null,
  p_notes text default null, p_created_by text default null
) returns uuid language plpgsql security definer set search_path = '' as $$
declare created_id uuid;
begin
  if p_ends_at <= p_starts_at then raise exception 'invalid_calendar_range'; end if;
  if p_space_id is not null then
    perform pg_advisory_xact_lock(hashtext(p_space_id::text));
    if exists (
      select 1 from public.calendar_entries c
      where c.space_id = p_space_id and c.status = 'confirmed'
        and c.starts_at < p_ends_at and c.ends_at > p_starts_at
    ) then raise exception 'space_unavailable'; end if;
  end if;
  insert into public.calendar_entries(space_id,event_id,quotation_id,entry_type,status,starts_at,ends_at,title,notes,created_by)
    values(p_space_id,p_event_id,p_quotation_id,p_entry_type,'confirmed',p_starts_at,p_ends_at,trim(p_title),p_notes,p_created_by)
    returning id into created_id;
  return created_id;
end;
$$;
revoke all on function public.create_calendar_entry_checked(uuid,text,timestamptz,timestamptz,text,uuid,uuid,text,text) from public, anon, authenticated;
grant execute on function public.create_calendar_entry_checked(uuid,text,timestamptz,timestamptz,text,uuid,uuid,text,text) to service_role;

create or replace function public.update_quotation_workflow(
  p_id uuid, p_expected_updated_at timestamptz, p_status text, p_notes text, p_changed_by text
) returns boolean language plpgsql security definer set search_path = '' as $$
declare previous_status text;
begin
  if p_status not in ('received','reviewing','quoted','accepted','rejected','closed') then raise exception 'invalid_quotation_status'; end if;
  select status into previous_status from public.quotations where id = p_id and updated_at = p_expected_updated_at for update;
  if previous_status is null then return false; end if;
  update public.quotations set status = p_status, admin_notes = nullif(trim(p_notes), '') where id = p_id;
  if previous_status <> p_status then
    insert into public.quotation_status_history(quotation_id,from_status,to_status,note,changed_by)
    values(p_id,previous_status,p_status,nullif(trim(p_notes), ''),p_changed_by);
  end if;
  return true;
end;
$$;
revoke all on function public.update_quotation_workflow(uuid,timestamptz,text,text,text) from public, anon, authenticated;
grant execute on function public.update_quotation_workflow(uuid,timestamptz,text,text,text) to service_role;

insert into storage.buckets(id,name,public) values ('space-gallery','space-gallery',false)
on conflict (id) do nothing;

alter table public.spaces enable row level security;
alter table public.space_images enable row level security;
alter table public.space_capacities enable row level security;
alter table public.space_documents enable row level security;
alter table public.event_types enable row level security;
alter table public.services enable row level security;
alter table public.event_spaces enable row level security;
alter table public.quotation_spaces enable row level security;
alter table public.quotation_services enable row level security;
alter table public.quotation_status_history enable row level security;
alter table public.visit_requests enable row level security;
alter table public.calendar_entries enable row level security;

create policy "Public can read published spaces" on public.spaces for select to anon, authenticated using (status = 'published');
create policy "Public can read images of published spaces" on public.space_images for select to anon, authenticated using (
  exists (select 1 from public.spaces where spaces.id = space_images.space_id and spaces.status = 'published')
);
create policy "Public can read verified capacities of published spaces" on public.space_capacities for select to anon, authenticated using (
  is_verified and exists (select 1 from public.spaces where spaces.id = space_capacities.space_id and spaces.status = 'published')
);
create policy "Public can read public documents of published spaces" on public.space_documents for select to anon, authenticated using (
  is_public and exists (select 1 from public.spaces where spaces.id = space_documents.space_id and spaces.status = 'published')
);
create policy "Public can read published services" on public.services for select to anon, authenticated using (status = 'published');
create policy "Public can read published event types" on public.event_types for select to anon, authenticated using (status = 'published');
create policy "Public can read public event spaces" on public.event_spaces for select to anon, authenticated using (
  exists (select 1 from public.events where events.id = event_spaces.event_id and events.status = 'published' and events.public_visibility = 'public')
);
create policy "Public can read approved verified reviews" on public.reviews for select to anon, authenticated using (status = 'approved' and verification_status = 'verified');
create policy "Public can read confirmed public calendar entries" on public.calendar_entries for select to anon, authenticated using (is_public and status = 'confirmed');

grant select on public.spaces, public.space_images, public.space_capacities, public.services, public.event_types, public.event_spaces to anon, authenticated;
grant select on public.quotations, public.quotation_spaces, public.quotation_services, public.quotation_status_history, public.visit_requests, public.calendar_entries to service_role;
grant select, insert, update, delete on public.spaces, public.space_images, public.space_capacities, public.space_documents, public.services, public.event_types, public.event_spaces, public.quotation_spaces, public.quotation_services, public.quotation_status_history, public.visit_requests, public.calendar_entries to service_role;

-- Keep all newly-created operational records private. Public requests are submitted through the Nest API.
revoke all on public.visit_requests, public.calendar_entries, public.quotation_status_history, public.quotation_spaces, public.quotation_services from public, anon, authenticated;
revoke all on public.spaces, public.space_images, public.space_capacities, public.space_documents, public.services, public.event_types, public.event_spaces from public, anon, authenticated;
grant select on public.spaces, public.space_images, public.space_capacities, public.services, public.event_types, public.event_spaces to anon, authenticated;

commit;
