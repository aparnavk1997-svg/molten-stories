-- Out-of-stock products: products marked "disabled" are now shown in the shop as "Out of stock" instead of being hidden.
-- Run in the Supabase dashboard: SQL Editor -> New query -> paste -> Run.
-- Visitors can now read every product. Only admins can still add, change or delete them, and the checkout
-- function still refuses to order an out-of-stock product.

drop policy if exists "Public reads enabled products" on public.products;
drop policy if exists "Public reads products" on public.products;
create policy "Public reads products" on public.products
  for select using (true);

notify pgrst, 'reload schema';
