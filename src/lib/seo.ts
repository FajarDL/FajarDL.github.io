import type { Project } from '../contracts'
export const owner = 'Fajar Daya Lutfiana'

export function structuredData(canonical: URL, project?: Project) {
  const context = 'https://schema.org'
  if (project)
    return {
      '@context': context,
      '@type': 'SoftwareSourceCode',
      name: project.title,
      url: canonical.href,
      codeRepository: project.repoUrl,
      description: project.summary,
      inLanguage: 'id',
    }
  return {
    '@context': context,
    '@type': 'Person',
    name: owner,
    url: canonical.href,
    sameAs: [
      'https://github.com/FajarDL',
      'https://www.linkedin.com/in/fajar-daya-lutfiana-524550330/',
    ],
  }
}

// HTML treats a closing script tag as markup even inside JSON strings.
export const jsonLd = (data: unknown) =>
  JSON.stringify(data).replaceAll('<', '\\u003c')
