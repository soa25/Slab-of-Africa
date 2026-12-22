import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { POSTS, getPost, formatPostDate, type JournalFigure } from '@/lib/journal'
import { SITE_NAME, SITE_URL, pageMetadata } from '@/lib/seo'
import styles from '../journal.module.css'

// Only the posts listed in lib/journal.ts exist; anything else is a 404
export const dynamicParams = false

export function generateStaticParams() {
  return POSTS.map(p => ({ slug: p.slug }))
}

type Props = { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const post = getPost((await params).slug)
  if (!post) return {}
  const base = pageMetadata({
    path: `/journal/${post.slug}`,
    title: post.seoTitle,
    shareTitle: `${post.seoTitle} | ${SITE_NAME}`,
    description: post.description,
    image: {
      url: post.coverImage.src,
      width: post.coverImage.width,
      height: post.coverImage.height,
      alt: post.coverImage.alt,
    },
  })
  return {
    ...base,
    authors: [{ name: post.author.name }],
    openGraph: {
      ...base.openGraph,
      type: 'article',
      publishedTime: post.datePublished,
      authors: [post.author.name],
    },
  }
}

const IMAGE_SIZES = '(max-width: 560px) calc(100vw - 48px), 512px'
// Side-by-side photos: stacked full width below 600px, half the column above
const PAIR_IMAGE_SIZES = '(max-width: 599px) calc(100vw - 48px), 336px'

function Figure({ figure, sizes, preload, className, imageClassName }: {
  figure: JournalFigure; sizes: string; preload: boolean; className: string; imageClassName: string
}) {
  return (
    <figure className={className}>
      <Image
        src={figure.src}
        alt={figure.alt}
        width={figure.width}
        height={figure.height}
        sizes={sizes}
        className={imageClassName}
        style={{ '--ratio': figure.width / figure.height } as React.CSSProperties}
        preload={preload}
      />
      <figcaption className={styles.caption} dangerouslySetInnerHTML={{ __html: figure.captionHtml }} />
    </figure>
  )
}

export default async function JournalPostPage({ params }: Props) {
  const post = getPost((await params).slug)
  if (!post) notFound()

  const coverUrl = `${SITE_URL}${post.coverImage.src}`

  const articleSchema = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: post.headline,
    description: post.description,
    image: [coverUrl],
    datePublished: post.datePublished,
    dateModified: post.dateModified ?? post.datePublished,
    author: {
      '@type': 'Person',
      name: post.author.name,
      jobTitle: post.author.jobTitle,
      worksFor: { '@type': 'Organization', name: SITE_NAME, url: SITE_URL },
    },
    publisher: {
      '@type': 'Organization',
      name: SITE_NAME,
      url: SITE_URL,
      logo: { '@type': 'ImageObject', url: `${SITE_URL}/apple-icon.png`, width: 180, height: 180 },
    },
    url: post.url,
    mainEntityOfPage: { '@type': 'WebPage', '@id': post.url },
  }

  const faqSchema = post.faq.length > 0 && {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: post.faq.map(q => ({
      '@type': 'Question',
      name: q.question,
      acceptedAnswer: { '@type': 'Answer', text: q.answer },
    })),
  }

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
      { '@type': 'ListItem', position: 2, name: 'Journal', item: `${SITE_URL}/journal` },
      { '@type': 'ListItem', position: 3, name: post.headline, item: post.url },
    ],
  }

  let firstFigure = true

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema) }} />
      {faqSchema && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />

      <div className="min-h-screen" style={{ background: 'linear-gradient(to bottom, #FAF0E2, #E0D5C5)' }}>
        <article className="pt-36 md:pt-44 pb-24 md:pb-32 px-6 md:px-10">
          <div className={styles.article}>
            <header>
              <nav aria-label="Breadcrumb" className="section-label">
                <Link href="/journal" className={styles.crumb}>Journal</Link>
              </nav>
              <h1 className={styles.headline}>{post.headline}</h1>
              <p className={styles.byline}>
                By {post.author.name} · Published{' '}
                <time dateTime={post.datePublished}>{formatPostDate(post.datePublished)}</time>
              </p>
            </header>

            <div className={`${styles.prose} mt-10 md:mt-12`}>
              {post.blocks.map((block, i) => {
                if (block.type === 'html') {
                  // The article's opening text gets the drop cap on its first paragraph (styles.lead)
                  return <div key={i} className={i === 0 ? styles.lead : undefined} dangerouslySetInnerHTML={{ __html: block.html }} />
                }
                const preload = firstFigure
                firstFigure = false
                if (block.type === 'pair') {
                  return (
                    <div key={i} className={styles.pair}>
                      {block.figures.map((figure, j) => (
                        <Figure key={j} figure={figure} sizes={PAIR_IMAGE_SIZES} preload={preload && j === 0}
                          className={`${styles.figure} ${styles.pairFigure}`} imageClassName={`${styles.figureImage} ${styles.pairImage}`} />
                      ))}
                    </div>
                  )
                }
                return (
                  <Figure key={i} figure={block} sizes={IMAGE_SIZES} preload={preload}
                    className={styles.figure} imageClassName={styles.figureImage} />
                )
              })}
            </div>
          </div>
        </article>
      </div>
    </>
  )
}
