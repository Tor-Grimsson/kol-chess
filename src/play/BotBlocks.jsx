import { useEffect, useState } from 'react'
import { CodeBlock, Badge, SpecList } from '@kolkrabbi/kol-component'

const SOURCES = import.meta.glob('../../train/*.py', { query: '?raw', import: 'default', eager: true })

const files = new Map()
const getJson = (path) => {
  if (!files.has(path)) files.set(path, fetch(`${import.meta.env.BASE_URL}${path}`).then((r) => {
    if (!r.ok) throw new Error(`${path}: HTTP ${r.status}`)
    return r.json()
  }))
  return files.get(path)
}
const useJson = (path) => {
  const [read, setRead] = useState({ data: null, missing: false })
  useEffect(() => {
    let alive = true
    getJson(path).then((data) => alive && setRead({ data, missing: false }), () => alive && setRead({ data: null, missing: true }))
    return () => { alive = false }
  }, [path])
  return read
}
const useModel = () => useJson('models/personality.json')
const useBook = () => useJson('books/style-book.json').data?.meta

const excerpt = (src, name) => {
  const start = src.search(new RegExp(`^(def|class) ${name}\\b`, 'm'))
  if (start < 0) return `# ${name} not found`
  const rest = src.slice(start)
  const end = rest.search(/\n(?=(def|class) |\w)/)
  return (end < 0 ? rest : rest.slice(0, end)).trimEnd()
}

const pct = (v) => (typeof v === 'number' ? `${(v * 100).toFixed(2)}%` : 'not measured')
const repertoireLine = (moves) =>
  moves
    .filter((m) => m.p >= 0.01)
    .map((m) => `${m.san} ${(m.p * 100).toFixed(0)}%`)
    .join(', ')

/** The values a page writes as `{name}`, from the trained model and the opening book. */
const LIVE = {
  parameters: (model) => (model ? `2,360,482 (${model.size_mb} MB as ONNX)` : '2,360,482'),
  'model-file': (model) => (model ? `public/models/personality.onnx, ${model.size_mb} MB` : 'not built'),
  model: (model) => (model ? `trained, ${pct(model.move_match)} move match` : 'not trained'),
  'move-match': (model) => pct(model?.move_match),
  'top-3': (model) => pct(model?.top3),
  baseline: (model) => pct(model?.baseline),
  lift: (model) => (model?.move_match && model.baseline ? `${(model.move_match / model.baseline).toFixed(1)}×` : 'not measured'),
  'rating-used': (model) => (typeof model?.conditioning_flip === 'number' ? `asked at 1100 and at 1900, the top move differs on ${pct(model.conditioning_flip)} of positions` : 'not measured'),
  'trained-for': (model) => (model?.epoch ? `${model.epoch} epoch${model.epoch > 1 ? 's' : ''}` : 'not recorded'),
  'first-move': (model) => repertoireLine(model.repertoire.start),
  'after-e4-e5': (model) => repertoireLine(model.repertoire.after_e4_e5),
  positions: (model, book) => book.positions.toLocaleString(),
  games: (model, book) => book.games.toLocaleString(),
}

function Rows({ source, model, book }) {
  const items = source.split('\n').map((line) => {
    const [, label, value] = /^(.*?): (.*)$/.exec(line)
    return { label, value: value.replace(/\{([\w-]+)\}/g, (raw, name) => (LIVE[name] ? LIVE[name](model, book) : raw)) }
  })
  return <SpecList items={items} />
}

/** Rows of `Label: value`, one a line. */
export function Specs({ source }) {
  return <Rows source={source} model={useModel().data} />
}

/** A badge a line, then the model's own. */
export function Badges({ source }) {
  const { data: model } = useModel()
  return (
    <div className="flex flex-wrap gap-2">
      {source.split('\n').map((line) => <Badge key={line} variant="secondary" size="sm">{line}</Badge>)}
      <Badge variant={model ? 'success' : 'outline'} size="sm">
        {model ? `${pct(model.move_match)} move match` : 'no model trained yet'}
      </Badge>
    </div>
  )
}

/** A function of a training file, read from the file at build: the file on the first line, its name on the second. */
export function Code({ source }) {
  const [file, name] = source.split('\n')
  return <CodeBlock language="python" filename={file} size="sm" code={excerpt(SOURCES[`../../${file}`] ?? '', name)} />
}

export function Scoreboard({ source }) {
  const { data: model, missing } = useModel()
  if (missing) {
    return (
      <p>
        No model has been trained into <code>public/models/</code> yet, so there is nothing to
        report here. Run <code>train/finetune.py</code> then <code>train/export.py</code>.
      </p>
    )
  }
  return model && <Rows source={source} model={model} />
}

export function Repertoire({ source }) {
  const { data: model } = useModel()
  return model?.repertoire ? <Rows source={source} model={model} /> : <p>No model trained yet.</p>
}

export function Status({ source }) {
  const { data: model } = useModel()
  const book = useBook()
  return book ? <Rows source={source} model={model} book={book} /> : null
}
