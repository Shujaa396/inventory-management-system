-- InventoryHub: persistent, per-user inventory with PostgreSQL row-level security.
create table if not exists public.inventory_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null check (char_length(trim(name)) between 1 and 80),
  sku text check (sku is null or char_length(sku) <= 32),
  category text not null check (char_length(trim(category)) between 1 and 40),
  price numeric(12,2) not null check (price >= 0),
  quantity integer not null check (quantity >= 0),
  threshold integer not null default 5 check (threshold >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint inventory_items_user_sku_unique unique (user_id, sku)
);

create index if not exists inventory_items_user_id_idx
  on public.inventory_items(user_id);
create index if not exists inventory_items_user_category_idx
  on public.inventory_items(user_id, category);

create or replace function public.set_inventory_item_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists inventory_items_updated_at on public.inventory_items;
create trigger inventory_items_updated_at
before update on public.inventory_items
for each row execute function public.set_inventory_item_updated_at();

alter table public.inventory_items enable row level security;

drop policy if exists "Users can read their own inventory" on public.inventory_items;
create policy "Users can read their own inventory"
on public.inventory_items for select
to authenticated
using (auth.uid() = user_id);

drop policy if exists "Users can create their own inventory" on public.inventory_items;
create policy "Users can create their own inventory"
on public.inventory_items for insert
to authenticated
with check (auth.uid() = user_id);

drop policy if exists "Users can update their own inventory" on public.inventory_items;
create policy "Users can update their own inventory"
on public.inventory_items for update
to authenticated
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

drop policy if exists "Users can delete their own inventory" on public.inventory_items;
create policy "Users can delete their own inventory"
on public.inventory_items for delete
to authenticated
using (auth.uid() = user_id);

revoke all on public.inventory_items from anon;
grant select, insert, update, delete on public.inventory_items to authenticated;
