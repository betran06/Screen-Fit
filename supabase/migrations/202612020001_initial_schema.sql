create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  role text not null default 'member' check (role in ('member', 'admin')),
  created_at timestamptz not null default now()
);

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, role) values (new.id, 'member') on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
for each row execute procedure public.handle_new_user();

create table if not exists public.products (
  id text primary key,
  type text not null check (type in ('videowall', 'videotron')),
  name text not null,
  module_width_mm numeric not null check (module_width_mm > 0),
  module_height_mm numeric not null check (module_height_mm > 0),
  bezel_mm numeric,
  pixel_pitch_mm numeric,
  module_resolution jsonb not null,
  weight_kg numeric not null default 0,
  power_w numeric not null default 0,
  image_url text,
  updated_at timestamptz not null default now()
);

create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  client text,
  project_data jsonb not null,
  photo_path text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;
alter table public.products enable row level security;
alter table public.projects enable row level security;

create policy "Users can read their profile" on public.profiles for select to authenticated using (id = auth.uid());
create policy "Authenticated users can read products" on public.products for select to authenticated using (true);
create policy "Admins can insert products" on public.products for insert to authenticated with check (exists (select 1 from public.profiles where id = auth.uid() and role = 'admin'));
create policy "Admins can update products" on public.products for update to authenticated using (exists (select 1 from public.profiles where id = auth.uid() and role = 'admin')) with check (exists (select 1 from public.profiles where id = auth.uid() and role = 'admin'));
create policy "Admins can delete products" on public.products for delete to authenticated using (exists (select 1 from public.profiles where id = auth.uid() and role = 'admin'));
create policy "Users can read own projects" on public.projects for select to authenticated using (user_id = auth.uid());
create policy "Users can create own projects" on public.projects for insert to authenticated with check (user_id = auth.uid());
create policy "Users can update own projects" on public.projects for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "Users can delete own projects" on public.projects for delete to authenticated using (user_id = auth.uid());

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('project-photos', 'project-photos', false, 20971520, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update set public = false;

create policy "Users access own project photos" on storage.objects for select to authenticated using (bucket_id = 'project-photos' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "Users upload own project photos" on storage.objects for insert to authenticated with check (bucket_id = 'project-photos' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "Users update own project photos" on storage.objects for update to authenticated using (bucket_id = 'project-photos' and (storage.foldername(name))[1] = auth.uid()::text) with check (bucket_id = 'project-photos' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "Users delete own project photos" on storage.objects for delete to authenticated using (bucket_id = 'project-photos' and (storage.foldername(name))[1] = auth.uid()::text);

-- After promoting an administrator in SQL Editor, seed/update products through the admin UI.
-- Example: update public.profiles set role = 'admin' where id = '<auth-user-uuid>';
insert into public.products (id, type, name, module_width_mm, module_height_mm, bezel_mm, pixel_pitch_mm, module_resolution, weight_kg, power_w)
values
(''placeholder-lcd-55'', ''videowall'', ''LCD Videowall 55 inci (placeholder)'', 1210, 681, 3.5, null, ''{"w":1920,"h":1080}''::jsonb, 18, 220),
(''placeholder-led-500'', ''videotron'', ''LED Cabinet 500 x 500 mm (placeholder)'', 500, 500, null, 2.5, ''{"w":200,"h":200}''::jsonb, 7.5, 350)
on conflict (id) do nothing;