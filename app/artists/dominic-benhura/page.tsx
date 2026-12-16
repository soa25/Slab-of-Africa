import type { Metadata } from 'next'
import Image from 'next/image'
import { recentAdditions } from '@/lib/data'
import { getArtistBio } from '@/lib/artistBio'
import { pageMetadata, SITE_URL } from '@/lib/seo'
import { buildSculptureSchema } from '@/lib/sculptureSchema'
import ScrollReveal from '@/components/ScrollReveal'
import { LightboxProvider, ArtworkCard } from '@/components/ArtworkGallery'
import styles from './bio.module.css'

// One artist's page: the extended bio from content/artists/, with photos set into it, and every unsold piece
// of theirs on the homepage, in homepage order.
// For another artist, copy this folder and change these lines, the photos, and the share image below.
const NAME = 'Dominic Benhura'
const SLUG = 'dominic-benhura'
const PATH = `/artists/${SLUG}`
const BIO = getArtistBio('dominic/dominic-benhura.md')

// Photos of him, set into the bio beside the named section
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
// Tablet and desktop: floated beside the section's text. Phones: full width, directly above the section.
// The portrait (PHOTOS[1]) sits next to his name instead.
const SECTION_PHOTOS: Record<string, { photo: (typeof PHOTOS)[number]; side: 'left' | 'right'; crop: boolean }> = {
  'Dominic Studios': { photo: PHOTOS[0], side: 'right', crop: false }, // whole photo, uncropped
}

const works = recentAdditions.filter(a => a.artist === NAME && !a.sold)

export const metadata: Metadata = pageMetadata({
  path: PATH,
  // The root layout's template adds " | Slab of Africa"
  title: `${NAME} | Zimbabwean Stone Sculptor`,
  shareTitle: `${NAME} | Zimbabwean Stone Sculptor | Slab of Africa`,
  // The bio's opening sentence, shortened: "Born in 1968 in the small Zimbabwean village of Murewa, Dominic Benhura is critically acclaimed as one of the premier stone sculptors in the world."
  description: 'Born in 1968 in the small Zimbabwean village of Murewa, Dominic Benhura is critically acclaimed as one of the premier stone sculptors in the world.',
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
  description: BIO.firstSentence,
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

        {/* Name, subtitle and the extended bio */}
        <section className="pt-32 md:pt-40 px-6 md:px-10 max-w-7xl mx-auto">
          {/* Name, subtitle and link, with the portrait beside them (above them on phones) */}
          <div className={styles.header}>
            <div>
              <ScrollReveal>
                <h1
                  className="font-display text-charcoal"
                  style={{ fontSize: 'clamp(2.8rem, 5.5vw, 5.5rem)', fontWeight: 400, lineHeight: 1.05 }}
                >
                  {BIO.name}
                </h1>
              </ScrollReveal>
              <p className={styles.subtitle}>{BIO.subtitle}</p>
              <a href="#available-works" className={styles.jump}>View available works</a>
            </div>
            <figure className={styles.portrait}>
              <Image
                src={PHOTOS[1].src}
                alt={PHOTOS[1].alt}
                width={PHOTOS[1].width}
                height={PHOTOS[1].height}
                sizes="(max-width: 599px) 9rem, 13rem"
                priority
              />
            </figure>
          </div>
          <div className="divider mt-10" />

          <div className={`${styles.bio} mt-10`}>
            {BIO.sections.map(section => {
              const set = SECTION_PHOTOS[section.heading]
              return (
                <section key={section.heading} className={styles.section}>
                  {set && (
                    <figure className={`${styles.photo} ${styles[set.side]} ${set.crop ? styles.cropped : styles.whole}`}>
                      <Image
                        src={set.photo.src}
                        alt={set.photo.alt}
                        width={set.photo.width}
                        height={set.photo.height}
                        sizes="(max-width: 599px) calc(100vw - 3rem), 320px"
                                                style={{ '--ratio': set.photo.width / set.photo.height } as React.CSSProperties}
                      />
                    </figure>
                  )}
                  <h2>{section.heading}</h2>
                  <div className={styles.body} dangerouslySetInnerHTML={{ __html: section.html }} />
                </section>
              )
            })}
          </div>
        </section>

        {/* Available works: the homepage cards, grid and lightbox */}
        <section className="pt-20 md:pt-28 pb-16 px-6 md:px-10 max-w-7xl mx-auto">
          <h2
            id="available-works"
            className={`${styles.target} font-display text-charcoal`}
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
