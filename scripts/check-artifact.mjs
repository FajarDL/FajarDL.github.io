// Run inside the trusted build step, before the public artifact can be uploaded.
import { readFile, readdir } from 'node:fs/promises'
import { join } from 'node:path'

const forbidden = [
  process.env.GITHUB_TOKEN,
  process.env.CF_ANALYTICS_TOKEN,
  process.env.CF_ACCOUNT_ID,
  process.env.CF_SITE_TAG === process.env.CF_BEACON_TOKEN
    ? undefined
    : process.env.CF_SITE_TAG,
  'rumPageloadEventsAdaptiveGroups',
  'CF_ANALYTICS_TOKEN',
].filter(Boolean)

for (const file of await readdir('dist', {
  recursive: true,
  withFileTypes: true,
})) {
  if (file.isSymbolicLink() || file.name.endsWith('.map'))
    throw Error('Unexpected file in artifact')
  if (!file.isFile()) continue
  const bytes = await readFile(join(file.parentPath, file.name))
  if (forbidden.some((value) => bytes.includes(value)))
    throw Error('Private value found in build output')
}
