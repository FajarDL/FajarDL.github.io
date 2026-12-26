import type { Project } from '../contracts'

export const commands = [
  'help',
  'whoami',
  'about',
  'skills',
  'projects',
  'open',
  'github',
  'linkedin',
  'achievements',
  'clear',
  'exit',
] as const
export type Command = (typeof commands)[number]
export interface Reply {
  name?: Command
  text: string
  action?: 'clear' | 'exit' | 'navigate' | 'link'
  href?: string
}
export function parseCommand(
  input: string,
  projects: Project[],
  earned: string[] = [],
): Reply {
  const [verb, slug, ...extra] = input.trim().toLowerCase().split(/\s+/)
  if (!commands.some((c) => c === verb))
    return { text: 'Perintah tidak dikenal. Ketik help.' }
  if (extra.length || (verb !== 'open' && slug))
    return { text: 'Argumen tidak sesuai. Ketik help.' }
  switch (verb) {
    case 'open': {
      const project = projects.find((p) => p.slug === slug)
      if (!project || !slug || !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug))
        return {
          text: 'Gunakan open <slug>. Ketik help untuk melihat slug proyek.',
        }
      return {
        name: verb,
        text: project.title,
        href: '/projects/' + project.slug + '/',
        action: 'navigate',
      }
    }
    case 'help':
      return {
        name: verb,
        text:
          'Perintah tersedia: ' +
          commands.map((c) => (c === 'open' ? 'open <slug>' : c)).join(', ') +
          '. ' +
          projects.map((p) => p.title + ' → ' + p.slug).join(' · '),
      }
    case 'whoami':
      return { name: verb, text: 'Fajar Daya Lutfiana · Generalis teknologi' }
    case 'about':
      return {
        name: verb,
        text: 'Saya suka mencoba beberapa pendekatan untuk memahami cara kerja sebuah sistem. Belakangan ini, saya tertarik pada kecerdasan buatan dan keamanan siber.',
      }
    case 'skills':
      return {
        name: verb,
        text:
          [...new Set(projects.flatMap((p) => p.technologies))].join(', ') ||
          'Belum ada teknologi proyek.',
      }
    case 'projects':
      return {
        name: verb,
        text: projects.map((p) => p.title).join(', ') || 'Belum ada proyek.',
      }
    case 'github':
    case 'linkedin': {
      const href =
        verb === 'github'
          ? 'https://github.com/FajarDL'
          : 'https://www.linkedin.com/in/fajar-daya-lutfiana-524550330/'
      return { name: verb, text: href, action: 'link', href }
    }
    case 'achievements':
      return { name: verb, text: earned.join(', ') || 'Belum ada lencana.' }
    case 'clear':
    case 'exit':
      return { name: verb, text: '', action: verb }
    default:
      return { text: 'Perintah tidak dikenal. Ketik help.' }
  }
}
