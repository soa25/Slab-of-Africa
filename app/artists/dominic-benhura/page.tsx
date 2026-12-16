import type { Metadata } from 'next'
import Image from 'next/image'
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

// Photos of him, top to bottom
const PHOTOS = [
  {
    src: '/images/artists/dominic/dominic-benhura-1.jpg',
    width: 1500,
    height: 2000,
    alt: "Dominic Benhura and Shaan standing outdoors in Dominic's home studio, where he gives up-and-coming artists space to work",
  },
  {
    src: '/images/artists/dominic/dominic-benhura-2.jpg',
    width: 678,
    height: 452,
    alt: 'Portrait of Dominic Benhura in a white shirt with his arms folded, standing between two of his stone sculptures of figures lifting children',
  },
]
// Two equal columns; photo 1 sets the height at its natural ratio, so the pair is capped by limiting its width:
// at most 32rem tall on tablet and desktop, and the smaller of 24rem or 60% of the screen height on phones
const RATIO_1 = PHOTOS[0].width / PHOTOS[0].height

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
          {/* Phone (under 600px): photo pair above the bio. Wider: bio left, photo pair right (about half), top-aligned. */}
          <div className="mt-10 flex flex-col gap-8 min-[600px]:grid min-[600px]:grid-cols-2 min-[600px]:items-start min-[600px]:gap-10 md:gap-16">
            <div
              className="grid grid-cols-2 gap-3 w-full mx-auto max-w-[calc(2*min(24rem,60svh)*var(--ratio)+0.75rem)] min-[600px]:order-2 min-[600px]:mx-0 min-[600px]:max-w-[calc(2*32rem*var(--ratio)+0.75rem)]"
              style={{ '--ratio': RATIO_1 } as React.CSSProperties}
            >
              {/* Photo 1: whole photo, natural ratio; it sets the height of the pair */}
              <Image
                src={PHOTOS[0].src}
                alt={PHOTOS[0].alt}
                width={PHOTOS[0].width}
                height={PHOTOS[0].height}
                sizes="(max-width: 599px) 50vw, 25vw"
                priority
                className="block w-full h-auto"
              />
              {/* Photo 2: fills the same height, cropped at the sides with him kept in the middle */}
              <div className="relative">
                <Image
                  src={PHOTOS[1].src}
                  alt={PHOTOS[1].alt}
                  fill
                  sizes="(max-width: 599px) 50vw, 25vw"
                  priority
                  className="object-cover"
                  style={{ objectPosition: '52% 50%' }}
                />
              </div>
            </div>
            <p
              className="font-body text-charcoal leading-relaxed min-[600px]:order-1"
              style={{ fontSize: '0.95rem', maxWidth: '42rem' }}
            >
              {artist.bio}
            </p>
          </div>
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
