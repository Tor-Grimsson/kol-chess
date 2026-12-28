import { createContext, useContext } from 'react'
import { Badge, Table, Text } from '@kolkrabbi/kol-component'
import { IconLoader } from '@kolkrabbi/kol-icons'

const KIND = {
  weakness: { icon: 'alert-triangle', label: 'Weakness', badge: 'warning' },
  strength: { icon: 'check', label: 'Strength', badge: 'success' },
  note: { icon: 'info', label: 'Note', badge: 'info' }
}

const EVIDENCE_COLUMNS = [
  {
    header: 'MEASURE',
    accessor: 'k',
    className: 'kol-table-cell-text',
    render: (r) => <Text ink="body">{r.k}</Text>
  },
  {
    header: 'VALUE',
    accessor: 'v',
    className: 'kol-table-cell-text',
    render: (r) => <span>{r.v}</span>
  }
]

const Finding = ({ f }) => (
  <section>
    <h2 id={`ins-${f.id}`} className="flex items-center gap-2">
      <IconLoader name={KIND[f.kind].icon} size={20} className="shrink-0 text-oq-64" />
      <span className="min-w-0" data-heading-text>{f.title}</span>
      <Badge variant={KIND[f.kind].badge} size="sm">{KIND[f.kind].label}</Badge>
    </h2>
    <p>{f.line}</p>
    <Table columns={EVIDENCE_COLUMNS} rows={f.evidence.map(([k, v]) => ({ k, v }))} />
  </section>
)

/** What `diagnose` found in the games the page's filter leaves, from the Insights screen. */
export const FindingsContext = createContext(null)

/** A chapter for each finding; its heading comes from the games, so the block draws it. */
export default function Findings() {
  return useContext(FindingsContext)?.findings.map((f) => <Finding key={f.id} f={f} />)
}
