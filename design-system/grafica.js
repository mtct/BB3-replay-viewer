"use strict";
// SVG drawings of the viewer, no dependencies. They return markup strings.
//
// elmo({ p, i, cw, ch, c, dk, up, done }) -> content of a <g> centred on the square (0,0 = centre)
//   p    { status: 0 Standing | 1 Prone | 2 Stunned, tz: has its Tackle Zone, team: 0 | 1 }  team 1 faces left
//   i    { number, st: { ST } }  with ST 5 or more the helmet is bigger and has horns
//   cw,ch  width and height of the square;  c team colour;  dk dark team colour
//   up   Standing (p.status === 0);  done  has already been activated this turn
// spuntoni(n, chiaro, scuro) -> <svg class="spikes"> as wide as its container, n = number of spikes, chiaro and scuro = light and dark side
const DOME = "M-15 9C-18-6-9-16 2-16 13-16 18-8 17 1L6 2 7 9Z", GRILL = "M7 3H20M7 8H19M20 2 18 10", CREST = "M-13-8-19-15-9-13-10-21-3-16 0-25 5-16 12-20 11-12Z", HORN = "M13-10C21-12 24-18 22-25 29-17 26-6 16-4Z";
// always a white number with a dark outline: readable on any enamel
const num = (n, y, fs, x = 0) => `<text x="${x}" y="${y}" font-size="${fs}" fill="#fff" stroke="#0a0d14" stroke-width="${fs * .22}" stroke-linejoin="round" paint-order="stroke">${n}</text>`;
const mark = (p, up, x, y) => p.status > 1 || (up && !p.tz) ? `<text x="${x}" y="${y}" font-size="17" fill="#ffd21f" stroke="#0a0d14" stroke-width="4" paint-order="stroke">${up ? "?" : "✶"}</text>` : "";
function elmo({ p, i, cw, ch, c, dk, up, done }) {
  const big = i.st.ST >= 5, k = Math.min(cw / 44, ch / 30) * (big ? 1.2 : 1), dir = p.team ? -1 : 1, col = done ? `color-mix(in srgb, ${c} 35%, #59606c)` : up ? c : dk;
  return `<ellipse class="ring" cy="${ch * .12}" rx="${cw * .49}" ry="${ch * .5}" fill="#fff" stroke="#0a0d14" stroke-width="2"/>`
    + `<ellipse cx="2" cy="${ch * .4}" rx="${17 * k}" ry="${4 * k}" opacity=".45"/>`
    + `<g transform="scale(${dir * k} ${up ? k : -k * .8}) translate(0 ${up ? 2 : 4})"><path d="${big ? HORN : ""}" fill="#f4f7fa" stroke="#0a0d14" stroke-width="1.4"/><path d="${CREST}" fill="${up ? "#eef2f6" : "#8b949e"}" stroke="#0a0d14" stroke-width="1.4" stroke-linejoin="round"/><path d="${DOME}" fill="${col}" stroke="#0a0d14" stroke-width="2"/><path d="M-11-3C-9-10-3-13 3-13" stroke="#fff" stroke-width="2.4" stroke-linecap="round" fill="none" opacity="${done || !up ? .2 : .7}"/><path d="${GRILL}" stroke="#0a0d14" stroke-width="4.6" fill="none"/><path d="${GRILL}" stroke="#eef2f6" stroke-width="2.4" fill="none"/></g>`
    + num(i.number, up ? -1 * k : 0, Math.max(12, 18 * k), -dir * 2 * k) + mark(p, up, cw * .4, -ch * .42);
}
function spuntoni(n, chiaro = "#f4f8fd", scuro = "#7f9cc4") { // two faces, light from the left
  let a = "", b = ""; for (let k = 0; k < n; k++) { const x = k * 20; a += `M${x} 20L${x + 10} 0V20Z`; b += `M${x + 10} 0L${x + 20} 20H${x + 10}Z`; }
  return `<svg class="spikes" viewBox="0 0 ${n * 20} 20" preserveAspectRatio="none" aria-hidden="true"><path d="${a}" fill="${chiaro}"/><path d="${b}" fill="${scuro}"/></svg>`;
}
