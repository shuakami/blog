const ids = [1091500, 1888930, 2531310, 2073850, 1623730, 1222140];
export function still(index: number, shot: number) {
  return '/game-stills/' + ids[index] + '-' + shot + '.jpg';
}
