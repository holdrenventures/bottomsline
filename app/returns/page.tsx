import type { Metadata } from 'next';
import SiteHeader from '../SiteHeader';
import { RETURNS_DESCRIPTION, RETURNS_TITLE, pageMetadata } from '../lib/seo';

export const metadata: Metadata = pageMetadata({
  title: RETURNS_TITLE,
  description: RETURNS_DESCRIPTION,
  path: '/returns',
});

export default function ReturnsPage() {
  return (
    <>
      <SiteHeader />
      <main className="returns-page">
        <section className="shell section returns">
          <p className="eyebrow"><span /> Made to order</p>
          <h1>Returns & exchanges</h1>
          <div className="returns__copy">
            <p>Every piece is printed just for you, so we don’t accept returns or exchanges for a change of mind or the wrong size. Please check the size chart before you order.</p>
            <p>If your order arrives damaged, misprinted, or isn’t what you ordered, <a href="mailto:adam@bottomslineclothing.com">email us at adam@bottomslineclothing.com</a> within 14 days of delivery with your order number and a photo. We’ll send a free replacement or give you a refund.</p>
            <p>Local pickup orders: check your items when you pick them up, and tell us right then if something’s off.</p>
          </div>
        </section>
      </main>
      <footer className="product-footer">
        <div className="shell">
          <p className="wordmark wordmark--footer">BOTTOM’S <span>LINE</span></p>
          <a href="/shop">Return to shopping ↗</a>
        </div>
      </footer>
    </>
  );
}
