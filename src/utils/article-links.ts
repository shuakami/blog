import { parseFragment, serialize } from 'parse5';

const site = new URL('https://sdjz.wiki');

function isInternal(href: string) {
  try {
    const url = new URL(href, site);
    return (url.protocol === 'https:' || url.protocol === 'http:') &&
      (url.hostname === site.hostname || url.hostname === 'www.' + site.hostname);
  } catch {
    return false;
  }
}

// Posts may already contain rendered HTML in Redis. Apply link behaviour at
// read time so imported posts and new Markdown share the same behaviour.
export function openArticleLinks(html: string) {
  if (!/<a[\s>]/i.test(html)) return html;
  const fragment = parseFragment(html);
  const nodes = [...fragment.childNodes];
  for (const node of nodes) {
    if (!('tagName' in node)) continue;
    nodes.push(...node.childNodes);
    if (node.tagName !== 'a') continue;
    const href = node.attrs.find(attr => attr.name === 'href');
    if (!href) continue;
    node.attrs = node.attrs.filter(attr => attr.name !== 'target');
    // Let the browser scroll to fragments, including encoded Obsidian headings.
    if (isInternal(href.value)) continue;
    const rel = node.attrs.find(attr => attr.name === 'rel')?.value || '';
    const tokens = rel.split(/\s+/).filter(token => token && token.toLowerCase() !== 'opener');
    node.attrs = node.attrs.filter(attr => attr.name !== 'rel');
    node.attrs.push(
      { name: 'target', value: '_blank' },
      { name: 'rel', value: [...new Set([...tokens, 'noopener', 'noreferrer'])].join(' ') },
    );
  }
  return serialize(fragment);
}
