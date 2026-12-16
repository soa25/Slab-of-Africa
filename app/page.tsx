'use client'

import Link from 'next/link'
import { recentAdditions } from '@/lib/data'
import ScrollReveal from '@/components/ScrollReveal'
import HomeHeadline from '@/components/HomeHeadline'
import EmailSignup from '@/components/EmailSignup'
import { LightboxProvider, ArtworkCard, FeatureCard, canHover } from '@/components/ArtworkGallery'
import { buildSculptureSchema } from '@/lib/sculptureSchema'

// ── Page ──────────────────────────────────────────────────────────────────────

export default function HomePage() {
  const sculptureSchema = buildSculptureSchema(recentAdditions)

  return (
    <>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(sculptureSchema) }} />
    <div className="min-h-screen" style={{ background: 'linear-gradient(to bottom, #FAF0E2, #E0D5C5)' }}>
    <LightboxProvider>

      {/* Hero header */}
      <section className="pt-32 md:pt-40 pb-16 px-6 md:px-10 max-w-7xl mx-auto">
        {/* Headline left (~2/3), paragraph right in a narrow column, lined up with the headline's last line */}
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_22rem] gap-5 lg:gap-16 lg:[align-items:last_baseline]">
          <HomeHeadline />

          <ScrollReveal delay={1.1}>
            <p className="font-body text-muted leading-relaxed text-sm md:text-base">
              Sourced and sold responsibly from the heart of Zimbabwe to collectors across the globe. Each piece is carved by hand from a single block of stone.
            </p>
          </ScrollReveal>
        </div>

        {/* Thin divider, ~2rem above the grid */}
        <div className="divider mt-10 mb-8" />

        {/* Section heading for search engines and screen readers; visually hidden so the design is unchanged */}
        <h2 className="sr-only">Recent Work</h2>

        {/* Editorial grid — 1-col mobile, 2-col desktop */}
        <div className="grid grid-cols-2 lg:grid-cols-3 items-start gap-x-3 md:gap-x-8 gap-y-10 md:gap-y-24 -mx-2 md:mx-0">
          {recentAdditions.map((artwork, i) =>
            artwork.layout === 'feature' ? (
              // Spans every column of the row (grid-column: 1 / -1)
              <ScrollReveal key={artwork.id} className="[grid-column:1/-1]" mobileFadeOnly>
                <FeatureCard
                  artwork={artwork}
                  priority={i < 4}
                  eager={i < 10}
                />
              </ScrollReveal>
            ) : (
              <ScrollReveal key={artwork.id} delay={(i % 2) * 0.07} mobileFadeOnly>
                <ArtworkCard
                  artwork={artwork}
                  priority={i < 4}
                  eager={i < 10}
                />
              </ScrollReveal>
            )
          )}
        </div>

        {/* View Full Collection — centered below grid */}
        <ScrollReveal>
          <div className="flex flex-col items-center gap-4 mt-16 md:mt-20">
            <Link href="/collection" className="btn-outline btn-outline-accent" style={{ borderColor: 'var(--charcoal)' }}>
              View Full Collection
            </Link>
            <Link href="/artists" className="btn-outline btn-outline-accent" style={{ borderColor: 'var(--charcoal)' }}>
              The Artists
            </Link>
          </div>
        </ScrollReveal>

        {/* Inquire — mobile only */}
        <ScrollReveal>
          <div className="flex justify-center mt-4 md:hidden">
            <Link href="/inquire" className="btn-primary">
              Inquire
            </Link>
          </div>
        </ScrollReveal>

        {/* Email list signup, after the Recent Work grid */}
        <ScrollReveal>
          <div className="mt-20 md:mt-28">
            <EmailSignup centered />
          </div>
        </ScrollReveal>
      </section>

      {/* Interlude: Quote / Mission Statement */}
      <section className="py-24 md:py-36 px-6 md:px-10 border-t border-b border-border mt-6">
        <div className="max-w-4xl mx-auto text-center">
          <ScrollReveal delay={0.08}>
            <blockquote
              className="font-display text-charcoal"
              style={{
                fontSize: 'clamp(1.6rem, 3.2vw, 3rem)',
                fontWeight: 300,
                lineHeight: 1.35,
                fontStyle: 'italic',
              }}
            >
              "Stone remembers. Each sculpture carries within it not just the vision of the artist,
              but the ancient weight of the earth from which it was drawn — the hills of Zimbabwe,
              the hands of the carver, the silence of centuries."
            </blockquote>
          </ScrollReveal>
          <p className="section-label mt-8 text-accent">Slab of Africa</p>
          <ScrollReveal delay={0.1}>
            <p className="font-body text-muted text-sm mt-4">
              <a href="/about" className="link-underline" style={{ color: 'inherit', transition: 'color 0.25s ease' }} onMouseEnter={e => { if (canHover()) e.currentTarget.style.color = 'var(--accent-text)' }} onMouseLeave={e => (e.currentTarget.style.color = 'inherit')}>Learn about the Shona sculpture tradition</a>
            </p>
          </ScrollReveal>
        </div>
      </section>

    </LightboxProvider>
    </div>
    </>
  )
}
