import manifest from './delivery-image-manifest.json' with { type: 'json' };

type DeliveryRecord = { src: string; width: number; height: number };

type DeliveryManifest = {
  generatedAt?: string;
  maxWidth?: number;
  images: Record<string, DeliveryRecord>;
};

const images = (manifest as DeliveryManifest).images ?? {};

// Custom-work photos live in this repo and are not in the generated manifest.
// Width and height are each file's intrinsic size. The manifest has one
// delivery URL per image, so there is no srcset or sizes to attach.
const localImages: Record<string, DeliveryRecord> = {
  '/custom-work/invictus-pink.jpg': { src: '/custom-work/invictus-pink.jpg', width: 960, height: 921 },
  '/custom-work/pink-walk.jpg': { src: '/custom-work/pink-walk.jpg', width: 960, height: 657 },
  '/custom-work/pink-family.jpg': { src: '/custom-work/pink-family.jpg', width: 960, height: 1280 },
  '/custom-work/yellow-team.jpg': { src: '/custom-work/yellow-team.jpg', width: 960, height: 720 },
  '/custom-work/kick-pics-team.jpg': { src: '/custom-work/kick-pics-team.jpg', width: 960, height: 632 },
  '/custom-work/kick-pics-mockup-transparent.png': { src: '/custom-work/kick-pics-mockup-transparent.png', width: 800, height: 534 },
  '/custom-work/two-hits-custom.jpg': { src: '/custom-work/two-hits-custom.jpg', width: 1000, height: 750 },
};

const bySrc = new Map<string, DeliveryRecord>();
for (const record of Object.values(images)) {
  if (!bySrc.has(record.src)) bySrc.set(record.src, record);
}

function pathOf(url: string) {
  if (!url.startsWith('http://') && !url.startsWith('https://')) return url;
  try {
    return new URL(url).pathname;
  } catch {
    return url;
  }
}

function recordFor(url: string | null | undefined) {
  if (!url) return null;
  const path = pathOf(url);
  return images[url] ?? images[path] ?? localImages[url] ?? localImages[path] ?? bySrc.get(url) ?? bySrc.get(path) ?? null;
}

/** Swap a known heavy PNG for the resized WebP copy, when one was built. */
export function optimizeDelivery(url: string | null | undefined): string | null {
  if (!url) return url ?? null;
  return recordFor(url)?.src ?? url;
}

export function imageDimensions(url: string | null | undefined): { width: number; height: number } | null {
  const record = recordFor(url);
  if (!record) return null;
  return { width: record.width, height: record.height };
}

export function imageAttrs(url: string | null | undefined): { width?: number; height?: number } {
  const size = imageDimensions(url);
  return size ? { width: size.width, height: size.height } : {};
}
