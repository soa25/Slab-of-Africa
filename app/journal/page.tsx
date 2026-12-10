import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { pageMetadata } from '@/lib/seo'
import { getAllPosts, formatPostDate } from '@/lib/journal'
import ScrollReveal from '@/components/ScrollReveal'
import styles from './journal.module.css'

export const metadata: Metadata = pageMetadata({
  path: '/journal',
  title: 'Journal',
  shareTitle: 'Journal | Slab of Africa',
  description: 'Notes on Shona stone sculpture, the artists and the stone, from Slab of Africa.',
})

const THUMB_SIZES = '(max-width: 639px) 120px, 220px'

export default function JournalPage() {
  const posts = getAllPosts()

  return (
    <div className="min-h-screen" style={{ background: 'linear-gradient(to bottom, #FAF0E2, #E0D5C5)' }}>
      <section className="pt-36 md:pt-44 pb-32 px-6 md:px-16 max-w-7xl mx-auto">
        <ScrollReveal>
          {/* EB Garamond Italic, self-hosted in app/fonts (app/layout.tsx) */}
          <h1
            className="text-charcoal"
            style={{
              fontFamily: 'var(--font-eb-garamond), Georgia, serif',
              fontStyle: 'italic',
              fontWeight: 400,
              fontSize: 'clamp(3.2rem, 6.5vw, 6.25rem)',
              letterSpacing: '-0.01em',
              lineHeight: 1.05,
            }}
          >
            Journal
          </h1>
        </ScrollReveal>

        <div className="divider mt-10" />

        <ul className={styles.list}>
          {posts.map((post, i) => (
            <li key={post.slug} className={styles.listItem}>
              <Link href={`/journal/${post.slug}`} className={styles.row}>
                <Image
                  src={post.coverImage.src}
                  alt={post.coverImage.alt}
                  width={post.coverImage.width}
                  height={post.coverImage.height}
                  sizes={THUMB_SIZES}
                  className={styles.thumbImage}
                  style={{ '--ratio': post.coverImage.width / post.coverImage.height } as React.CSSProperties}
                  preload={i === 0}
                />
                <div className={styles.rowText}>
                  <h2 className={styles.rowTitle}>{post.headline}</h2>
                  <p className={styles.rowMeta}>
                    By {post.author.name} · Published{' '}
                    <time dateTime={post.datePublished}>{formatPostDate(post.datePublished)}</time>
                  </p>
                  <p className={styles.rowDescription}>{post.description}</p>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}
