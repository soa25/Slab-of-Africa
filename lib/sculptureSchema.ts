import type { Artwork } from '@/lib/data'
import { SITE_URL } from '@/lib/seo'

// "Multiple Stones" can't be used as an adjective ("Multiple Stones Shona sculpture"), so it gets its own wording
export const MULTIPLE_STONES = 'Multiple Stones'

// artMedium text: adds "stone" only when the name doesn't already end in it
// ("Green Opal stone", but "Leopard Stone", "Springstone" and "Multiple Stones" stay as they are)
const stoneMedium = (m: string) => (/stones?$/i.test(m) ? m : `${m} stone`)

// JSON-LD for a list of sculptures, used by the homepage and artist pages
export function buildSculptureSchema(artworks: Artwork[]) {
  return {
    '@context': 'https://schema.org',
    '@graph': artworks.map(a => a.price === undefined ? {
      // No price ("price on request", including sold pieces): a plain artwork with no offer,
      // so no price, currency or availability is output
      '@type': 'VisualArtwork',
      name: a.title,
      image: `${SITE_URL}${a.image}`,
      ...(a.artist ? { creator: { '@type': 'Person', name: a.artist } } : {}),
      ...(a.material ? { artMedium: stoneMedium(a.material) } : {}),
      ...(a.size && !a.sizeDescription ? { size: a.size } : {}),
    } : {
      '@type': ['VisualArtwork', 'Product'],
      name: a.title,
      ...(a.artist ? { creator: { '@type': 'Person', name: a.artist } } : {}),
      ...(a.material ? { artMedium: stoneMedium(a.material) } : {}),
      artForm: 'Shona stone sculpture',
      // Size is left out entirely when a piece has no dimensions
      // A spelled-out size (e.g. "Lifesize") goes in the description only, not the size property
      ...(a.size && !a.sizeDescription ? { size: a.size } : {}),
      description: `${a.title} — ${a.material === MULTIPLE_STONES ? 'Shona stone sculpture in multiple stones' : a.material ? `${a.material} Shona stone sculpture` : 'Shona stone sculpture'}${a.artist ? ` by ${a.artist}` : ''}.${a.sizeDescription ? ` ${a.sizeDescription}.` : a.size ? ` ${a.size}.` : ''}`,
      image: `${SITE_URL}${a.image}`,
      url: `${SITE_URL}/inquire`,
      brand: { '@type': 'Brand', name: 'Slab of Africa' },
      offers: {
        '@type': 'Offer',
        availability: 'https://schema.org/InStock',
        price: String(a.price),
        priceCurrency: 'USD',
        priceValidUntil: '2027-12-31',
        priceSpecification: {
          '@type': 'UnitPriceSpecification',
          priceCurrency: 'USD',
          priceValidUntil: '2027-12-31',
        },
        // All purchases are final. Shipping isn't marked up: Bay Area and Northern California
        // delivery is free and elsewhere is a variable cost, which shippingDetails can't express.
        hasMerchantReturnPolicy: {
          '@type': 'MerchantReturnPolicy',
          applicableCountry: 'US',
          returnPolicyCategory: 'https://schema.org/MerchantReturnNotPermitted',
        },
      },
    }),
  }
}
