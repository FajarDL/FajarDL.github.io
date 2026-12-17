// Server-side Astro build only. Never import this from a hydrated component.
import { sync, validate, type Snapshot } from '../integrations/github'
import { projects as curated } from './projects'
const excluded: number[] = []
const snapshot: Snapshot =
  process.env.PORTFOLIO_SYNC === '1'
    ? await sync(fetch, process.env.GITHUB_TOKEN, excluded)
    : {
        projects: validate(curated),
        activity: { status: 'unavailable', fetchedAt: null },
      }
export const { projects, activity } = snapshot
