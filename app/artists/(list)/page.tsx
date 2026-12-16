'use client'

import { useState } from 'react'
import Link from 'next/link'
import { motion, AnimatePresence } from 'framer-motion'
import ScrollReveal from '@/components/ScrollReveal'
import { ARTISTS } from '@/lib/artists'

function ArtistRow({ artist, isLast }: { artist: typeof ARTISTS[0]; isLast: boolean }) {
  const [open, setOpen] = useState(false)

  const name = (
    <h2
      className="font-display text-charcoal transition-colors duration-300 group-hover:text-accent-text-on-stone group-hover:underline decoration-1 underline-offset-[0.14em]"
      style={{
        fontSize: 'clamp(2rem, 4.5vw, 4rem)',
        fontWeight: 300,
        letterSpacing: '-0.01em',
        lineHeight: 1.1,
      }}
    >
      {artist.name}
    </h2>
  )

  const plus = (
    <motion.span
      animate={{ rotate: open ? 45 : 0 }}
      transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
      className="shrink-0 ml-6"
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: '2.2rem',
        fontWeight: 200,
        color: 'var(--stone)',
        opacity: 0.5,
        lineHeight: 1,
        userSelect: 'none',
      }}
    >
      +
    </motion.span>
  )

  return (
    <>
      <div>
        {artist.slug ? (
          // Artists with their own page: the whole row, plus icon included, links to it (no bio dropdown)
          <Link
            href={`/artists/${artist.slug}`}
            className="block w-full py-10 md:py-12 text-left focus:outline-none focus-visible:outline-1 focus-visible:outline-offset-4 group"
          >
            <div className="flex items-center justify-between">
              {name}
              <span aria-hidden="true" className="shrink-0 inline-flex">{plus}</span>
            </div>
          </Link>
        ) : (
        <button
          className="w-full py-10 md:py-12 text-left focus:outline-none group"
          onClick={() => setOpen(!open)}
          aria-expanded={open}
        >
          <div className="flex items-center justify-between">
            {name}
            {plus}
          </div>
        </button>
        )}

        <AnimatePresence initial={false}>
          {open && !artist.slug && (
            <motion.div
              key="bio"
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              style={{ overflow: 'hidden' }}
            >
              <div className="pb-10 md:pb-12">
                <p
                  className="font-body text-charcoal leading-relaxed"
                  style={{ fontSize: '0.95rem', maxWidth: '42rem' }}
                >
                  {artist.bio}
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      {!isLast && <div className="divider" />}
    </>
  )
}

export default function ArtistsPage() {
  return (
    <div className="min-h-screen" style={{ background: 'linear-gradient(to bottom, #C4C0BA, #B0ACA6)' }}>

      {/* Header */}
      <section className="pt-36 md:pt-44 px-6 md:px-16 max-w-7xl mx-auto">
        <p className="section-label mb-4">The Artists</p>
        <ScrollReveal>
          <h1
            className="font-display text-charcoal"
            style={{
              fontSize: 'clamp(2.8rem, 5.5vw, 5.5rem)',
              fontWeight: 400,
              lineHeight: 1.05,
            }}
          >
            Sculptors
          </h1>
        </ScrollReveal>
        <div className="divider mt-10" />
      </section>

      {/* Artist list */}
      <section className="px-6 md:px-16 max-w-7xl mx-auto pb-32">
        {ARTISTS.map((artist, i) => (
          <ArtistRow
            key={artist.name}
            artist={artist}
            isLast={i === ARTISTS.length - 1}
          />
        ))}
      </section>

    </div>
  )
}
