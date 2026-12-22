// Journal posts. Server-only: reads the Markdown files at build time.
//
// To add a post:
//   1. Put the text in content/journal/<slug>.md (first line "# Headline").
//   2. Put the photos in public/images/journal/<slug>/.
//   3. Add an entry to POSTS below. In the text, a photo is a line like
//      &#91;image: Alt text for the photo\]  followed by its caption paragraph.
//      `photos` maps the start of that alt text to the file.

import fs from 'node:fs'
import path from 'node:path'
import { Marked } from 'marked'
import { SITE_URL } from './seo'

export interface JournalPhoto {
  /** The placeholder's alt text starts with this */
  match: string
  file: string
  width: number
  height: number
}

export interface JournalPostMeta {
  slug: string
  /** <title>, before the " | Slab of Africa" template */
  seoTitle: string
  /** Meta description and the summary on the Journal index */
  description: string
  /** YYYY-MM-DD */
  datePublished: string
  /** YYYY-MM-DD, when the article was last edited (Article structured data); defaults to datePublished */
  dateModified?: string
  author: { name: string; jobTitle: string }
  /** One of `photos`: the cover on the index and the share image */
  cover: string
  photos: JournalPhoto[]
}

export const POSTS: JournalPostMeta[] = [
  {
    slug: 'what-is-shona-sculpture',
    seoTitle: 'What Is Shona Sculpture? History, Stones and Artists',
    description:
      "Shona sculpture is Zimbabwe's modern stone carving movement, born in the 1950s and shown at MoMA and the Musée Rodin. Its history, stones and artists.",
    datePublished: '2026-12-04',
    dateModified: '2026-12-22',
    author: { name: 'Shaan', jobTitle: 'Founder of Slab of Africa' },
    cover: 'Pretty Woman',
    photos: [
      { match: 'Pretty Woman', file: 'pretty-woman-simon-chidharara-serpentine-sculpture.webp', width: 1086, height: 1448 },
      { match: 'Interconnected', file: 'interconnected-blessing-mutukwa-springstone-sculpture.webp', width: 1024, height: 1536 },
      { match: 'Eternal Flame', file: 'eternal-flame-timothy-gwaravaza-aventurine-sculpture.webp', width: 1086, height: 1448 },
      { match: 'Flame Lily', file: 'flame-lily-owen-mulungisi-dolomite-sculpture.webp', width: 1086, height: 1448 },
      { match: 'Apple of My Eye', file: 'apple-of-my-eye-dominic-benhura-springstone-sculpture.webp', width: 1600, height: 2133 },
      { match: 'Lovers', file: 'lovers-lovemore-bonjisi-cobalt-stone-sculpture.webp', width: 1600, height: 2400 },
    ],
  },
]

export interface JournalFigure {
  src: string
  width: number
  height: number
  alt: string
  captionHtml: string
}

export type JournalBlock =
  | { type: 'html'; html: string }
  | ({ type: 'figure' } & JournalFigure)
  /** Two photos with nothing between them in the Markdown: shown side by side */
  | { type: 'pair'; figures: [JournalFigure, JournalFigure] }

export interface JournalPost extends JournalPostMeta {
  headline: string
  url: string
  coverImage: { src: string; width: number; height: number; alt: string }
  blocks: JournalBlock[]
  faq: { question: string; answer: string }[]
}

const CONTENT_DIR = path.join(process.cwd(), 'content', 'journal')

// GitHub-flavoured Markdown (tables, autolinks). Tables get a wrapper so they can scroll on narrow screens.
const md = new Marked({ gfm: true })
md.use({
  hooks: {
    postprocess(html) {
      return html.replace(/<table>/g, '<div class="journal-table"><table>').replace(/<\/table>/g, '</table></div>')
    },
  },
})

// &#91;image: alt text\]  (a whole line), then a blank line, then the caption paragraph
const PHOTO_RE = /^&#91;image:\s*([\s\S]+?)\\\]\s*\n\s*\n([^\n]+)\n?/gm

const photoDir = (slug: string) => `/images/journal/${slug}`

