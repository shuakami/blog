const KEY = 'nav-trail';

interface Trail {
  current: string | null;
  previous: string | null;
}

function read(): Trail {
  try {
    const raw = sessionStorage.getItem(KEY);
    if (raw) return JSON.parse(raw) as Trail;
  } catch {}
  return { current: null, previous: null };
}

function write(trail: Trail) {
  try {
    sessionStorage.setItem(KEY, JSON.stringify(trail));
  } catch {}
}

// Only a visit in this document can be a friend profile's return target.
// Switching portraits keeps the same origin, a direct link starts at Friends.
let portraitOrigin = '/friends';
export function friendOrigin() {
  return portraitOrigin;
}

// A shared URL opened in a new document should always lead back to Music.
// Within one visit, track replacements keep the cat's original destination.
let listeningOrigin: { href: string; label: string } | null = null;

export function rememberListeningOrigin() {
  const heading = document.querySelector('.reader-heading h1')?.textContent?.trim();
  listeningOrigin = {
    href: location.pathname + location.search + location.hash,
    label: location.pathname === '/' ? 'Home' : heading || 'Article',
  };
}

export function musicOrigin() {
  return listeningOrigin;
}

function rememberOrigin(url: string) {
  if (!url.startsWith('/music/')) listeningOrigin = null;
  if (!url.startsWith('/friends/') && url.startsWith('/') && !url.startsWith('//')) {
    portraitOrigin = url + window.location.hash;
  }
}

export function recordVisit(url: string) {
  rememberOrigin(url);
  const trail = read();
  if (trail.current === url) return;
  write({ current: url, previous: trail.current });
}

export function replaceVisit(url: string) {
  rememberOrigin(url);
  write({ ...read(), current: url });
}

export function cameFrom(here: string): string | null {
  const { current, previous } = read();
  if (current && current !== here) return current;
  return previous && previous !== here ? previous : null;
}
