import type { Metadata } from 'next';
import { collectionPath } from './collections.ts';
import { imageDimensions } from './delivery-images.ts';
import { FREE_SHIPPING_MIN_CENTS } from './pricing.ts';
import { SHIPS_IN_BUSINESS_DAYS } from './promo.ts';

export const SITE_ORIGIN = 'https://bottomslineclothing.com';
export const SITE_NAME = 'Bottom’s Line Clothing';
export const DEFAULT_OG_IMAGE = '/og.png';
export const DEFAULT_OG_ALT = 'Skip the Small Talk — Bottom’s Line Clothing';

export const DESCRIPTION_MIN = 120;
export const DESCRIPTION_MAX = 158;

export const HOME_TITLE = 'Bottom’s Line — Queer Pride Apparel, Nashville';
export const HOME_DESCRIPTION = 'Cheeky queer and gay pride apparel from Nashville. LGBTQ tees, tanks, hats, and sweatshirts for people who’d rather be honest than boring.';

export const SHOP_TITLE = 'Shop Queer & LGBTQ Apparel — Bottom’s Line';
export const SHOP_DESCRIPTION = 'Shop gay, queer, and pride apparel from Nashville. LGBTQ tees, tanks, and sweatshirts for people who’d rather be honest than boring.';

export const CUSTOM_TITLE = 'Custom Pride Shirts — Nashville | Bottom’s Line';
export const CUSTOM_DESCRIPTION = 'Customize a Bottom’s Line design or start from scratch. Team, crew, and group shirt orders are welcome, and I’ll be in touch.';

export const CUT_TITLE = 'How to Cut a T-Shirt: DIY Muscle Tee, Tank & Crop Top Guide';
export const CUT_META_DESCRIPTION = 'Free guide to cutting a t-shirt into a muscle tee, drop-arm tank, or crop top, with diagrams and a live modeler. No sewing.';

export const BAG_TITLE = 'Your Bag — Bottom’s Line Clothing';
export const BAG_DESCRIPTION = 'The shirts you were bold enough to choose are in your bag. Review the sizes and prices here before you head to checkout.';

export const CHECKOUT_TITLE = 'Order Received — Bottom’s Line Clothing';
export const CHECKOUT_DESCRIPTION = 'Your Bottom’s Line order page. Payment confirmation shows here after checkout, and the paper trail arrives in your inbox.';

export const PRIVACY_TITLE = 'Newsletter Privacy — Bottom’s Line Clothing';
export const PRIVACY_DESCRIPTION = 'We use your optional birthday only to send a birthday offer. This page is not a full privacy policy.';

export const RETURNS_TITLE = 'Returns & exchanges — Bottom’s Line Clothing';
export const RETURNS_DESCRIPTION = 'No returns or exchanges for a change of mind or the wrong size. Damaged, misprinted, or incorrect items: contact us within 14 days of delivery.';

export type SeoVariant = {
  sku: string;
  price: number;
  active: boolean;
  inventoryQuantity: number | null;
};

export type SeoColor = {
  active: boolean;
  mockupUrl: string | null;
  color?: string | null;
};

export type ProductSeoSource = {
  name: string;
  slug: string;
  description: string;
  editorialDescriptor: string;
  collection: string;
  collections?: string[] | null;
  price: number;
  currency?: string | null;
  catalogImage: string | null;
  active: boolean;
  draft?: boolean;
  material?: string | null;
  variants?: SeoVariant[];
  colors?: SeoColor[];
};

export function canonicalUrl(path: string): string {
  const url = new URL(path, SITE_ORIGIN);
  url.protocol = 'https:';
  url.hostname = 'bottomslineclothing.com';
  url.port = '';
  url.search = '';
  url.hash = '';
  if (url.pathname !== '/') url.pathname = url.pathname.replace(/\/+$/, '') || '/';
  // Next renders the homepage canonical without a trailing slash. Match that in the sitemap.
  if (url.pathname === '/') return url.origin;
  return url.toString();
}

export function absoluteAssetUrl(url: string | null | undefined): string | null {
  if (!url) return null;
  if (url.startsWith('https://') || url.startsWith('http://')) return url;
  if (url.startsWith('//')) return `https:${url}`;
  return new URL(url, SITE_ORIGIN).toString();
}

function collapse(value: string) {
  return value.replace(/\s+/g, ' ').trim();
}

