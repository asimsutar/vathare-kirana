-- Run once in Supabase SQL Editor (after the original setup SQL).
-- 1) Live updates between devices
alter publication supabase_realtime add table customers, customer_txns, suppliers, supplier_txns, stock_items, daily_sales;
-- 2) Safe stock changes: two people tapping + or - at once always both count
create or replace function change_stock(item_id uuid, delta numeric) returns stock_items language sql as $$
 update stock_items set qty = greatest(0, qty + delta) where id = item_id and deleted_at is null returning *;
$$;
revoke execute on function change_stock(uuid, numeric) from public, anon;
grant execute on function change_stock(uuid, numeric) to authenticated;
