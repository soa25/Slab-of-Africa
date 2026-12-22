'use client'

import { usePathname } from 'next/navigation'

export default function ExhibitionBanner() {
  const pathname = usePathname()
  if (pathname === '/marin') return null
  return (
    <div
      className="fixed top-0 left-0 right-0 z-[110]"
      style={{
        backgroundColor: '#1C1510',
        borderBottom: '1px solid rgba(255,255,255,0.05)',
        height: '36px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <div className="flex items-center gap-3 px-4 w-full justify-center" style={{ minWidth: 0 }}>
        {/* Label */}
        <span
          className="hidden md:inline shrink-0"
          style={{
            fontFamily: 'var(--font-jost)',
            fontSize: '0.6rem',
            letterSpacing: '0.28em',
            textTransform: 'uppercase',
            color: '#6E5F52',
            fontWeight: 500,
          }}
        >
          Coming Soon
        </span>

        <span className="hidden md:inline" style={{ color: 'rgba(255,255,255,0.1)', fontSize: '0.75rem' }}>·</span>

        {/* Title — Cormorant serif */}
        <span
          className="shrink truncate"
          style={{
            fontFamily: 'var(--font-cormorant)',
            fontSize: '0.9rem',
            fontWeight: 400,
            letterSpacing: '0.02em',
            color: '#D4C4B0',
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
          }}
        >
          {/* Shorter lines on phones and small tablets so the dates always fit; San Francisco is added from 440px, where it fits */}
          <span className="min-[440px]:hidden">Art-Fair-Mont, Jan 19th to 23rd</span>
          <span className="hidden min-[440px]:inline min-[530px]:hidden">Art-Fair-Mont, Jan 19th to 23rd — San Francisco</span>
          <span className="hidden min-[530px]:inline md:hidden">Coming soon: Art-Fair-Mont, Jan 19th to 23rd — San Francisco</span>
          <span className="hidden md:inline">Slab of Africa exhibiting at Art-Fair-Mont, Jan 19th to 23rd — San Francisco</span>
        </span>

        <span className="shrink-0" style={{ color: 'rgba(255,255,255,0.1)', fontSize: '0.75rem' }}>·</span>

        {/* CTA */}
        <a
          href="https://art-fair-mont.com/"
          target="_blank"
          rel="noopener noreferrer"
          className="shrink-0 exhibition-banner-link"
          style={{
            fontFamily: 'var(--font-jost)',
            fontSize: '0.65rem',
            letterSpacing: '0.18em',
            textTransform: 'uppercase',
            color: 'var(--accent-on-dark)',
            fontWeight: 400,
            whiteSpace: 'nowrap',
          }}
        >
          View Fair →
        </a>
        <style>{`.exhibition-banner-link { transition: color 0.2s ease; } .exhibition-banner-link:hover { color: var(--accent-on-dark-hover) !important; text-decoration: underline; text-decoration-thickness: 1px; text-underline-offset: 0.3em; }`}</style>
      </div>
    </div>
  )
}
