begin;

create function public.change_event_status(p_event_id uuid, p_new_status text)
returns text
language plpgsql
security invoker
set search_path = ''
as $$
declare
  current_event public.events%rowtype;
begin
  select * into current_event from public.events where id = p_event_id for update;
  if current_event.id is null then
    return 'not_found';
  end if;

  if p_new_status = 'published' and current_event.status in ('draft', 'hidden') then
    if trim(current_event.title) = '' or trim(current_event.description) = '' or trim(current_event.location) = '' then
      return 'incomplete';
    end if;
    if not exists (select 1 from public.event_images where event_id = p_event_id and is_cover) then
      return 'missing_cover';
    end if;
  elsif p_new_status = 'hidden' and current_event.status = 'published' then
    null;
  elsif p_new_status in ('published', 'hidden') and p_new_status = current_event.status then
    return 'updated';
  else
    return 'invalid_transition';
  end if;

  update public.events set status = p_new_status where id = p_event_id;
  return 'updated';
end;
$$;

revoke all on function public.change_event_status(uuid, text) from public, anon, authenticated;
grant execute on function public.change_event_status(uuid, text) to service_role;

commit;
