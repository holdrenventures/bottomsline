import { isAdminRequest, supabaseAdmin } from '../../../lib/supabase-admin';
import { sendEmail } from '../../../lib/email';
import { stripeClient } from '../../../lib/stripe';

export async function POST(request: Request) {
  if (!isAdminRequest(request)) return new Response(null, {status: 403});
  await supabaseAdmin('rpc/prepare_birthday_offers', {method: 'POST', body: '{}'});
  const today = new Intl.DateTimeFormat('en-CA', {timeZone: 'America/Chicago', year: 'numeric', month: '2-digit', day: '2-digit'}).format(new Date());
  const pending = await supabaseAdmin('birthday_offers?select=email,code,expires_at&sent_at=is.null&birthday_date=eq.' + today + '&order=code&limit=25') as {email: string; code: string; expires_at: string}[];
  for (const row of pending) {
    await stripeClient().coupons.create({
      id: row.code, name: 'Birthday · 15% off', duration: 'once', percent_off: 15,
      max_redemptions: 1, redeem_by: Math.floor(Date.parse(row.expires_at) / 1000),
    }, {idempotencyKey: 'coupon-' + row.code});
    const message = "It's your birthday, so here's a little something: 15% off anything on the site, good for five days including today. Use " + row.code + " once. This offer cannot be combined with other discounts.";
    const signoff = "Wear something worth talking about. You've earned it.";
    const result = await sendEmail({to: row.email, subject: 'Happy birthday, you menace', idempotencyKey: 'birthday-' + row.code,
      html: '<p>' + message + '</p><p>' + signoff + '</p><a href="https://bottomslineclothing.com/shop">Treat yourself</a>',
      text: message + '\n\n' + signoff + '\nhttps://bottomslineclothing.com/shop'});
    if (!result.ok) throw new Error('Birthday email delivery failed');
    await supabaseAdmin('birthday_offers?code=eq.' + row.code, {method: 'PATCH', body: JSON.stringify({sent_at: new Date().toISOString()})});
  }
  return Response.json({sent: pending.length});
}
