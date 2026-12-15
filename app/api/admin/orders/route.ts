import { isAdminRequest, supabaseAdmin } from '../../../lib/supabase-admin';

export const dynamic = 'force-dynamic';

const fulfillmentStatuses = ['unfulfilled', 'processing', 'shipped', 'delivered', 'cancelled', 'partially_fulfilled'] as const;
type FulfillmentStatus = typeof fulfillmentStatuses[number];

const orderColumns = [
  'id', 'stripe_checkout_session_id', 'stripe_payment_intent_id',
  'customer_email', 'customer_name', 'shipping_address', 'payment_status',
  'fulfillment_status', 'currency', 'subtotal_cents', 'discount_cents',
  'shipping_cents', 'tax_cents', 'total_cents', 'carrier',
  'tracking_number', 'tracking_url', 'fulfilled_at', 'created_at', 'updated_at',
  'printful_draft_id', 'printful_draft_state', 'printful_draft_created_at',
].join(',');
const orderItemsSelect = 'order_items(id,product_name,style,color,garment,size,sku,quantity,unit_price_cents,variant_id,colorway_id)';

function missingNotesColumn(error: unknown) {
  const message = error instanceof Error ? error.message : '';
  return /notes/i.test(message) && /42703|PGRST204|does not exist|schema cache/i.test(message);
}

async function loadOrders() {
  const listed = `orders?select=${encodeURIComponent(`${orderColumns},${orderItemsSelect}`)}&order=created_at.desc&limit=100`;
  try {
    return await supabaseAdmin(`orders?select=${encodeURIComponent(`${orderColumns},notes,${orderItemsSelect}`)}&order=created_at.desc&limit=100`);
  } catch (error) {
    if (!missingNotesColumn(error)) throw error;
    const orders = await supabaseAdmin(listed) as Array<Record<string, unknown>>;
    return orders.map((order) => ({ ...order, notes: null }));
  }
}

function unauthorized() {
  return Response.json({ error: 'Invalid admin token.' }, { status: 401 });
}

function cleanNullable(value: unknown, maxLength: number) {
  if (typeof value !== 'string') return null;
  const trimmed = value.trim();
  if (trimmed.length > maxLength) throw new Error(`Value cannot exceed ${maxLength} characters.`);
  return trimmed || null;
}

function cleanTrackingUrl(value: unknown) {
  const cleaned = cleanNullable(value, 1000);
  if (!cleaned) return null;
  let url: URL;
  try { url = new URL(cleaned); } catch { throw new Error('Tracking URL must be a valid URL.'); }
  if (!['http:', 'https:'].includes(url.protocol)) throw new Error('Tracking URL must use HTTP or HTTPS.');
  return url.toString();
}

function cleanNote(value: unknown) {
  try {
    return cleanNullable(value, 4000);
  } catch {
    throw new Error('Order note cannot exceed 4000 characters.');
  }
}

export async function GET(request: Request) {
  if (!isAdminRequest(request)) return unauthorized();

  try {
    const orders = await loadOrders();
    const mappings = await supabaseAdmin('printful_variant_mappings?select=variant_id,colorway_id,printful_sync_variant_id,printful_name');
    return Response.json({ orders, mappings });
  } catch (error) {
    console.error('Orders Desk load failed:', error instanceof Error ? error.message : error);
    return Response.json({ error: 'Unable to load orders.' }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  if (!isAdminRequest(request)) return unauthorized();

  let fulfillmentStatus: FulfillmentStatus | undefined;
  try {
    const input = await request.json() as {
      id?: string;
      fulfillment_status?: string;
      carrier?: string | null;
      tracking_number?: string | null;
      tracking_url?: string | null;
      notes?: string | null;
    };
    const id = input.id?.trim() ?? '';
    if (!/^[0-9a-f]{8}-[0-9a-f-]{27}$/i.test(id)) throw new Error('A valid order is required.');
    if (!fulfillmentStatuses.includes(input.fulfillment_status as FulfillmentStatus)) {
      throw new Error('Choose a valid fulfillment status.');
    }
    fulfillmentStatus = input.fulfillment_status as FulfillmentStatus;
    const currentRows = await supabaseAdmin(
      `orders?select=id,fulfilled_at&id=eq.${encodeURIComponent(id)}&limit=1`,
    ) as Array<{ id: string; fulfilled_at: string | null }>;
    const current = currentRows[0];
    if (!current) return Response.json({ error: 'Order not found.' }, { status: 404 });

    const completed = fulfillmentStatus === 'shipped' || fulfillmentStatus === 'delivered';
    const changes: Record<string, unknown> = {
      fulfillment_status: fulfillmentStatus,
      carrier: cleanNullable(input.carrier, 120),
      tracking_number: cleanNullable(input.tracking_number, 240),
      tracking_url: cleanTrackingUrl(input.tracking_url),
      fulfilled_at: completed ? current.fulfilled_at ?? new Date().toISOString() : null,
    };
    const saveNote = 'notes' in input;
    if (saveNote) changes.notes = cleanNote(input.notes);

    const updateOrder = (body: Record<string, unknown>) => supabaseAdmin(`orders?id=eq.${encodeURIComponent(id)}`, {
      method: 'PATCH',
      headers: { Prefer: 'return=representation' },
      body: JSON.stringify(body),
    }) as Promise<Array<{ id: string }>>;

    let notesSaved = true;
    let updated: Array<{ id: string }>;
    try {
      updated = await updateOrder(changes);
    } catch (error) {
      if (!saveNote || !missingNotesColumn(error)) throw error;
      const withoutNotes = { ...changes };
      delete withoutNotes.notes;
      updated = await updateOrder(withoutNotes);
      notesSaved = false;
    }
    if (!updated[0]) throw new Error('Supabase did not return the updated order.');
    return Response.json({ ok: true, id: updated[0].id, notesSaved });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unable to update order.';
    const statusRejected = fulfillmentStatus === 'partially_fulfilled'
      && /23514/.test(message)
      && /fulfillment_status/.test(message);
    const friendly = statusRejected
      ? 'Partially fulfilled is not available until the database migration is applied.'
      : message;
    const expected = statusRejected || /valid|Choose|cannot exceed|required|not found/i.test(friendly);
    if (!expected) console.error('Orders Desk update failed:', message);
    return Response.json({ error: expected ? friendly : 'Unable to update order.' }, { status: expected ? 400 : 500 });
  }
}
