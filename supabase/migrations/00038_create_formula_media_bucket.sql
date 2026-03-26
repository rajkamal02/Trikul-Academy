insert into storage.buckets (id, name, public) values ('formula_media', 'formula_media', true)
on conflict (id) do nothing;

-- Set up storage policies
create policy "Formula media is publicly accessible"
  on storage.objects for select
  using ( bucket_id = 'formula_media' );

create policy "Admins can upload formula media"
  on storage.objects for insert
  with check ( bucket_id = 'formula_media' );

create policy "Admins can update formula media"
  on storage.objects for update
  using ( bucket_id = 'formula_media' );

create policy "Admins can delete formula media"
  on storage.objects for delete
  using ( bucket_id = 'formula_media' );
