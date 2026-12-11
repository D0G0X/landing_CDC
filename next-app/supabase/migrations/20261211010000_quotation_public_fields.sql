-- Las solicitudes públicas reciben estado y marcas de tiempo por defecto.
-- El equipo administra las notas mediante el cliente privado del servidor.
revoke insert on public.quotations from public, anon, authenticated;
grant insert (id, full_name, email, phone, organization, event_type,
              event_date, estimated_attendees, description)
on public.quotations to anon, authenticated;
