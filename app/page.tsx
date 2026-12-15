import type { CSSProperties } from 'react';
import type { Metadata } from 'next';
import EmailSignup from './EmailSignup';
import { Clothespin, Shirt } from './BrandVisuals';
import SiteHeader from './SiteHeader';
import { collectionPath, getCatalogProducts, productPriceLabel } from './data/products';
import { imageAttrs } from './lib/delivery-images';
import { JsonLd } from './lib/JsonLd';
import { pinShift, pinSlant } from './lib/pin-shift';
import { storefrontImage } from './lib/storefront-images';
import { isBlackFridayPromo } from './lib/promo';
import { HOME_DESCRIPTION, HOME_TITLE, homeStructuredData, pageMetadata } from './lib/seo';

export const metadata: Metadata = pageMetadata({
  title: HOME_TITLE,
  description: HOME_DESCRIPTION,
  path: '/',
});

const collections = [
  { name: 'Support Local Bottoms', number: '01', note: 'Civic-minded, mostly.' },
  { name: 'Cruising', number: '02', note: 'No destination required.' },
  { name: 'Parodies', number: '03', note: 'Legally, these are jokes.' },
  { name: 'Nashville', number: '04', note: 'Bless your whole heart.' },
  { name: 'Pride', number: '05', note: 'Year-round behavior.' },
  { name: 'Holiday', number: '06', note: 'Seasonal misbehavior.' },
  { name: 'Hats', number: '07', note: 'Brims with opinions.' },
  { name: 'New Drops', number: '08', note: 'Freshly inappropriate.' },
];

const originStoryImage = storefrontImage('https://res.cloudinary.com/bihiyho3/image/upload/l_designs:spread-legs-mugtl36x,fl_relative,w_0.3859,g_north,x_-0.0007,y_0.2681/e_trim/blanks/tultex202/202_navy_front.png') ?? undefined;

function PinnedEditorial({ imageSrc, imageAlt = 'Bottom’s Line editorial snapshot' }: { imageSrc?: string; imageAlt?: string }) {
  return (
    <figure className="pinned-editorial">
      <Clothespin />
      <div className="pinned-editorial__image">
        {imageSrc ? (
          <img src={imageSrc} alt={imageAlt} {...imageAttrs(imageSrc)} loading="lazy" decoding="async" />
        ) : (
          <div className="pinned-editorial__placeholder" aria-label="Future phone photo placeholder">
            <span className="pinned-editorial__ghost">BL</span>
            <Shirt art={['FOUND', 'EACH', 'OTHER']} tone="cream" />
          </div>
        )}
      </div>
      <figcaption><span>{imageSrc ? 'origin story' : 'proof of concept'}</span> / {imageSrc ? 'it started with one joke' : 'phone photo goes here'}</figcaption>
    </figure>
  );
}

