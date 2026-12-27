// Keep native column sizing and confine horizontal scrolling to wide tables.
export function wrapReadingTables(html: string) {
  return html
    .replace(/<table(?=[\s>])/gi, '<div class="reading-table" role="region" aria-label="表格" tabindex="0"><table')
    .replace(/<\/table>/gi, '</table></div>');
}