export function fitMetaDescription(primary: string, supplements: string[] = []): string {
  const pieces = [primary, ...supplements].map(collapse).filter(Boolean);
  let text = '';
  for (const piece of pieces) {
    const next = text ? `${text} ${piece}` : piece;
    if (next.length > DESCRIPTION_MAX) {
      if (!text) text = piece.slice(0, DESCRIPTION_MAX).replace(/\s+\S*$/, '').replace(/[.,;:!-]+$/, '');
      break;
    }
    text = next;
    if (text.length >= DESCRIPTION_MIN) break;
  }
  if (text.length > DESCRIPTION_MAX) {
    text = text.slice(0, DESCRIPTION_MAX).replace(/\s+\S*$/, '').replace(/[.,;:!-]+$/, '');
  }
  if (text.length < DESCRIPTION_MIN) {
    const closer = `See it at ${SITE_NAME}.`;
    if (text.length + closer.length + 1 <= DESCRIPTION_MAX) text = `${text} ${closer}`;
  }
  return text;
}

export function productMetaDescription(product: Pick<ProductSeoSource, 'name' | 'description' | 'editorialDescriptor' | 'collection'>, priceLabel: string): string {
  const primary = collapse(product.description) || `${product.name}. ${product.editorialDescriptor}.`;
  const nameAlreadyPresent = primary.toLowerCase().includes(product.name.toLowerCase());
  const priceSentence = priceLabel.startsWith('From ')
    ? `Prices start at ${priceLabel.slice('From '.length)}.`
    : `Priced at ${priceLabel}.`;
  return fitMetaDescription(primary, [
    priceSentence,
    nameAlreadyPresent ? `From ${SITE_NAME}.` : `${product.name} from ${SITE_NAME}.`,
    `${product.collection} collection.`,
  ]);
}

type SocialImage = { url: string; alt: string; width?: number; height?: number };

export const NOT_FOUND_TITLE = 'Page not found — Bottom’s Line Clothing';

export function notFoundMetadata(): Metadata {
  return {
    title: NOT_FOUND_TITLE,
    description: 'That page left the line. The shop is still open.',
    robots: { index: false, follow: true },
  };
}

export function pageMetadata(input: {
  title: string;
  description: string;
  path: string;
  index?: boolean;
  image?: string | null;
  imageAlt?: string;
  openGraphType?: 'website' | 'product';
}): Metadata {
  const index = input.index !== false;
  const url = canonicalUrl(input.path);
  const specificImage = absoluteAssetUrl(input.image);
  const sized = imageDimensions(input.image) ?? (specificImage ? imageDimensions(specificImage) : null);
  const image: SocialImage = specificImage
    ? { url: specificImage, alt: input.imageAlt || input.title, ...(sized ? { width: sized.width, height: sized.height } : {}) }
    : { url: new URL(DEFAULT_OG_IMAGE, SITE_ORIGIN).toString(), width: 1200, height: 630, alt: DEFAULT_OG_ALT };
  return {
    title: input.title,
    description: input.description,
    alternates: { canonical: url },
    robots: { index, follow: true },
    openGraph: {
      // Vinext writes this string out as property="og:type". Product pages
      // use "product" and do not add review or rating tags.
      type: input.openGraphType ?? 'website',
      url,
      siteName: SITE_NAME,
      title: input.title,
      description: input.description,
      locale: 'en_US',
      images: [image],
    } as Metadata['openGraph'],
    twitter: {
      card: 'summary_large_image',
      title: input.title,
      description: input.description,
      images: [image.url],
    },
  };
}

function sellableVariants(product: ProductSeoSource) {
  return (product.variants ?? []).filter((variant) => variant.active && (variant.inventoryQuantity === null || variant.inventoryQuantity > 0));
}

function offerPrices(product: ProductSeoSource): number[] {
  const prices = sellableVariants(product).map((variant) => variant.price).filter((price) => Number.isFinite(price));
  if (prices.length) return prices;
  return Number.isFinite(product.price) ? [product.price] : [];
}

// Inventory is often untracked (null) because shirts are made to order. An active
// variant is in stock unless every active variant is explicitly at zero.
export function productAvailability(product: ProductSeoSource): 'https://schema.org/InStock' | 'https://schema.org/OutOfStock' {
  if (product.draft || product.active === false) return 'https://schema.org/OutOfStock';
  const active = (product.variants ?? []).filter((variant) => variant.active);
  if (active.length && active.every((variant) => variant.inventoryQuantity === 0)) return 'https://schema.org/OutOfStock';
  return 'https://schema.org/InStock';
}

