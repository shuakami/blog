// After the cat jumps, a flower opens or the maple on its ear loosens
// and settles beside Writings. The bookmark lives in the heading so it
// scrolls with the type, even when the visitor scrolls during the fall.
export function listenForHop(autumn: boolean) {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let marker: SVGSVGElement | undefined;
  let leaf: SVGElement | null = null;
  let bloom: Animation | undefined;
  function reset() {
    marker?.remove();
    marker = undefined;
    leaf?.style.removeProperty('visibility');
    leaf = null;
    bloom?.cancel();
  }
  function hop(event: MouseEvent) {
    if (reduced.matches || !(event.target instanceof Element)) return;
    const cat = event.target.closest('.landing .cat-landing');
    if (!cat) return;
    if (!autumn) {
      if (bloom?.playState === 'running') return;
      bloom = cat.querySelector('.cat-bloom')?.animate(
        [
          { opacity: 0, transform: 'scale(.16)' },
          { opacity: 1, transform: 'scale(1.12)', offset: 0.07 },
          { opacity: 1, transform: 'scale(1)', offset: 0.12 },
          { opacity: 1, transform: 'scale(1)', offset: 0.86 },
          { opacity: 0, transform: 'scale(.68)' },
        ],
        { delay: 215, duration: 3680, easing: 'linear' },
      );
      return;
    }
    if (marker?.getAnimations().length) return;
    reset();
    leaf = cat.querySelector<SVGElement>('.cat-maple');
    const heading = cat.closest('.landing')?.querySelector('.desk-section h2');
    if (!leaf || !heading) return;
    const origin = leaf.getBoundingClientRect();
    const copy = leaf.cloneNode(true) as SVGElement;
    copy.removeAttribute('display');
    copy.removeAttribute('class');
    marker = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    marker.setAttribute('viewBox', '13 -7 16 16');
    marker.setAttribute('shape-rendering', 'crispEdges');
    marker.setAttribute('aria-hidden', 'true');
    marker.setAttribute('class', 'maple-bookmark');
    marker.append(copy);
    heading.prepend(marker);
    const end = marker.getBoundingClientRect();
    leaf.style.visibility = 'hidden';
    const x = origin.left - end.left;
    const y = origin.top - end.top;
    const at = (dx: number, dy: number, angle: number) => `translate(${dx}px,${dy}px) rotate(${angle}deg)`;
    marker.animate(
      [
        { transform: at(x, y, 0), easing: 'ease-in-out' },
        { transform: at(x - 3, y + 2, 4), offset: 0.06, easing: 'cubic-bezier(.22,.77,.44,1)' },
        { transform: at(x - 34, y - 17, -18), offset: 0.18, easing: 'ease-in-out' },
        { transform: at(x * 0.24, y + 8, 48), offset: 0.39, easing: 'ease-in-out' },
        { transform: at(7, y * 0.61, -38), offset: 0.61, easing: 'ease-in-out' },
        { transform: at(1, y * 0.26, 18), offset: 0.82, easing: 'ease-out' },
        { transform: at(0, 0, 0) },
      ],
      { duration: 1710 },
    );
  }
  document.addEventListener('click', hop);
  return () => {
    document.removeEventListener('click', hop);
    reset();
  };
}