export default async function Home() {
  const catalog = await getCatalogProducts();
  const featured = catalog.filter((product) => product.featured);
  const featuredIds = new Set(featured.map((product) => product.id));
  const holidayProducts = catalog.filter((product) => (product.collections ?? [product.collection]).includes('Holiday'));
  const regularFeatured = [...featured, ...catalog.filter((product) => !featuredIds.has(product.id))];
  const comparableName = (name: string) => name.toLowerCase().replace(/[‘’]/g, "'");
  const campaignNames = ["I'd Rather Sit on His Beard", 'Support Local Bottoms', 'Two Hits and Anything Fits', 'Happy HoliGays', 'Ho Ho Hole'];
  const campaignFeatured = [
    ...campaignNames.flatMap((name) => catalog.find((product) => comparableName(product.name) === comparableName(name)) ?? []),
    ...regularFeatured.filter((product) => !campaignNames.some((name) => comparableName(name) === comparableName(product.name)) && !/lesbian turkey baster|just here for the stuffing/i.test(product.name)),
  ];
  const products = (isBlackFridayPromo() ? campaignFeatured : regularFeatured)
    .slice(0, 4)
    .map((product) => ({
      name: product.name,
      label: product.editorialDescriptor,
      price: productPriceLabel(product),
      art: product.art,
      tone: product.tone,
      href: `/products/${product.slug}`,
      image: product.catalogImage,
    }));

  return (
    <main>
      <JsonLd data={homeStructuredData()} />
      <SiteHeader />

      <section className="hero shell" id="top">
        <div className="hero__copy">
          <p className="eyebrow"><span /> Shirts for loud inside thoughts</p>
          <h1>Skip the<br /><em>Small Talk.</em></h1>
          <p className="hero__lead">Wear something worth talking about.</p>
          <p className="hero__body">Bottom’s Line makes conversation-starting queer apparel in Nashville for people who would rather be honest than boring.</p>
          <a className="button button--primary" href="/shop">Shop the collection <span aria-hidden="true">↗</span></a>
        </div>
        <div className="hero__visual">
          <span className="hero__line hero__line--holiday" aria-hidden="true"><Clothespin /></span>
          <span className="scribble scribble--top">GOOD FROM<br />EVERY ANGLE</span>
          <img className="hero-shirt" src={storefrontImage('https://res.cloudinary.com/bihiyho3/image/upload/v1790043735/ChatGPT_Image_Aug_27_2026_05_18_54_PM_3.png') ?? undefined} alt="Support Local Bottoms shirt hanging on the Bottom’s Line clothesline" {...imageAttrs(storefrontImage('https://res.cloudinary.com/bihiyho3/image/upload/v1790043735/ChatGPT_Image_Aug_27_2026_05_18_54_PM_3.png'))} fetchPriority="high" decoding="async" />
          <span className="scribble scribble--bottom">Wear responsibly.<br />Or don’t.</span>
        </div>
      </section>

      <div className="ticker" aria-hidden="true"><div>FLIRT RESPONSIBLY <span>✦</span> DEAR SANTA, THE BEARD IS WORKING <span>✦</span> SPIN THE DREIDEL, START A CONVERSATION <span>✦</span> FLIRT RESPONSIBLY <span>✦</span> DEAR SANTA, THE BEARD IS WORKING <span>✦</span> SPIN THE DREIDEL, START A CONVERSATION <span>✦</span></div></div>

      {holidayProducts.length > 0 && <section className="holiday-home shell section" aria-labelledby="holiday-title">
        <div className="section-heading holiday-home__heading">
          <div><p className="eyebrow"><span /> Seasonal misbehavior</p><h2 id="holiday-title">Ho, ho,<br /><em>hold my drink.</em></h2></div>
          <div className="holiday-home__aside"><svg viewBox="0 0 48 64" role="img" aria-label="Dreidel ornament"><path d="M24 4v12m-11 0h22M9 22l15-8 15 8v24L24 60 9 46V22Z"/><path d="m9 22 15 9 15-9M24 31v29"/><text x="24" y="43" textAnchor="middle">נ</text></svg><p>Dear Santa, the beard is working.<br />A little something for every kind of holiday gathering.</p></div>
        </div>
        <div className="holiday-home__rail" aria-label="Holiday designs">
          <div className="holiday-home__track">
            {holidayProducts.map((product, index) => (
              <article className="product-card" key={product.id} style={{ ["--pin-shift" as string]: pinShift(product.slug), ["--pin-slant" as string]: pinSlant(product.slug) } as CSSProperties}>
                <a className="product-card__image" href={`/products/${product.slug}`} aria-label={`Shop ${product.name}`}>
                  <Clothespin />
                  <span className="product-card__number">{String(index + 1).padStart(2, '0')}</span>
                  <div className="product-card__media">{product.catalogImage ? <img src={product.catalogImage} alt={product.name} {...imageAttrs(product.catalogImage)} loading="lazy" decoding="async" /> : <Shirt art={product.art} tone={product.tone} />}</div>
                </a>
                <div className="product-card__meta"><p>{product.editorialDescriptor}</p><span>{productPriceLabel(product)}</span></div>
                <h3>{product.name}</h3>
                <a href={`/products/${product.slug}`} aria-label={`Read the shirt: ${product.name}`}>Read the shirt <span aria-hidden="true">↗</span></a>
              </article>
            ))}
          </div>
        </div>
        <a className="holiday-home__all" href={collectionPath('Holiday')}>See the whole holiday line <span aria-hidden="true">↗</span></a>
      </section>}

      {products.length > 0 && <section className="products shell section" id="shop">
        <div className="section-heading">
          <div><p className="eyebrow"><span /> Featured troublemakers</p><h2>Wear your<br /><em>inside voice.</em></h2></div>
          <p>Four ways to make eye contact easier.</p>
        </div>
        <div className="product-rail" aria-label="Featured shirts hanging on the Bottom’s Line clothesline">
          <div className="product-grid">
            {products.map((product, index) => (
              <article className="product-card" key={product.name} style={{ ["--pin-shift" as string]: pinShift(product.name), ["--pin-slant" as string]: pinSlant(product.name) } as CSSProperties}>
                <a className="product-card__image" href={product.href || '/shop'} aria-label={`Shop ${product.name}`}>
                  <Clothespin />
                  <span className="product-card__number">0{index + 1}</span>
                  <div className="product-card__media">{product.image ? <img src={product.image} alt={product.name} {...imageAttrs(product.image)} loading="lazy" decoding="async" /> : <Shirt art={product.art} tone={product.tone} />}</div>
                </a>
                <div className="product-card__meta"><p>{product.label}</p><span>{product.price}</span></div>
                <h3>{product.name}</h3>
                <a href={product.href || '/shop'} aria-label={`Read the shirt: ${product.name}`}>Read the shirt <span aria-hidden="true">↗</span></a>
              </article>
            ))}
          </div>
        </div>
      </section>}

      <section className="manifesto section">
        <div className="shell manifesto__inner">
          <span className="manifesto__mark">“</span>
          <p>We make conversation starters<br />disguised as <em>t-shirts.</em></p>
          <p className="manifesto__aside">The right people already<br />know what you mean.</p>
        </div>
      </section>

      <div className="clothesline-divider shell" aria-hidden="true"><Clothespin compact /><span>hold this thought</span></div>

      <section className="story shell section" id="story">
        <div className="story__side"><p className="eyebrow"><span /> The origin story</p><PinnedEditorial imageSrc={originStoryImage} imageAlt="Bottom’s Line Nashville shirt featured in the origin story" /></div>
        <div className="story__copy">
          <h2>It started with<br /><em>one joke.</em></h2>
          <p>I made one shirt because I couldn’t stop laughing at a joke. Then I made another. Then my friends wanted them. Then strangers did.</p>
          <p>Bottom’s Line exists because the best shirts don’t just make people laugh. They help people find each other.</p>
          <span className="signature">— The Bottom Line</span>
        </div>
      </section>

      <section className="collections section">
        <div className="shell">
          <div className="section-heading section-heading--collections"><div><p className="eyebrow"><span /> Pick your poison</p><h2>Shop by<br /><em>mood.</em></h2></div><p>There’s a shirt for that.</p></div>
          <div className="collection-list">
            {collections.map((collection) => (
              <a href={collectionPath(collection.name)} className="collection-row" key={collection.name}><span className="collection-row__number">{collection.number}</span><h3>{collection.name}</h3><p>{collection.note}</p><span className="collection-row__arrow" aria-hidden="true">↗</span></a>
            ))}
          </div>
        </div>
      </section>

      <section className="custom-note shell" aria-label="Custom designs">
        <p>We also do custom designs.</p>
        <a href="/custom-shirts">Custom <span aria-hidden="true">↗</span></a>
      </section>

      <section className="signup shell section">
        <div className="signup__copy"><p className="eyebrow"><span /> Get on the list</p><h2>Be the first to hear<br /><em>the quiet part.</em></h2><p>Get 10% off your first order, plus first dibs on new drops and holiday sweaters.</p></div>
        <EmailSignup />
      </section>

      <footer>
        <div className="shell footer__top">
          <p>Still here? You’re probably<br /><em>our kind of people.</em></p>
          <div className="footer__links"><div><span>Browse</span><a href="/shop">Shop all</a><a href={collectionPath('New Drops')}>New drops</a><a href="/custom-shirts">Custom</a><a href="#story">Our deal</a><a href="/returns">Returns</a></div><div><span>Follow</span><a href="https://www.instagram.com/thebottomslineclothing/" target="_blank" rel="noopener noreferrer">Instagram</a><a href="https://www.facebook.com/bottomslineclothing" target="_blank" rel="noopener noreferrer">Facebook</a></div></div>
        </div>
        <div className="shell footer__bottom"><p className="wordmark wordmark--footer">BOTTOM’S <span>LINE</span></p><p>© 2026 Bottom’s Line Clothing <span>Made with poor judgment.</span></p></div>
      </footer>
    </main>
  );
}
