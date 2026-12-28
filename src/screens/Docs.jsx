import { useEffect, useMemo } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { Button } from '@kolkrabbi/kol-component'
import { MarkdownBody, headingId } from '@kolkrabbi/kol-framework'
import { DocsArticle } from '@kolkrabbi/kol-shell'
import { BLOCKS } from '../docs/blocks.jsx'
import { DOCS } from '../docs/pages.js'
import { SCREENS, useFrame } from './Frame.jsx'

const PICTURES = Object.fromEntries(Object.entries(import.meta.glob('../docs/_assets/*', { query: '?url', import: 'default', eager: true })).map(([file, url]) => [file.split('/').at(-1), url]))

const folderOf = (name) => ({ at: `docs/${name}`, label: `${name[0].toUpperCase()}${name.slice(1).replace(/-/g, ' ')}`, icon: SCREENS.find((s) => s.at === name)?.icon ?? 'folder' })

/** The rail's rows: the pages in order, those of a folder under the folder's name. */
const railOf = (path) => DOCS.reduce((rows, { at, label, icon, folder }) => {
  const row = { at, label, icon, href: path(at) }
  if (!folder) return [...rows, row]
  const open = rows.find((r) => r.at === `docs/${folder}`)
  if (!open) return [...rows, { ...folderOf(folder), pages: [row] }]
  open.pages.push(row)
  return rows
}, [])

const renderLink = ({ href, children }) => (href.startsWith('/') ? <Link to={href} className="text-accent-primary underline decoration-1 underline-offset-2 hover:decoration-2">{children}</Link> : undefined)

/**
 * A page of Docs: the markdown file at this address, drawn as a written page.
 *
 * @param {ReactNode} [byline]  over the reading time
 * @param {ReactNode} [meta]    under it
 */
export default function Docs({ byline, meta }) {
  const { phone, path } = useFrame()
  const navigate = useNavigate()
  const { pathname, hash, key } = useLocation()
  const page = DOCS.find((p) => path(p.at) === pathname.replace(/\/$/, ''))
  const pages = useMemo(() => railOf(path), [path])
  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView({ block: 'start' })
    else document.querySelector('[data-reader-text]')?.scrollTo(0, 0)
  }, [hash, key])
  if (!page) return <Navigate to={path(DOCS[0].at)} replace />
  const resolve = ({ name, heading, embed }) => {
    if (embed) return PICTURES[name]
    const to = name ? DOCS.find((p) => p.name === name) : page
    return to && `${path(to.at)}${heading ? `#${headingId(heading)}` : ''}`
  }
  return (
    <DocsArticle current={page.at} file="Chess" pages={pages} foldersOpen="current" onNavigate={(href) => navigate(href)} phone={phone}
      title={page.title} lede={page.lede} byline={byline} meta={meta}
      crumbs={[{ label: 'Chess', onPress: () => navigate(path('')) }, 'Docs', page.folder && folderOf(page.folder).label, page.label].filter(Boolean)}
      actions={!page.folder && <Button variant="outline" size="xs" onClick={() => navigate(path('play'), { state: { act: 'new', at: Date.now() } })}>Play the bot</Button>}>
      <MarkdownBody variant="article" source={page.source} resolve={resolve} blocks={BLOCKS} renderLink={renderLink} />
    </DocsArticle>
  )
}
