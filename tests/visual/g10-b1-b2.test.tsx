import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import type { Activity, Catalog } from '../../src/contracts'
import { projects } from '../../src/data/projects'
import {
  CaseStudyDetailB2,
  PortfolioHomeB1B2,
} from '../../src/ui/PortfolioB1B2'

const sampleCatalog: Catalog = {
  projects,
  activeCategories: [],
  activeTechnologies: [],
  query: '',
}

const sampleActivity: Activity = {
  status: 'ready',
  fetchedAt: '2026-12-20',
  publicRepos: 12,
  stars: 18,
  languages: [
    { name: 'TypeScript', bytes: 42000 },
    { name: 'Python', bytes: 21000 },
  ],
  recent: [],
  calendar: Array.from({ length: 28 }, (_, i) => ({
    date: `2026-11-${String(i + 1).padStart(2, '0')}`,
    count: i % 7,
  })),
}

describe('G10 B1 x B2 components', () => {
  it('renders PortfolioHomeB1B2 with single name, profil.png, TimAI featured, and no removed UI', () => {
    const html = renderToStaticMarkup(
      <PortfolioHomeB1B2
        name="Fajar Daya Lutfiana"
        catalog={sampleCatalog}
        activity={sampleActivity}
        preferences={{ qualityRequested: 'auto', qualityEffective: 'medium' }}
      />,
    )

    expect(html).toContain('Fajar Daya')
    expect(html).toContain('Lutfiana')
    expect(html).toContain('/visual/profil.png')
    expect(html).toContain('TimAI API')
    expect(html).toContain('/projects/timai-api/')
    expect(html).toContain('SI-ROTASI')
    expect(html).toContain('Bot Tanya Jawab Discord')
    expect(html).toContain('BacaBaca')
    expect(html).toContain('role="grid"')
    expect(html).toContain('role="row"')
    expect(html).toContain('role="gridcell"')

    // Removed elements must not appear
    expect(html).not.toContain('HybridCore')
    expect(html).not.toContain('Kualitas Grafis')
    expect(html).not.toContain('Pencapaian')
    expect(html).not.toContain('Kontak Pertama')
  })

  it('handles empty catalog and unavailable activity gracefully', () => {
    const html = renderToStaticMarkup(
      <PortfolioHomeB1B2
        name="Fajar Daya Lutfiana"
        catalog={{
          projects: [],
          activeCategories: [],
          activeTechnologies: [],
          query: '',
        }}
        activity={{ status: 'unavailable', fetchedAt: null }}
        preferences={{ qualityRequested: 'low', qualityEffective: 'low' }}
      />,
    )

    expect(html).toContain('Belum ada proyek yang ditampilkan.')
    expect(html).toContain('Aktivitas belum tersedia.')
    expect(html).not.toContain('role="grid"')
  })

  it('renders long project titles and CaseStudyDetailB2 with back link', () => {
    const longProject = {
      ...projects[0],
      id: 'long-1',
      slug: 'long-repo',
      title: 'DataMiningAssociationRuleRecommendationEngineService',
    }
    const homeHtml = renderToStaticMarkup(
      <PortfolioHomeB1B2
        name="Fajar Daya Lutfiana"
        catalog={{
          projects: [longProject],
          activeCategories: [],
          activeTechnologies: [],
          query: '',
        }}
        activity={{ status: 'empty', fetchedAt: '2026-12-20' }}
        preferences={{ qualityRequested: 'auto', qualityEffective: 'medium' }}
      />,
    )
    expect(homeHtml).toContain(
      'DataMiningAssociationRuleRecommendationEngineService',
    )

    const detailHtml = renderToStaticMarkup(
      <CaseStudyDetailB2 project={longProject} projects={[longProject]} />,
    )
    expect(detailHtml).toContain('/#katalog-proyek')
    expect(detailHtml).toContain(
      'DataMiningAssociationRuleRecommendationEngineService',
    )
    expect(detailHtml).toContain('Masalah')
    expect(detailHtml).toContain('Solusi')
  })
})
