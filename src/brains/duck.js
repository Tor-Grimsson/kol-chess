import { LIVE } from './mode.js'

export { SCHEMA } from './schema.js'

const twin = () => (LIVE ? import('./duck.live.js') : import('./duck.fixture.js'))

export const getDb = async () => (await twin()).getDb()
export const runQuery = async (sql) => (await twin()).runQuery(sql)
