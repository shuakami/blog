// Keep preload, the player, the reflected image and the room light on one
// cache key. Only resize the provider's plain, unsigned artwork URLs.
export function coverSrc(src: string) {
  return /^https?:\/\/p\d+\.music\.126\.net\/[^?#]+$/i.test(src) ? src + '?param=960y960' : src;
}
