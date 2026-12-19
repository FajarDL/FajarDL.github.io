import type { APIRoute } from 'astro'
export const GET: APIRoute = ({ site }) => {
  const rules =
    process.env.PORTFOLIO_SYNC === '1'
      ? 'Allow: /\nSitemap: ' + new URL('/sitemap.xml', site).href
      : 'Disallow: /'
  return new Response('User-agent: *\n' + rules + '\n', {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  })
}
