import { headingId } from '@kolkrabbi/kol-framework'

const FILES = import.meta.glob('./**/*.md', { query: '?raw', import: 'default', eager: true })
const bare = (part) => part.replace(/^\d+-/, '')

/**
 * The pages of Docs, read from this folder in its files' order: a page's address is its file's place without the
 * numbers. The head of a file holds `title`, and may hold `label` (the rail's name for it), `icon` and `lede`.
 */
export const DOCS = Object.keys(FILES).sort().map((file) => {
  const [, head = '', source] = /^(?:---\n([\s\S]*?)\n---\n)?([\s\S]*)$/.exec(FILES[file])
  const { title, label = title, icon, lede } = Object.fromEntries([...head.matchAll(/^(\w+): (.+)$/gm)].map(([, key, value]) => [key, value]))
  const parts = file.slice(2, -3).split('/').map(bare)
  const at = `docs/${parts.join('/')}`
  const chapters = [...source.matchAll(/^## (.+)$/gm)].map(([, text]) => ({ at: `${at}#${headingId(text)}`, title: text }))
  return { at, name: parts.at(-1), folder: parts.length > 1 ? parts[0] : undefined, title, label, icon, lede, source, chapters }
})

/** The database how-tos by title, the first one first. */
export const HOW_TOS = DOCS.filter((page) => page.folder === 'database').flatMap((page) => page.chapters.map((chapter) => ({ ...chapter, page: page.label })))
