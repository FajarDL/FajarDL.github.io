import { createRoot } from 'react-dom/client'
import '../../../src/styles/b1b2.css'
import { projects } from '../../../src/data/projects'
import {
  CaseStudyDetailB2,
  PortfolioHomeB1B2,
} from '../../../src/ui/PortfolioB1B2'

const params = new URLSearchParams(location.search)
const mode = params.get('mode') || 'home'

const activity = {
  status: 'ready' as const,
  fetchedAt: '2026-12-20',
  publicRepos: 12,
  stars: 18,
  languages: [{ name: 'TypeScript', bytes: 42000 }],
  recent: [],
  calendar: Array.from({ length: 364 }, (_, i) => ({
    date: `2026-${String(Math.floor(i / 28) + 1).padStart(2, '0')}-${String((i % 28) + 1).padStart(2, '0')}`,
    count: (i * 3) % 11,
  })),
}

const longProject = {
  ...projects[0],
  id: 'long-1',
  slug: 'long-repo',
  title: 'DataMiningAssociationRuleRecommendationEngineService',
}

const rootEl = document.getElementById('root')
if (rootEl) {
  const root = createRoot(rootEl)
  if (mode === 'detail') {
    root.render(<CaseStudyDetailB2 project={projects[0]} projects={projects} />)
  } else if (mode === 'empty') {
    root.render(
      <PortfolioHomeB1B2
        name="Fajar Daya Lutfiana"
        catalog={{
          projects: [],
          activeCategories: [],
          activeTechnologies: [],
          query: '',
        }}
        activity={{ status: 'unavailable', fetchedAt: null }}
        preferences={{ qualityRequested: 'auto', qualityEffective: 'medium' }}
      />,
    )
  } else if (mode === 'long') {
    root.render(
      <PortfolioHomeB1B2
        name="Fajar Daya Lutfiana"
        catalog={{
          projects: [longProject, ...projects.slice(1)],
          activeCategories: [],
          activeTechnologies: [],
          query: '',
        }}
        activity={activity}
        preferences={{ qualityRequested: 'auto', qualityEffective: 'medium' }}
      />,
    )
  } else {
    root.render(
      <PortfolioHomeB1B2
        name="Fajar Daya Lutfiana"
        catalog={{
          projects,
          activeCategories: [],
          activeTechnologies: [],
          query: '',
        }}
        activity={activity}
        preferences={{ qualityRequested: 'auto', qualityEffective: 'medium' }}
      />,
    )
  }
}
