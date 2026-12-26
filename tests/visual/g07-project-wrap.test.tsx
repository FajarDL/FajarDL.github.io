import { describe, expect, it } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import type { Project } from '../../src/contracts'
import { ProjectDetail } from '../../src/ui/Modules'

const longProject: Project = {
  id: 'long-repo',
  slug: 'data-mining-association-rule-recommendation-engine-service',
  title: 'DataMiningAssociationRuleRecommendationEngineService',
  repoUrl:
    'https://github.com/FajarDL/DataMiningAssociationRuleRecommendationEngineService',
  summary:
    'Layanan rekomendasi berbasis aturan asosiasi untuk repositori DataMiningAssociationRuleRecommendationEngineService tanpa pemotongan pada layar sempit.',
  categories: ['AI', 'Web'],
  technologies: ['Python', 'TypeScript'],
  featured: false,
  problem: 'Nama repositori panjang tanpa spasi dapat memicu overflow.',
  solution:
    'Pembungkusan [overflow-wrap:anywhere] menjaga tata letak tetap utuh.',
}

describe('G07-01 ProjectDetail long title and summary wrapping', () => {
  it('renders [overflow-wrap:anywhere] and min-w-0 on long project title and summary', () => {
    const html = renderToStaticMarkup(<ProjectDetail project={longProject} />)
    expect(html).toContain(
      'DataMiningAssociationRuleRecommendationEngineService',
    )
    expect(html).toContain('[overflow-wrap:anywhere]')
    expect(html).toContain('min-w-0')
    expect(html).toContain('max-w-full')
    expect(html).toContain('Studi kasus')
    expect(html).toContain('Kode sumber')
  })

  it('preserves [overflow-wrap:anywhere] for featured long project', () => {
    const html = renderToStaticMarkup(
      <ProjectDetail project={{ ...longProject, featured: true }} />,
    )
    expect(html).toContain('Sorotan utama')
    expect(html).toContain('[overflow-wrap:anywhere]')
    expect(html).toContain('min-w-0')
  })
})
