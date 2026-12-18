// A PNG embedded in a single-image ICO, rasterized from the existing brand mark.
import type { APIRoute } from 'astro'
import { readFile } from 'node:fs/promises'
export const GET: APIRoute = async () => {
  const svg = await readFile('public/visual/fajar.svg')
  const sharp = (await import('sharp')).default
  const png = await sharp(svg).resize(48, 48).png().toBuffer()
  const header = Buffer.from([
    0, 0, 1, 0, 1, 0, 48, 48, 0, 0, 1, 0, 32, 0, 0, 0, 0, 0, 22, 0, 0, 0,
  ])
  header.writeUInt32LE(png.length, 14)
  return new Response(new Uint8Array(Buffer.concat([header, png])), {
    headers: { 'Content-Type': 'image/x-icon' },
  })
}
