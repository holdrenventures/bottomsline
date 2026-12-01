import type { Metadata } from 'next';
import { PRIVACY_DESCRIPTION, PRIVACY_TITLE, pageMetadata } from '../lib/seo';

export const metadata: Metadata = pageMetadata({
  title: PRIVACY_TITLE,
  description: PRIVACY_DESCRIPTION,
  path: '/privacy',
  index: false,
});

export default function Privacy() {
  return <main className="shell section"><h1>Newsletter privacy</h1><p>We use your optional birthday month and day only to send you a birthday offer.</p><a href="/#email">Back to newsletter signup</a></main>;
}
