import { LIVE } from './mode.js'
import FixtureEngine from './stockfish.fixture.js'

const ENGINE = `${import.meta.env?.BASE_URL ?? '/'}engine/stockfish-18-lite-single`
const ENGINE_URL = `${ENGINE}.js#${ENGINE}.wasm`

export const spawnEngine = () => (LIVE ? new Worker(ENGINE_URL) : new FixtureEngine())
