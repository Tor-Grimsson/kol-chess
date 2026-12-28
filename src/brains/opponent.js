import { LIVE } from './mode.js'

const twin = () => (LIVE ? import('./opponent.live.js') : import('./opponent.fixture.js'))

export const modelMove = async (fen, opts) => (await twin()).modelMove(fen, opts)
