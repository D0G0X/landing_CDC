begin;

update storage.buckets set public = false where id = 'event-gallery';

grant select on public.events, public.event_images to anon, authenticated;
grant select, insert, update on public.events to service_role;
grant select, insert, update, delete on public.event_images to service_role;
grant select on public.admin_users to service_role;

create function public.change_event_gallery(
  p_event_id uuid,
  p_role text,
  p_operation text,
  p_image_id uuid default null,
  p_alt_text text default null,
  p_storage_path text default null,
  p_order uuid[] default null
)
returns text
language plpgsql
security invoker
set search_path = ''
as $$
declare
  event_status text;
  existing_image public.event_images%rowtype;
  gallery_size integer;
begin
  select status into event_status from public.events where id = p_event_id for update;
  if event_status is null or p_role is null or p_role not in ('admin', 'editor')
     or (p_role = 'editor' and event_status <> 'draft') then
    raise exception 'event_not_editable';
  end if;

  if p_operation = 'order' then
    select count(*) into gallery_size from public.event_images where event_id = p_event_id;
    if p_order is null or cardinality(p_order) <> gallery_size or gallery_size <> (
      select count(*) from public.event_images where event_id = p_event_id and id = any(p_order)
    ) then
      raise exception 'gallery_order_changed';
    end if;

    update public.event_images as image
    set display_order = (ordered.position - 1)::integer
    from unnest(p_order) with ordinality as ordered(id, position)
    where image.event_id = p_event_id and image.id = ordered.id;
    return null;
  end if;

  select * into existing_image from public.event_images where event_id = p_event_id and id = p_image_id;

  if p_operation = 'add' then
    if existing_image.id is not null then
      return existing_image.storage_path;
    end if;

    insert into public.event_images (id, event_id, storage_path, alt_text, display_order)
    select p_image_id, p_event_id, p_storage_path, trim(p_alt_text), coalesce(max(display_order) + 1, 0)
    from public.event_images where event_id = p_event_id;
    return p_storage_path;
  end if;

  if existing_image.id is null then
    raise exception 'image_not_found';
  end if;

  case p_operation
    when 'alt' then
      update public.event_images set alt_text = trim(p_alt_text) where id = p_image_id;
    when 'cover' then
      update public.event_images set is_cover = false
        where event_id = p_event_id and is_cover and id <> p_image_id;
      update public.event_images set is_cover = true where id = p_image_id;
    when 'remove' then
      if event_status = 'published' and existing_image.is_cover then
        raise exception 'published_cover_required';
      end if;
      delete from public.event_images where id = p_image_id;
      return existing_image.storage_path;
    else
      raise exception 'invalid_gallery_operation';
  end case;

  return null;
end;
$$;

revoke all on function public.change_event_gallery(uuid, text, text, uuid, text, text, uuid[])
  from public, anon, authenticated;
grant execute on function public.change_event_gallery(uuid, text, text, uuid, text, text, uuid[])
  to service_role;

commit;
