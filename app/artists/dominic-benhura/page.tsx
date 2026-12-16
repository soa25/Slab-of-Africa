import type { Metadata } from 'next'
import { recentAdditions } from '@/lib/data'
import { ARTISTS } from '@/lib/artists'
import { pageMetadata, SITE_URL } from '@/lib/seo'
import { buildSculptureSchema } from '@/lib/sculptureSchema'
import ScrollReveal from '@/components/ScrollReveal'
import { LightboxProvider, ArtworkCard } from '@/components/ArtworkGallery'

// One artist's page: name, the bio from the Artists page and every unsold piece of theirs on the homepage, in homepage order.
// For another artist, copy this folder and change these three lines (and the description and share image below).
const NAME = 'Dominic Benhura'
const SLUG = 'dominic-benhura'
const PATH = `/artists/${SLUG}`

const artist = ARTISTS.find(a => a.slug === SLUG)!
const works = recentAdditions.filter(a => a.artist === NAME && !a.sold)

export const metadata: Metadata = pageMetadata({
  path: PATH,
  // The root layout's template adds " | Slab of Africa"
  title: `${NAME} | Zimbabwean Stone Sculptor`,
  shareTitle: `${NAME} | Zimbabwean Stone Sculptor | Slab of Africa`,
  description: 'Dominic Benhura, born in Murewa, Zimbabwe in 1968, is one of the premier stone sculptors in the world. See his available sculptures and inquire.',
  image: {
    url: '/images/recent/apple-of-my-eye-dominic.jpg',
    width: 1500,
    height: 2000,
    alt: 'Apple of My Eye, a springstone and dolomite Shona stone sculpture by Dominic Benhura',
  },
})

const personSchema = {
  '@context': 'https://schema.org',
  '@type': 'Person',
  name: NAME,
  url: `${SITE_URL}${PATH}`,
  jobTitle: 'Stone sculptor',
  birthDate: '1968',
  birthPlace: { '@type': 'Place', name: 'Murewa, Zimbabwe' },
  nationality: { '@type': 'Country', name: 'Zimbabwe' },
}

const breadcrumbSchema = {
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: [
    { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
    { '@type': 'ListItem', position: 2, name: 'Artists', item: `${SITE_URL}/artists` },
    { '@type': 'ListItem', position: 3, name: NAME, item: `${SITE_URL}${PATH}` },
  ],
}

export default function ArtistPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(personSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(buildSculptureSchema(works)) }} />
      <div className="min-h-screen" style={{ background: 'linear-gradient(to bottom, #FAF0E2, #E0D5C5)' }}>
      <LightboxProvider>

        {/* Name and bio */}
        <section className="pt-32 md:pt-40 px-6 md:px-10 max-w-7xl mx-auto">
          <ScrollReveal>
            <h1
              className="font-display text-charcoal"
              style={{ fontSize: 'clamp(2.8rem, 5.5vw, 5.5rem)', fontWeight: 400, lineHeight: 1.05 }}
            >
              {NAME}
            </h1>
          </ScrollReveal>
          <div className="divider mt-10" />
          <p
            className="font-body text-charcoal leading-relaxed mt-10"
            style={{ fontSize: '0.95rem', maxWidth: '42rem' }}
          >
            {artist.bio}
          </p>
        </section>

        {/* Available works: the homepage cards, grid and lightbox */}
        <section className="pt-20 md:pt-28 pb-16 px-6 md:px-10 max-w-7xl mx-auto">
          <h2
            className="font-display text-charcoal"
            style={{ fontSize: 'clamp(1.8rem, 3vw, 2.6rem)', fontWeight: 400 }}
          >
            Available works
          </h2>
          <div className="divider mt-6 mb-8" />

          <div className="grid grid-cols-2 lg:grid-cols-3 items-start gap-x-3 md:gap-x-8 gap-y-10 md:gap-y-24 -mx-2 md:mx-0">
            {works.map((artwork, i) => (
              <ScrollReveal key={artwork.id} delay={(i % 2) * 0.07} mobileFadeOnly>
                <ArtworkCard artwork={artwork} priority={i < 4} eager={i < 10} />
              </ScrollReveal>
            ))}
          </div>
        </section>

      </LightboxProvider>
      </div>
    </>
  )
}