function productCategory(product: ProductSeoSource) {
  const names = (product.collections?.length ? product.collections : [product.collection]).map((name) => name.trim()).filter(Boolean);
  return [...new Set(names)].join(', ');
}

// Free shipping at $60+ matches checkout. Change-of-mind and size returns are not offered.
function offerPolicies() {
  const freeAt = (FREE_SHIPPING_MIN_CENTS / 100).toFixed(0);
  const days = SHIPS_IN_BUSINESS_DAYS.match(/\d+/g)?.map(Number) ?? [];
  const handlingMin = days[0] ?? 3;
  const handlingMax = days[1] ?? handlingMin;
  return {
    shippingDetails: {
      '@type': 'OfferShippingDetails',
      name: `Free shipping on orders of $${freeAt}+`,
      shippingDestination: { '@type': 'DefinedRegion', addressCountry: 'US' },
      shippingRate: {
        '@type': 'MonetaryAmount',
        value: '0.00',
        currency: 'USD',
        description: `Free shipping on US orders of $${freeAt} or more. Orders under $${freeAt} are quoted at checkout.`,
      },
      deliveryTime: {
        '@type': 'ShippingDeliveryTime',
        handlingTime: {
          '@type': 'QuantitativeValue',
          minValue: handlingMin,
          maxValue: handlingMax,
          unitCode: 'DAY',
        },
      },
    },
    hasMerchantReturnPolicy: {
      '@type': 'MerchantReturnPolicy',
      applicableCountry: 'US',
      returnPolicyCategory: 'https://schema.org/MerchantReturnNotPermitted',
      merchantReturnLink: canonicalUrl('/returns'),
      description: RETURNS_DESCRIPTION,
    },
  };
}

function productImages(product: ProductSeoSource): string[] {
  const urls = [
    product.catalogImage,
    ...(product.colors ?? []).filter((color) => color.active).map((color) => color.mockupUrl),
  ];
  const absolute = urls.map((url) => absoluteAssetUrl(url)).filter((url): url is string => Boolean(url));
  return [...new Set(absolute)].slice(0, 8);
}

export function productStructuredData(product: ProductSeoSource) {
  const url = canonicalUrl(`/products/${product.slug}`);
  const description = collapse(product.description);
  const images = productImages(product);
  const prices = offerPrices(product);
  const currency = (product.currency || 'usd').trim().toUpperCase();
  const validCurrency = /^[A-Z]{3}$/.test(currency);
  const availability = productAvailability(product);
  const low = prices.length ? Math.min(...prices) : null;
  const high = prices.length ? Math.max(...prices) : null;
  const activeSkus = (product.variants ?? []).filter((variant) => variant.active && variant.sku).map((variant) => variant.sku);
  const colors = [...new Set((product.colors ?? []).filter((color) => color.active && color.color?.trim()).map((color) => color.color!.trim()))];
  const material = product.material?.trim();

  const policies = offerPolicies();
  const offers = validCurrency && low !== null && high !== null
    ? low === high
      ? {
          '@type': 'Offer',
          url,
          priceCurrency: currency,
          price: low.toFixed(2),
          availability,
          ...policies,
        }
      : {
          '@type': 'AggregateOffer',
          url,
          priceCurrency: currency,
          lowPrice: low.toFixed(2),
          highPrice: high.toFixed(2),
          offerCount: prices.length,
          availability,
          ...policies,
        }
    : undefined;

  return {
    '@context': 'https://schema.org',
    '@type': 'Product',
    '@id': url,
    name: product.name,
    url,
    ...(description ? { description } : {}),
    ...(images.length ? { image: images } : {}),
    ...(activeSkus.length === 1 ? { sku: activeSkus[0] } : {}),
    brand: { '@type': 'Brand', name: SITE_NAME },
    category: productCategory(product),
    ...(colors.length ? { color: colors.length === 1 ? colors[0] : colors } : {}),
    ...(material ? { material } : {}),
    ...(offers ? { offers } : {}),
  };
}

// Document titles stay at 60 characters or under. The product H1 keeps the full name.
// Keyed by slug so another long title can be shortened in this one map.
const PRODUCT_TITLE_OVERRIDES: Record<string, string> = {
  'trans-rights-are-human-rights-trucker-hat': 'Trans Rights Trucker Hat — Bottom’s Line',
  'draco-malfoy-the-toxic-twink-of-hogwarts': 'Toxic Twink Draco Tee — Bottom’s Line Clothing',
  'hung-holiday-sweatshirt': 'Hung Holiday Sweatshirt — Bottom’s Line',
  bare: 'BARE Graphic Tee — Bottom’s Line Clothing',
  vers: 'Vers Graphic Tee — Bottom’s Line Clothing',
};

