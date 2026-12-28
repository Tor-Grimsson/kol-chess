import openingsTsv from './openings.tsv?raw'
import { buildOpeningIndex } from './openingBook'

let indexPromise = null

export const loadOpeningIndex = () => {
  if (!indexPromise) {
    indexPromise = Promise.resolve().then(() => buildOpeningIndex(openingsTsv))
  }
  return indexPromise
}
