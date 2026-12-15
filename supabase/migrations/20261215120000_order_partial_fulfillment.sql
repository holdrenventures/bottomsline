-- Orders Desk: allow a partial-fulfillment status and an internal note.
-- NOT APPLIED. Run this in the Supabase SQL editor after the admin change
-- is merged. It does not change existing rows.
--
-- orders_fulfillment_status_check currently allows:
--   unfulfilled, processing, shipped, delivered, cancelled

begin;

alter table public.orders drop constraint orders_fulfillment_status_check;

alter table public.orders
  add constraint orders_fulfillment_status_check
  check (
    fulfillment_status in (
      'unfulfilled',
      'processing',
      'shipped',
      'delivered',
      'cancelled',
      'partially_fulfilled'
    )
  );

alter table public.orders
  add column if not exists notes text;

comment on column public.orders.notes is
  'Optional internal note entered on the private Orders Desk. Not shown to the customer.';

notify pgrst, 'reload schema';

commit;
