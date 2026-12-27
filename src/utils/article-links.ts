import { parseFragment, serialize } from 'parse5';

// Posts may already contain rendered HTML in Redis. Apply link behaviour at
// read time so imported posts and new Markdown share the same behaviour.
export function openArticleLinks(html: string) {
  if (!/<a[\s>]/i.test(html)) return html;
  const fragment = parseFragment(html);
  const nodes = [...fragment.childNodes];
  for (const node of nodes) {
    if (!('tagName' in node)) continue;
    nodes.push(...node.childNodes);
    if (node.tagName !== 'a' || !node.attrs.some(attr => attr.name === 'href')) continue;
    const rel = node.attrs.find(attr => attr.name === 'rel')?.value || '';
    const tokens = rel.split(/\s+/).filter(token => token && token.toLowerCase() !== 'opener');
    node.attrs = node.attrs.filter(attr => attr.name !== 'target' && attr.name !== 'rel');
    node.attrs.push(
      { name: 'target', value: '_blank' },
      { name: 'rel', value: [...new Set([...tokens, 'noopener', 'noreferrer'])].join(' ') },
    );
  }
  return serialize(fragment);
}