function findPhoto(meta: JournalPostMeta, alt: string): JournalPhoto {
  const photo = meta.photos.find(p => alt.startsWith(p.match))
  if (!photo) throw new Error(`Journal "${meta.slug}": no photo matches "${alt.slice(0, 40)}…"`)
  return photo
}

/** Plain text of a bit of inline Markdown, for structured data */
function plainText(inline: string): string {
  return inline
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/<([^>@\s]+@[^>\s]+)>/g, '$1')
    .replace(/(\*\*|__)(.+?)\1/g, '$2')
    .replace(/(\*|_)(.+?)\1/g, '$2')
    .trim()
}

function parseFaq(body: string) {
  const start = body.search(/^## Frequently asked questions\s*$/m)
  if (start === -1) return []
  const rest = body.slice(start).split('\n').slice(1).join('\n')
  const end = rest.search(/^## /m)
  const section = end === -1 ? rest : rest.slice(0, end)
  return section
    .split(/\n\s*\n/)
    .map(p => p.trim().match(/^\*\*(.+?)\*\*\s+([\s\S]+)$/))
    .filter((m): m is RegExpMatchArray => m !== null)
    .map(m => ({ question: plainText(m[1]), answer: plainText(m[2].replace(/\s*\n\s*/g, ' ')) }))
}

export function getPost(slug: string): JournalPost | undefined {
  const meta = POSTS.find(p => p.slug === slug)
  if (!meta) return undefined

  const raw = fs.readFileSync(path.join(CONTENT_DIR, `${slug}.md`), 'utf8').replace(/\r\n/g, '\n')

  // First line is the headline; it's shown in the page header, not repeated in the body
  const h1 = raw.match(/^# (.+)\n/)
  if (!h1) throw new Error(`Journal "${slug}": the file must start with "# Headline"`)
  const headline = h1[1].trim()
  const body = raw.slice(h1[0].length)

  const blocks: JournalBlock[] = []
  let last = 0
  for (const m of body.matchAll(PHOTO_RE)) {
    const before = body.slice(last, m.index)
    if (before.trim()) blocks.push({ type: 'html', html: md.parse(before) as string })
    const alt = m[1].replace(/\s+/g, ' ').trim()
    const photo = findPhoto(meta, alt)
    blocks.push({
      type: 'figure',
      src: `${photoDir(slug)}/${photo.file}`,
      width: photo.width,
      height: photo.height,
      alt,
      captionHtml: md.parseInline(m[2].trim()) as string,
    })
    last = m.index! + m[0].length
  }
  const tail = body.slice(last)
  if (tail.trim()) blocks.push({ type: 'html', html: md.parse(tail) as string })

  const cover = meta.photos.find(p => p.match === meta.cover)!
  const coverFigure = blocks.find(
    (b): b is Extract<JournalBlock, { type: 'figure' }> => b.type === 'figure' && b.alt.startsWith(cover.match),
  )

  // Two photos in a row (no text between them) become a side-by-side pair; a third in a row stays on its own
  const grouped: JournalBlock[] = []
  for (const block of blocks) {
    const prev = grouped[grouped.length - 1]
    if (block.type === 'figure' && prev?.type === 'figure') {
      const { type: _a, ...first } = prev
      const { type: _b, ...second } = block
      grouped[grouped.length - 1] = { type: 'pair', figures: [first, second] }
    } else {
      grouped.push(block)
    }
  }

  return {
    ...meta,
    headline,
    url: `${SITE_URL}/journal/${slug}`,
    coverImage: {
      src: `${photoDir(slug)}/${cover.file}`,
      width: cover.width,
      height: cover.height,
      alt: coverFigure?.alt ?? headline,
    },
    blocks: grouped,
    faq: parseFaq(body),
  }
}

/** Every post, newest first */
export function getAllPosts(): JournalPost[] {
  return POSTS.map(p => getPost(p.slug)!).sort((a, b) => b.datePublished.localeCompare(a.datePublished))
}

/** "10 December 2026" */
export function formatPostDate(date: string): string {
  return new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(
    new Date(`${date}T00:00:00Z`),
  )
}
