begin;

create extension if not exists pgcrypto with schema extensions;

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text check (char_length(display_name) <= 120),
  avatar_url text check (char_length(avatar_url) <= 2048),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.listings (
  id uuid primary key default gen_random_uuid(),
  seller_id uuid not null references public.profiles (id) on delete cascade,
  title text not null check (char_length(title) between 1 and 90),
  description text not null check (char_length(description) between 1 and 1200),
  category text check (category in ('shirt', 'pants')),
  condition_grade text check (
    condition_grade in ('like_new', 'excellent', 'good', 'fair', 'poor')
  ),
  condition_score smallint check (condition_score between 0 and 100),
  status text not null default 'draft' check (
    status in ('draft', 'published', 'archived')
  ),
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint listings_publication_state check (
    (status = 'published' and published_at is not null)
    or (status <> 'published')
  )
);

create index if not exists listings_public_feed_idx
  on public.listings (published_at desc)
  where status = 'published';
create index if not exists listings_seller_idx
  on public.listings (seller_id, created_at desc);

create table if not exists public.listing_images (
  id uuid primary key default gen_random_uuid(),
  listing_id uuid not null references public.listings (id) on delete cascade,
  storage_path text not null unique check (char_length(storage_path) <= 1024),
  public_url text not null check (char_length(public_url) <= 2048),
  kind text not null check (kind in ('front', 'back', 'label', 'detail')),
  width integer check (width is null or width > 0),
  height integer check (height is null or height > 0),
  sort_order smallint not null default 0 check (sort_order between 0 and 20),
  created_at timestamptz not null default now(),
  unique (listing_id, kind)
);

create index if not exists listing_images_listing_idx
  on public.listing_images (listing_id, sort_order);

create table if not exists public.ai_assessments (
  id uuid primary key default gen_random_uuid(),
  listing_id uuid not null unique references public.listings (id) on delete cascade,
  provider text not null check (provider in ('gemini', 'openai')),
  model text not null check (char_length(model) between 1 and 120),
  payload jsonb not null,
  overall_confidence numeric(4, 3) not null check (
    overall_confidence between 0 and 1
  ),
  authenticity_status text not null default 'not_assessed' check (
    authenticity_status = 'not_assessed'
  ),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists profiles_set_updated_at on public.profiles;
create trigger profiles_set_updated_at
before update on public.profiles
for each row execute function public.set_updated_at();

drop trigger if exists listings_set_updated_at on public.listings;
create trigger listings_set_updated_at
before update on public.listings
for each row execute function public.set_updated_at();

drop trigger if exists ai_assessments_set_updated_at on public.ai_assessments;
create trigger ai_assessments_set_updated_at
before update on public.ai_assessments
for each row execute function public.set_updated_at();

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, display_name, avatar_url)
  values (
    new.id,
    coalesce(
      nullif(new.raw_user_meta_data ->> 'full_name', ''),
      nullif(new.raw_user_meta_data ->> 'name', ''),
      nullif(split_part(new.email, '@', 1), '')
    ),
    coalesce(
      nullif(new.raw_user_meta_data ->> 'avatar_url', ''),
      nullif(new.raw_user_meta_data ->> 'picture', '')
    )
  )
  on conflict (id) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert or update of raw_user_meta_data on auth.users
for each row execute function public.handle_new_user();

insert into public.profiles (id, display_name, avatar_url)
select
  users.id,
  coalesce(
    nullif(users.raw_user_meta_data ->> 'full_name', ''),
    nullif(users.raw_user_meta_data ->> 'name', ''),
    nullif(split_part(users.email, '@', 1), '')
  ),
  coalesce(
    nullif(users.raw_user_meta_data ->> 'avatar_url', ''),
    nullif(users.raw_user_meta_data ->> 'picture', '')
  )
from auth.users as users
on conflict (id) do nothing;

alter table public.profiles enable row level security;
alter table public.listings enable row level security;
alter table public.listing_images enable row level security;
alter table public.ai_assessments enable row level security;

drop policy if exists "profiles_public_read" on public.profiles;
create policy "profiles_public_read"
on public.profiles for select
to anon, authenticated
using (true);

drop policy if exists "profiles_owner_insert" on public.profiles;
create policy "profiles_owner_insert"
on public.profiles for insert
to authenticated
with check ((select auth.uid()) = id);

drop policy if exists "profiles_owner_update" on public.profiles;
create policy "profiles_owner_update"
on public.profiles for update
to authenticated
using ((select auth.uid()) = id)
with check ((select auth.uid()) = id);

drop policy if exists "listings_public_or_owner_read" on public.listings;
create policy "listings_public_or_owner_read"
on public.listings for select
to anon, authenticated
using (status = 'published' or (select auth.uid()) = seller_id);

drop policy if exists "listings_owner_insert" on public.listings;
create policy "listings_owner_insert"
on public.listings for insert
to authenticated
with check ((select auth.uid()) = seller_id);

