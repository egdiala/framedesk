const PALETTES = [
  ["#1f3a5f", "#4f7cac"],
  ["#5b2a1d", "#d9895b"],
  ["#20403a", "#6fb3a0"],
  ["#3d2f57", "#a08ad1"],
  ["#4a4520", "#d4c46a"],
  ["#4b1f2e", "#d06b88"],
];

/** Deterministic abstract thumbnail: no network, same output every run. */
export function thumbnail(index: number, viewBox = "0 0 160 90"): string {
  const [from, to] = PALETTES[index % PALETTES.length] ?? ["#333", "#999"];
  const cx = 20 + ((index * 37) % 60);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}" preserveAspectRatio="none"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${from}"/><stop offset="1" stop-color="${to}"/></linearGradient></defs><rect width="100%" height="100%" fill="url(#g)"/><circle cx="${cx}%" cy="62%" r="26" fill="#fff" fill-opacity=".14"/><circle cx="${100 - cx}%" cy="30%" r="14" fill="#fff" fill-opacity=".1"/></svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}
