-- Display order of products: 1, 2, 3 ... (set by drag and drop in /admin).
-- Run in the Supabase dashboard: SQL Editor -> New query -> paste -> Run.

alter table public.products add column if not exists sort_order integer not null default 0;

-- Number the existing products in their current (id) order.
with ranked as (
  select id, row_number() over (order by id) as pos from public.products
)
update public.products p set sort_order = ranked.pos from ranked where p.id = ranked.id;

-- A new product goes to the end of the list.
create or replace function public.products_assign_sort_order() returns trigger
language plpgsql security definer set search_path = public
as $$
begin
  select coalesce(max(sort_order), 0) + 1 into new.sort_order from public.products;
  return new;
end;
$$;

drop trigger if exists products_assign_sort_order on public.products;
create trigger products_assign_sort_order before insert on public.products
  for each row execute function public.products_assign_sort_order();

-- Make the API pick up the new column straight away.
notify pgrst, 'reload schema';
