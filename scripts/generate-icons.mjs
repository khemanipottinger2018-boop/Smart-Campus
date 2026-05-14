// Generates PWA icons from the real logo, cropped tight using sharp.
import sharp from 'sharp'
import { writeFileSync } from 'fs'

const src = 'public/logo-source.jpeg'

// Auto-trim the gray background, then add proportional padding, then resize.
// We generate three icons:
//   icon-72.png  — shield mark only (top ~60% of cropped image) for small sizes
//   icon-192.png — full logo (shield + text)
//   icon-512.png — full logo (shield + text), maskable-safe padding applied

async function generate() {
  const meta = await sharp(src).metadata()
  console.log(`Source: ${meta.width}x${meta.height}`)

  // 1. Trim the light-gray border (background ~RGB 236,242,242).
  //    Threshold 55 catches the gradient fade at the edges without biting into the logo.
  const trimmed = sharp(src).trim({ background: { r: 236, g: 242, b: 242 }, threshold: 55 })
  const trimMeta = await trimmed.clone().toBuffer({ resolveWithObject: true }).then(r => r.info)
  console.log(`Trimmed: ${trimMeta.width}x${trimMeta.height}`)

  // --- Full-logo icons (192 & 512) ---
  // Add ~8% padding so the logo has breathing room inside the icon square.
  for (const size of [192, 512]) {
    const pad = Math.round(size * 0.08)
    const inner = size - pad * 2
    await trimmed
      .clone()
      .resize(inner, inner, { fit: 'contain', background: { r: 255, g: 255, b: 255, alpha: 1 } })
      .flatten({ background: { r: 255, g: 255, b: 255 } })
      .extend({ top: pad, bottom: pad, left: pad, right: pad, background: { r: 255, g: 255, b: 255 } })
      .png()
      .toFile(`public/icon-${size}.png`)
    console.log(`✓ public/icon-${size}.png`)
  }

  // --- Small icon (72) — shield mark only (top 62% of the trimmed image) ---
  // The shield occupies roughly the top 62% of the cropped logo image.
  const { width: tw, height: th } = await trimmed.clone().toBuffer({ resolveWithObject: true }).then(r => r.info)
  const shieldHeight = Math.round(th * 0.62)

  const pad72 = Math.round(72 * 0.1)
  const inner72 = 72 - pad72 * 2

  await trimmed
    .clone()
    .extract({ left: 0, top: 0, width: tw, height: shieldHeight })
    .resize(inner72, inner72, { fit: 'contain', background: { r: 255, g: 255, b: 255, alpha: 1 } })
    .flatten({ background: { r: 255, g: 255, b: 255 } })
    .extend({ top: pad72, bottom: pad72, left: pad72, right: pad72, background: { r: 255, g: 255, b: 255 } })
    .png()
    .toFile('public/icon-72.png')
  console.log('✓ public/icon-72.png (shield mark)')

  // --- logo.png — wide crop for in-app header/sidebar use ---
  // Full logo at 2× display size (320px wide) with transparent background where possible.
  await trimmed
    .clone()
    .resize(320, null, { fit: 'inside' })
    .png()
    .toFile('public/logo.png')
  console.log('✓ public/logo.png (in-app, 320px wide)')
}

generate().catch(err => { console.error(err); process.exit(1) })
