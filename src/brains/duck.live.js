import * as duckdb from '@duckdb/duckdb-wasm'
import duckdbWasm from '@duckdb/duckdb-wasm/dist/duckdb-mvp.wasm?url'
import mvpWorker from '@duckdb/duckdb-wasm/dist/duckdb-browser-mvp.worker.js?url'
import duckdbWasmEh from '@duckdb/duckdb-wasm/dist/duckdb-eh.wasm?url'
import ehWorker from '@duckdb/duckdb-wasm/dist/duckdb-browser-eh.worker.js?url'
import { loadFullDataset } from '../data/sample-games.js'

const MANUAL_BUNDLES = {
  mvp: { mainModule: duckdbWasm, mainWorker: mvpWorker },
  eh: { mainModule: duckdbWasmEh, mainWorker: ehWorker },
}

const INGEST = `
CREATE TABLE games AS
SELECT
  to_timestamp(endTime)  AS played_at,
  month,
  rated,
  timeClass              AS time_class,
  timeControl            AS time_control,
  playerColor            AS color,
  playerResult           AS result,
  player.rating          AS player_rating,
  opponent.username      AS opponent,
  opponent.rating        AS opponent_rating,
  eco,
  url
FROM read_json_auto('games.json')
`

const ARROW_TO_SQL = [
  [/^Utf8|^LargeUtf8/, 'VARCHAR'],
  [/^Int64|^Uint64/, 'BIGINT'],
  [/^Int(8|16|32)|^Uint(8|16|32)/, 'INTEGER'],
  [/^Float/, 'DOUBLE'],
  [/^Decimal/, 'DECIMAL'],
  [/^Bool/, 'BOOLEAN'],
  [/^Timestamp/, 'TIMESTAMP'],
  [/^Date/, 'DATE'],
]

const sqlType = (arrow) => ARROW_TO_SQL.find(([re]) => re.test(arrow))?.[1] ?? arrow.toUpperCase()

let ready = null

export const getDb = () => {
  ready ??= (async () => {
    const bundle = await duckdb.selectBundle(MANUAL_BUNDLES)
    const worker = new Worker(bundle.mainWorker)
    const db = new duckdb.AsyncDuckDB(new duckdb.ConsoleLogger(duckdb.LogLevel.WARNING), worker)
    await db.instantiate(bundle.mainModule, bundle.pthreadWorker)
    const games = await loadFullDataset()
    await db.registerFileText('games.json', JSON.stringify(games))
    const conn = await db.connect()
    await conn.query(INGEST)
    return { conn, rowCount: games.length }
  })()
  return ready
}

export const runQuery = async (sql) => {
  const { conn } = await getDb()
  const t0 = performance.now()
  const table = await conn.query(sql)
  const ms = Math.round(performance.now() - t0)
  const columns = table.schema.fields.map((f) => f.name)
  const types = table.schema.fields.map((f) => sqlType(String(f.type)))
  const rows = table.toArray().map((row) => row.toJSON())
  return { columns, types, rows, ms }
}
