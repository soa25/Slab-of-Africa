// Artist page bios. Server-only: reads content/artists/<folder>/<file>.md at build time.
//
// File layout:
//   # Name
//   Subtitle line
//
//   ## Section heading
//   Paragraphs, and "> quotes", in Markdown
//   ## Next section ...

import fs from 'node:fs'
import path from 'node:path'
import { Marked } from 'marked'

const md = new Marked({ gfm: true })

export interface BioSection {
  heading: string
  /** Body HTML, without the heading */
  html: string
}

export interface ArtistBio {
  name: string
  subtitle: string
  sections: BioSection[]
  /** The first sentence of the first paragraph, as plain text */
  firstSentence: string
}

export function getArtistBio(relativePath: string): ArtistBio {
  const raw = fs.readFileSync(path.join(process.cwd(), 'content', 'artists', relativePath), 'utf8').replace(/\r\n/g, '\n')
  const head = raw.match(/^# (.+)\n(.+)\n/)
  if (!head) throw new Error(`Artist bio "${relativePath}": must start with "# Name" and a subtitle line`)

  const sections = raw
    .slice(head[0].length)
    .split(/^## /m)
    .slice(1)
    .map(chunk => {
      const nl = chunk.indexOf('\n')
      return { heading: chunk.slice(0, nl).trim(), html: md.parse(chunk.slice(nl + 1).trim()) as string }
    })

  const firstParagraph = raw.slice(head[0].length).split(/^## .*$/m)[1].trim().split(/\n\s*\n/)[0]
  const firstSentence = firstParagraph.replace(/\s+/g, ' ').match(/^.+?[.!?](?=\s|$)/)?.[0] ?? firstParagraph

  return { name: head[1].trim(), subtitle: head[2].trim(), sections, firstSentence }
}
