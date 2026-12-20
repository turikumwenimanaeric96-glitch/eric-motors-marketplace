-- ERIC MOTORS & AUTO PARTS — Supabase production foundation
-- Run in Supabase SQL Editor. Review policies before launch.
create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  phone text not null default '',
  country text not null default '',
  role text not null default 'buyer' check (role in ('buyer','seller','admin')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.listings (
  id uuid primary key default gen_random_uuid(),
  seller_id uuid not null references public.profiles(id) on delete cascade,
  title text not null check (char_length(title) between 5 and 120),
  category text not null check (category in ('vehicle','part','machinery','accessory','rental')),
  make text not null default '',
  model text not null default '',
  year integer check (year is null or year between 1950 and 2035),
  price numeric(14,2),
  currency text not null default 'USD' check (currency in ('USD','RWF','CDF','KES','UGX','TZS','BIF','ZMW','ZAR','EUR')),
  price_note text not null default '',
  condition text not null default 'unspecified' check (condition in ('new','used','refurbished','unspecified')),
  mileage_km integer check (mileage_km is null or mileage_km >= 0),
  location text not null default '',
  description text not null default '',
  seller_phone text not null default '',
  image_urls text[] not null default '{}',
  source text not null default 'marketplace' check (source in ('marketplace','eric_motors','beforward_reference')),
  external_url text,
  status text not null default 'pending' check (status in ('pending','approved','rejected','sold','archived')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists listings_public_search_idx on public.listings(status, category, created_at desc);
create index if not exists listings_seller_idx on public.listings(seller_id, created_at desc);

create table if not exists public.enquiries (
  id uuid primary key default gen_random_uuid(),
  listing_id uuid references public.listings(id) on delete set null,
  buyer_id uuid references public.profiles(id) on delete set null,
  buyer_name text not null,
  buyer_phone text not null,
  message text not null,
  created_at timestamptz not null default now()
);

create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end; $$;

drop trigger if exists profiles_updated_at on public.profiles;
create trigger profiles_updated_at before update on public.profiles for each row execute function public.set_updated_at();
drop trigger if exists listings_updated_at on public.listings;
create trigger listings_updated_at before update on public.listings for each row execute function public.set_updated_at();

-- Automatically create a buyer profile on signup. Users cannot choose their own role.
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, full_name, phone, country, role)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name',''),
    coalesce(new.raw_user_meta_data ->> 'phone',''),
    coalesce(new.raw_user_meta_data ->> 'country',''),
    'buyer'
  ) on conflict (id) do nothing;
  return new;
end; $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users for each row execute procedure public.handle_new_user();

alter table public.profiles enable row level security;
alter table public.listings enable row level security;
alter table public.enquiries enable row level security;

-- Helper checks current user's role without exposing profile rows.
create or replace function public.current_user_role()
returns text language sql stable security definer set search_path = '' as $$
  select role from public.profiles where id = (select auth.uid());
$$;

-- Profiles: users read/update only their own basic profile. Role is not editable via client policy;
-- promote trusted admins/sellers only from the Supabase SQL editor after verification.
drop policy if exists "profile read own" on public.profiles;
create policy "profile read own" on public.profiles for select to authenticated using (id = (select auth.uid()) or public.current_user_role() = 'admin');
drop policy if exists "profile update own basic" on public.profiles;
create policy "profile update own basic" on public.profiles for update to authenticated using (id = (select auth.uid())) with check (id = (select auth.uid()) and role = 'buyer');

-- Public visitors see approved listings only. Sellers manage their own listings; admins moderate all.
drop policy if exists "public read approved listings" on public.listings;
create policy "public read approved listings" on public.listings for select to anon, authenticated using (status = 'approved' or seller_id = (select auth.uid()) or public.current_user_role() = 'admin');
drop policy if exists "seller create listing" on public.listings;
create policy "seller create listing" on public.listings for insert to authenticated with check (seller_id = (select auth.uid()) and status = 'pending' and public.current_user_role() in ('seller','admin'));
drop policy if exists "seller update own pending listing" on public.listings;
create policy "seller update own pending listing" on public.listings for update to authenticated using (seller_id = (select auth.uid()) and status in ('pending','rejected')) with check (seller_id = (select auth.uid()) and status in ('pending','rejected'));
drop policy if exists "admin manage listings" on public.listings;
create policy "admin manage listings" on public.listings for all to authenticated using (public.current_user_role() = 'admin') with check (public.current_user_role() = 'admin');

-- Enquiries: anyone can send an enquiry; only admin can read all. (Do not expose buyer contact details publicly.)
drop policy if exists "public create enquiry" on public.enquiries;
create policy "public create enquiry" on public.enquiries for insert to anon, authenticated with check (char_length(buyer_name) between 2 and 100 and char_length(buyer_phone) between 7 and 30 and char_length(message) between 5 and 2000);
drop policy if exists "buyer read own enquiries" on public.enquiries;
create policy "buyer read own enquiries" on public.enquiries for select to authenticated using (buyer_id = (select auth.uid()) or public.current_user_role() = 'admin');

-- Create a public bucket for listing photos. Keep uploads constrained to each user's folder.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('listing-images','listing-images',true,5242880,array['image/jpeg','image/png','image/webp'])
on conflict (id) do nothing;

drop policy if exists "public view listing images" on storage.objects;
create policy "public view listing images" on storage.objects for select to anon, authenticated using (bucket_id = 'listing-images');
drop policy if exists "seller upload own listing images" on storage.objects;
create policy "seller upload own listing images" on storage.objects for insert to authenticated with check (bucket_id = 'listing-images' and (storage.foldername(name))[1] = (select auth.uid())::text);
drop policy if exists "seller update own listing images" on storage.objects;
create policy "seller update own listing images" on storage.objects for update to authenticated using (bucket_id = 'listing-images' and (storage.foldername(name))[1] = (select auth.uid())::text) with check (bucket_id = 'listing-images' and (storage.foldername(name))[1] = (select auth.uid())::text);
drop policy if exists "seller delete own listing images" on storage.objects;
create policy "seller delete own listing images" on storage.objects for delete to authenticated using (bucket_id = 'listing-images' and (storage.foldername(name))[1] = (select auth.uid())::text);

-- After a trusted seller has registered, run manually:
-- update public.profiles set role = 'seller' where id = 'AUTH_USER_UUID';
-- To promote the site owner to admin, verify the UUID first, then:
-- update public.profiles set role = 'admin' where id = 'OWNER_AUTH_USER_UUID';