export function productDocumentTitle(product: Pick<ProductSeoSource, 'name' | 'slug'>) {
  return PRODUCT_TITLE_OVERRIDES[product.slug] ?? `${product.name} — ${SITE_NAME}`;
}

export function productPageMetadata(product: ProductSeoSource, priceLabel: string, index = true): Metadata {
  const title = productDocumentTitle(product);
  const description = productMetaDescription(product, priceLabel);
  const image = product.colors?.find((color) => color.active && color.mockupUrl)?.mockupUrl ?? product.catalogImage;
  return pageMetadata({
    title,
    description,
    path: `/products/${product.slug}`,
    index: index && product.active && !product.draft,
    image,
    imageAlt: product.name,
    openGraphType: 'product',
  });
}

export type BreadcrumbItem = { name: string; path: string };

export function breadcrumbStructuredData(items: BreadcrumbItem[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: canonicalUrl(item.path),
    })),
  };
}

export function productBreadcrumbItems(product: Pick<ProductSeoSource, 'name' | 'slug' | 'collection'>): BreadcrumbItem[] {
  const items: BreadcrumbItem[] = [
    { name: 'Home', path: '/' },
    { name: 'Shop', path: '/shop' },
  ];
  if (product.collection && product.collection !== 'All') {
    items.push({ name: product.collection, path: collectionPath(product.collection) });
  }
  items.push({ name: product.name, path: `/products/${product.slug}` });
  return items;
}

export function collectionBreadcrumbItems(name: string, path: string): BreadcrumbItem[] {
  return [
    { name: 'Home', path: '/' },
    { name: 'Shop', path: '/shop' },
    { name, path },
  ];
}

export function customShirtsStructuredData() {
  const url = canonicalUrl('/custom-shirts');
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebPage',
        '@id': `${url}#webpage`,
        url,
        name: CUSTOM_TITLE,
        description: CUSTOM_DESCRIPTION,
        isPartOf: { '@id': `${SITE_ORIGIN}/#website` },
        about: { '@id': `${url}#service` },
        inLanguage: 'en-US',
      },
      {
        '@type': 'Service',
        '@id': `${url}#service`,
        name: 'Custom pride shirts',
        serviceType: 'Custom apparel',
        description: CUSTOM_DESCRIPTION,
        url,
        provider: { '@id': `${SITE_ORIGIN}/#organization` },
        areaServed: { '@type': 'City', name: 'Nashville' },
      },
    ],
  };
}

export function homeStructuredData() {
  const organizationId = `${SITE_ORIGIN}/#organization`;
  const websiteId = `${SITE_ORIGIN}/#website`;
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization',
        '@id': organizationId,
        name: SITE_NAME,
        url: SITE_ORIGIN,
        logo: `${SITE_ORIGIN}/apple-touch-icon.png`,
        image: `${SITE_ORIGIN}${DEFAULT_OG_IMAGE}`,
        description: HOME_DESCRIPTION,
        address: {
          '@type': 'PostalAddress',
          addressLocality: 'Nashville',
          addressRegion: 'TN',
          addressCountry: 'US',
        },
        sameAs: [
          'https://www.instagram.com/thebottomslineclothing/',
          'https://www.facebook.com/bottomslineclothing',
        ],
      },
      {
        '@type': 'WebSite',
        '@id': websiteId,
        url: SITE_ORIGIN,
        name: SITE_NAME,
        description: HOME_DESCRIPTION,
        inLanguage: 'en-US',
        publisher: { '@id': organizationId },
      },
    ],
  };
}

export function collectionStructuredData(input: {
  path: string;
  name: string;
  description: string;
  products: Array<{ slug: string; name: string }>;
}) {
  const url = canonicalUrl(input.path);
  return {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    '@id': url,
    name: input.name,
    url,
    description: input.description,
    isPartOf: { '@id': `${SITE_ORIGIN}/#website` },
    mainEntity: {
      '@type': 'ItemList',
      numberOfItems: input.products.length,
      itemListElement: input.products.map((product, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        url: canonicalUrl(`/products/${product.slug}`),
        name: product.name,
      })),
    },
  };
}
