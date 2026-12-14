-- Acceso público de lectura a reseñas aprobadas y límites de longitud
-- para el envío directo desde la landing (publishable key + RLS).
-- El proyecto de pruebas ya ejecutó el esquema inicial manualmente;
-- aplicar este archivo también desde el SQL Editor de Supabase.
-- Ver docs/BASE_DE_DATOS.md.

create policy "Public can read approved reviews" on public.reviews
for select to anon, authenticated using (status = 'approved');

alter table public.reviews
  add constraint reviews_full_name_length check (length(full_name) <= 100),
  add constraint reviews_comment_length check (length(comment) <= 2000);
