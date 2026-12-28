let queued = null
export const queueGame = (game) => { queued = game }
export const takeQueuedGame = () => { const g = queued; queued = null; return g }
