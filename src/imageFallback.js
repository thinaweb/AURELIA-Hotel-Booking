// If a photo fails to load, show an elegant SVG placeholder instead
export function onImgError(event, label = 'AURELIA') {
  const img = event.target
  if (img.dataset.fallback === '1') return
  img.dataset.fallback = '1'
  const text = String(label).replace(/[<>&"']/g, '').toUpperCase()
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="800" viewBox="0 0 1200 800">` +
    `<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#081815"/><stop offset="100%" stop-color="#13332C"/></linearGradient></defs>` +
    `<rect width="1200" height="800" fill="url(#g)"/>` +
    `<rect x="44" y="44" width="1112" height="712" fill="none" stroke="#C9A45C" stroke-opacity="0.45" stroke-width="1.5"/>` +
    (text
      ? `<text x="600" y="385" fill="#E5CFA0" font-family="Georgia, serif" font-size="44" letter-spacing="10" text-anchor="middle">${text}</text>` +
        `<text x="600" y="438" fill="#F8F6F0" fill-opacity="0.65" font-family="sans-serif" font-size="14" letter-spacing="5" text-anchor="middle">SANCTUARY &amp; RESIDENCES</text>`
      : '') +
    `</svg>`
  img.src = 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(svg)
}
