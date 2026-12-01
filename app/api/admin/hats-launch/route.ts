import { sendEmail } from '../../../lib/email';
import { isAdminRequest, supabaseAdmin } from '../../../lib/supabase-admin';

const subject = 'Brims with opinions';
const paragraphs = [
  'We made hats. Six of them.',
  '615 in pride and trans colors, NASH in rainbow and patch versions, plus Protect Trans Kids and Trans Rights Are Human Rights. Yupoong trucker, one size, mesh back.',
  "They're the easiest gift on your list, and they fit everyone.",
];
const footer = 'Order by Wednesday, Dec 16 for Christmas. Free shipping on $60+.';
const shop = 'https://bottomslineclothing.com/shop';
export async function POST(request: Request) {
  if (!isAdminRequest(request)) return new Response(null, {status: 403});
  const now = Date.now();
  if (now < Date.parse('2026-12-02T16:00:00Z') || now >= Date.parse('2026-12-03T00:00:00Z')) return Response.json({sent: 0});
  const pending = await supabaseAdmin('newsletter_subscribers?select=email&hats_launch_sent_at=is.null&order=email&limit=8') as {email: string}[];
  for (const {email} of pending) {
    const result = await sendEmail({to:email,subject,
      html: '<p>Six new trucker hats, all very Nashville.</p>' + paragraphs.map(p=>'<p>'+p+'</p>').join('') + '<p><a href="'+shop+'">Shop hats</a></p><p>'+footer+'</p><p>Bottom’s Line Clothing · Reply to unsubscribe.</p>',
      text: [...paragraphs,'Shop hats: '+shop,footer,'Bottom’s Line Clothing · Reply to unsubscribe.'].join('\n\n'),
      idempotencyKey: 'dec2-hats-'+Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(email))),b=>b.toString(16).padStart(2,'0')).join('')});
    if (!result.ok) throw new Error('Hat launch email delivery failed');
    await supabaseAdmin('newsletter_subscribers?email=eq.'+encodeURIComponent(email),{method:'PATCH',body:JSON.stringify({hats_launch_sent_at:new Date().toISOString()})});
    await new Promise(resolve=>setTimeout(resolve,600));
  }
  return Response.json({sent:pending.length});
}
