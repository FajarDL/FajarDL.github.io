import { z } from 'astro/zod'
import type { Activity, Project } from '../contracts'
import { projects as curated } from '../data/projects'

// Stable GitHub repository IDs. Names can change independently of public routes.
const identities: Record<string, number> = {
  'TimAI-API': 1488548715,
  'pj-matkul': 1381011167,
  'bot-qna-matkul-discord': 1372737037,
  BacaBaca: 1393265815,
}
const count = z.int().nonnegative()
const text = z.string().trim().min(1)
const repo = z.object({
  id: z.int().positive(),
  name: z
    .string()
    .regex(/^[\w.-]+$/)
    .refine((s) => s !== '.' && s !== '..'),
  owner: z.object({ id: z.literal(64673909), login: z.literal('FajarDL') }),
  private: z.literal(false),
  fork: z.boolean(),
  archived: z.boolean(),
  stargazers_count: count,
  topics: z.array(text),
  language: text.nullable(),
  pushed_at: z.iso.datetime().nullable(),
})
type Repo = z.infer<typeof repo>
const project = z.object({
  id: text,
  slug: z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/),
  title: text,
  summary: text,
  repoUrl: z.string().regex(/^https:\/\/github\.com\/FajarDL\/[\w.-]+$/),
  categories: z.array(text),
  technologies: z.array(text),
  featured: z.boolean(),
  demoUrl: z.url({ protocol: /^https$/ }).optional(),
  image: text.optional(),
  alt: text.optional(),
  problem: text.optional(),
  solution: text.optional(),
  role: text.optional(),
  challenges: text.optional(),
  lessons: text.optional(),
})
export function validate(items: Project[]) {
  const valid = z.array(project).parse(items)
  for (const key of ['id', 'slug', 'repoUrl'] as const) {
    if (new Set(valid.map((p) => p[key].toLowerCase())).size !== valid.length)
      throw Error('Duplikat ' + key)
  }
  return valid
}
const url = (r: Repo) => 'https://github.com/FajarDL/' + r.name
export function selectProjects(
  repos: Repo[],
  excluded: readonly number[] = [],
  local = curated,
) {
  const eligible = repos.filter(
    (r) =>
      !r.private &&
      !r.fork &&
      !r.archived &&
      !excluded.includes(r.id) &&
      r.name.toLowerCase() !== 'fajardl.github.io',
  )
  const selected: Project[] = []
  for (const p of validate(local)) {
    const r = eligible.find((r) => r.id === identities[p.id])
    if (r)
      selected.push({
        ...p,
        repoUrl: url(r),
        featured: p.featured || r.topics.includes('featured'),
      })
  }
  for (const r of eligible) {
    if (
      Object.values(identities).includes(r.id) ||
      !r.topics.includes('portfolio')
    )
      continue
    selected.push({
      id: String(r.id),
      slug: 'repo-' + r.id,
      title: r.name,
      repoUrl: url(r),
      summary: 'Repositori publik ' + r.name + ' milik FajarDL.',
      categories: [],
      technologies: r.language ? [r.language] : [],
      featured: r.topics.includes('featured'),
    })
  }
  return validate(selected)
}

const day = z.object({ date: z.iso.date(), contributionCount: count })
const response = z.object({
  data: z.object({
    user: z.object({
      contributionsCollection: z.object({
        contributionCalendar: z.object({
          weeks: z.array(z.object({ contributionDays: z.array(day) })),
        }),
      }),
    }),
  }),
  errors: z.never().optional(),
})
export function calendar(input: unknown) {
  const days = response
    .parse(input)
    .data.user.contributionsCollection.contributionCalendar.weeks.flatMap(
      (w) => w.contributionDays,
    )
  if (
    days.length < 365 ||
    days.length > 367 ||
    days.some(
      (d, i) =>
        i > 0 && Date.parse(d.date) - Date.parse(days[i - 1].date) !== 86400000,
    )
  )
    throw Error('Kalender tidak lengkap')
  return days.map(({ date, contributionCount }) => ({
    date,
    count: contributionCount,
  }))
}
export type Snapshot = { projects: Project[]; activity: Activity }
export async function sync(
  request: typeof fetch,
  token?: string,
  excluded: readonly number[] = [],
): Promise<Snapshot> {
  const read = async (path: string, body?: string) => {
    const res = await request('https://api.github.com/' + path, {
      method: body ? 'POST' : 'GET',
      redirect: 'error',
      signal: AbortSignal.timeout(15000),
      headers: {
        Accept: 'application/vnd.github+json',
        ...(token ? { Authorization: 'Bearer ' + token } : {}),
      },
      body,
    })
    if (!res.ok) throw Error('GitHub HTTP ' + res.status)
    return res.json()
  }
  const total = z
    .object({ public_repos: count })
    .parse(await read('users/FajarDL')).public_repos
  const repos: Repo[] = []
  for (let page = 1; page <= Math.max(1, Math.ceil(total / 100)); page++) {
    const batch = z
      .array(repo)
      .parse(
        await read(
          'users/FajarDL/repos?type=owner&sort=full_name&per_page=100&page=' +
            page,
        ),
      )
    if (batch.length !== Math.min(100, total - repos.length))
      throw Error('Halaman repo tidak lengkap')
    repos.push(...batch)
  }
  if (new Set(repos.map((r) => r.id)).size !== total)
    throw Error('Daftar repo tidak konsisten')
  const projects = selectProjects(repos, excluded)
  const fetchedAt = new Date().toISOString()
  if (!total) return { projects, activity: { status: 'empty', fetchedAt } }
  const own = repos.filter((r) => !r.fork)
  const bytes = new Map<string, number>()
  for (const r of own) {
    const langs = z
      .record(text, count)
      .parse(await read('repos/FajarDL/' + r.name + '/languages'))
    for (const [name, size] of Object.entries(langs))
      bytes.set(name, (bytes.get(name) ?? 0) + size)
  }
  let days: ReturnType<typeof calendar> = []
  if (token) {
    try {
      days = calendar(
        await read(
          'graphql',
          JSON.stringify({
            query:
              '{user(login:"FajarDL"){contributionsCollection{contributionCalendar{weeks{contributionDays{date contributionCount}}}}}}',
          }),
        ),
      )
    } catch {
      console.warn('Kalender GitHub tidak tersedia. Grafik disembunyikan.')
    }
  }
  const recent = own
    .flatMap((r) =>
      r.pushed_at ? [{ title: r.name, url: url(r), date: r.pushed_at }] : [],
    )
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 5)
  return {
    projects,
    activity: {
      status: 'ready',
      fetchedAt,
      publicRepos: total,
      stars: own.reduce((s, r) => s + r.stargazers_count, 0),
      languages: Array.from(bytes, ([name, bytes]) => ({ name, bytes })).sort(
        (a, b) => b.bytes - a.bytes,
      ),
      recent,
      calendar: days,
    },
  }
}
