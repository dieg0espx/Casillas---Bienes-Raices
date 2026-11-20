export function cleanDescription(raw: string): string {
  const cut = raw.split(/Características|Anunciante|Datos del anuncio|Ubicación\n/)[0] ?? raw
  return cut
    .replace(/^Descripción\s*/i, '')
    .replace(/\n{3,}/g, '\n\n')
    .replace(/[ \t]+\n/g, '\n')
    .trim()
}