drop policy if exists "listings_owner_update" on public.listings;
create policy "listings_owner_update"
on public.listings for update
to authenticated
using ((select auth.uid()) = seller_id)
with check ((select auth.uid()) = seller_id);

drop policy if exists "listings_owner_delete" on public.listings;
create policy "listings_owner_delete"
on public.listings for delete
to authenticated
using ((select auth.uid()) = seller_id);

drop policy if exists "listing_images_public_or_owner_read" on public.listing_images;
create policy "listing_images_public_or_owner_read"
on public.listing_images for select
to anon, authenticated
using (
  exists (
    select 1
    from public.listings
    where listings.id = listing_images.listing_id
      and (
        listings.status = 'published'
        or listings.seller_id = (select auth.uid())
      )
  )
);

drop policy if exists "listing_images_owner_insert" on public.listing_images;
create policy "listing_images_owner_insert"
on public.listing_images for insert
to authenticated
with check (
  exists (
    select 1
    from public.listings
    where listings.id = listing_images.listing_id
      and listings.seller_id = (select auth.uid())
  )
);

drop policy if exists "listing_images_owner_update" on public.listing_images;
create policy "listing_images_owner_update"
on public.listing_images for update
to authenticated
using (
  exists (
    select 1
    from public.listings
    where listings.id = listing_images.listing_id
      and listings.seller_id = (select auth.uid())
  )
)
with check (
  exists (
    select 1
    from public.listings
    where listings.id = listing_images.listing_id
      and listings.seller_id = (select auth.uid())
  )
);

drop policy if exists "listing_images_owner_delete" on public.listing_images;
create policy "listing_images_owner_delete"
on public.listing_images for delete
to authenticated
using (
  exists (
    select 1
    from public.listings
    where listings.id = listing_images.listing_id
      and listings.seller_id = (select auth.uid())
  )
);

drop policy if exists "ai_assessments_owner_read" on public.ai_assessments;
drop policy if exists "ai_assessments_public_or_owner_read" on public.ai_assessments;
create policy "ai_assessments_public_or_owner_read"
on public.ai_assessments for select
to anon, authenticated
using (
  exists (
    select 1
    from public.listings
    where listings.id = ai_assessments.listing_id
      and (
        listings.status = 'published'
        or listings.seller_id = (select auth.uid())
      )
  )
);

drop policy if exists "ai_assessments_owner_insert" on public.ai_assessments;
create policy "ai_assessments_owner_insert"
on public.ai_assessments for insert
to authenticated
with check (
  exists (
    select 1
    from public.listings
    where listings.id = ai_assessments.listing_id
      and listings.seller_id = (select auth.uid())
  )
);

drop policy if exists "ai_assessments_owner_update" on public.ai_assessments;
create policy "ai_assessments_owner_update"
on public.ai_assessments for update
to authenticated
using (
  exists (
    select 1
    from public.listings
    where listings.id = ai_assessments.listing_id
      and listings.seller_id = (select auth.uid())
  )
)
with check (
  exists (
    select 1
    from public.listings
    where listings.id = ai_assessments.listing_id
      and listings.seller_id = (select auth.uid())
  )
);

drop policy if exists "ai_assessments_owner_delete" on public.ai_assessments;
create policy "ai_assessments_owner_delete"
on public.ai_assessments for delete
to authenticated
using (
  exists (
    select 1
    from public.listings
    where listings.id = ai_assessments.listing_id
      and listings.seller_id = (select auth.uid())
  )
);

insert into storage.buckets (
  id,
  name,
  public,
  file_size_limit,
  allowed_mime_types
)
values (
  'listing-images',
  'listing-images',
  true,
  10485760,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update
set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "listing_images_storage_public_read" on storage.objects;
create policy "listing_images_storage_public_read"
on storage.objects for select
to anon, authenticated
using (bucket_id = 'listing-images');

drop policy if exists "listing_images_storage_owner_insert" on storage.objects;
create policy "listing_images_storage_owner_insert"
on storage.objects for insert
to authenticated
with check (
  bucket_id = 'listing-images'
  and (storage.foldername(name))[1] = (select auth.uid())::text
);

drop policy if exists "listing_images_storage_owner_update" on storage.objects;
create policy "listing_images_storage_owner_update"
on storage.objects for update
to authenticated
using (
  bucket_id = 'listing-images'
  and (storage.foldername(name))[1] = (select auth.uid())::text
)
with check (
  bucket_id = 'listing-images'
  and (storage.foldername(name))[1] = (select auth.uid())::text
);

drop policy if exists "listing_images_storage_owner_delete" on storage.objects;
create policy "listing_images_storage_owner_delete"
on storage.objects for delete
to authenticated
using (
  bucket_id = 'listing-images'
  and (storage.foldername(name))[1] = (select auth.uid())::text
);

grant usage on schema public to anon, authenticated;
grant select on public.profiles, public.listings, public.listing_images,
  public.ai_assessments
  to anon, authenticated;
grant insert, update, delete on public.profiles, public.listings, public.listing_images
  to authenticated;
grant insert, update, delete on public.ai_assessments
  to authenticated;

commit;
