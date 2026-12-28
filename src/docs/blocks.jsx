import { Badges, Code, Repertoire, Scoreboard, Specs, Status } from '../play/BotBlocks.jsx'
import Findings from '../insights/Findings.jsx'
import OpeningAutopsy from '../insights/OpeningAutopsy.jsx'
import Suggestions from '../insights/Suggestions.jsx'
import EngineSample from '../insights/EngineSample.jsx'
import QueryBlock from '../database/QueryBlock.jsx'

/** What a `block name` fence in a page of Docs draws. `scripts/validate-app-pages.mjs` reads the names here. */
export const BLOCKS = {
  badges: Badges,
  code: Code,
  specs: Specs,
  scoreboard: Scoreboard,
  repertoire: Repertoire,
  status: Status,
  findings: Findings,
  autopsy: () => <OpeningAutopsy />,
  suggestions: () => <Suggestions />,
  'engine-sample': () => <EngineSample />,
  query: QueryBlock,
}
