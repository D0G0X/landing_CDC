-- Prevent duplicate confirmed bookings for the same quote and space.
create unique index if not exists calendar_quote_space_once_idx
  on public.calendar_entries(quotation_id, space_id)
  where quotation_id is not null and space_id is not null and status = 'confirmed';
