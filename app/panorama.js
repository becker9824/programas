// Programas · Diseño "Panorama" (opcional, se elige en Ajustes): Inicio es una escena con el Salón del Reino y la congregación,
// y hay una vista "La congregación" con cada hermano dibujado. Los dibujos se hacen aquí mismo (SVG): nada se descarga.
// Sin niveles, puntos ni rangos: es solo la forma de ver y entrar a cada sección.
// Los nombres solo salen a los ancianos (son quienes tienen los perfiles); los demás ven figuras sin nombre.

// ---------- qué diseño se usa ----------
// Por ahora lo elige cada quien en su equipo. Cuando sea oficial, aquí se leerá primero el de la congregación.
const DISENOS = [['actual', 'Actual', 'El de siempre, claro u oscuro según tu equipo.'], ['panorama', 'Panorama', 'El Salón, el paisaje y la congregación dibujados.']];
const diseno = () => { try { const d = localStorage.getItem('diseno'); return DISENOS.some(x => x[0] === d) ? d : 'actual'; } catch (e) { return 'actual'; } };
const panorama = () => diseno() === 'panorama';
function applyDiseno() {
  const el = document.documentElement;
  if (panorama()) el.dataset.diseno = 'panorama'; else delete el.dataset.diseno;
}
applyDiseno();

// ---------- personajes ----------
function seedRnd(text) { // siempre el mismo dibujo para la misma persona
  let a = 2166136261;
  for (const c of String(text)) { a ^= c.charCodeAt(0); a = Math.imul(a, 16777619); }
  return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}
function tono(hex, k) { // más claro (k > 0) o más oscuro (k < 0)
  const n = parseInt(hex.slice(1), 16), f = v => Math.max(0, Math.min(255, Math.round(k > 0 ? v + (255 - v) * k : v * (1 + k))));
  return '#' + [n >> 16, n >> 8 & 255, n & 255].map(v => f(v).toString(16).padStart(2, '0')).join('');
}
const PIEL = ['#f0c8a4', '#e3b088', '#d39a6f', '#c08457', '#a56b43', '#8a5534'];
const PELO = ['#1d1714', '#2b1e17', '#3a271b', '#4d3322', '#6b4a2e'];
const CANAS = ['#b9b7b3', '#d4d1cb', '#8f8c88'];
const TRAJES = ['#27364f', '#30343c', '#4a4f5a', '#5a4636', '#1f2a3a', '#46525c', '#6b6458'];
const CORBATAS = ['#8c2f39', '#2f5d8a', '#3f6b52', '#b0702a', '#5b4a86', '#26566b', '#7a3b57'];
const VESTIDOS = ['#8a3f52', '#2f6272', '#5a6b3c', '#a3563a', '#4b4f86', '#7b5a86', '#b07a3a', '#35557a', '#6f3f4a'];
// o: { id, sex, age, grupo } → <g> en un cuadro de 100×260 (los pies en y=250)
function figura(o) {
  const r = seedRnd(o.id), pick = a => a[Math.floor(r() * a.length)];
  const skin = pick(PIEL), sh = tono(skin, -.18), old = o.age >= 62, hair = old ? pick(CANAS) : o.age >= 50 && r() < .5 ? '#5f5a56' : pick(PELO), hairD = tono(hair, -.25), hairL = tono(hair, .16);
  const kid = o.age != null && o.age < 12, glasses = r() < (old ? .6 : .2), man = o.sex !== 'F', look = r(), look2 = r(), look3 = r();
  let s = '<ellipse cx="50" cy="250" rx="31" ry="5.5" fill="#000" opacity=".28"/>';
  const face = (cy) => {
    const eye = tono(hair, old ? -.6 : -.4);
    return `<ellipse cx="34.6" cy="${cy + 2}" rx="2.6" ry="4" fill="${sh}"/><ellipse cx="65.4" cy="${cy + 2}" rx="2.6" ry="4" fill="${sh}"/>
      <path d="M35.5 ${cy - 6}C35.5 ${cy - 20} 64.5 ${cy - 20} 64.5 ${cy - 6}C65 ${cy + 7} 59 ${cy + 17.5} 50 ${cy + 18}C41 ${cy + 17.5} 35 ${cy + 7} 35.5 ${cy - 6}Z" fill="${skin}"/>
      <path d="M57 ${cy - 16}C63 ${cy - 13} 64.5 ${cy - 8} 64.5 ${cy - 6}C65 ${cy + 7} 59 ${cy + 17.5} 50 ${cy + 18}C57 ${cy + 13} 61 ${cy} 57 ${cy - 16}Z" fill="${sh}" opacity=".45"/>
      <path d="M40.5 ${cy - 3.6}q3.2-2 6 0M53.5 ${cy - 3.6}q3-2 6 0" stroke="${eye}" stroke-width="1.3" fill="none" stroke-linecap="round"/>
      <ellipse cx="43.8" cy="${cy + .6}" rx="1.35" ry="1.7" fill="#241a16"/><ellipse cx="56.2" cy="${cy + .6}" rx="1.35" ry="1.7" fill="#241a16"/>
      <path d="M50 ${cy + 1.5}l-1.5 4.6h2.6" stroke="${sh}" stroke-width="1.1" fill="none" stroke-linejoin="round"/>
      <path d="M45 ${cy + 10}q5 3.6 10 0" stroke="${man ? tono(skin, -.42) : '#a34a4a'}" stroke-width="1.5" fill="none" stroke-linecap="round"/>
      ${glasses ? `<g fill="none" stroke="#2a2a30" stroke-width="1"><rect x="39.4" y="${cy - 2.6}" width="8.8" height="6.6" rx="2.6"/><rect x="51.8" y="${cy - 2.6}" width="8.8" height="6.6" rx="2.6"/><path d="M48.2 ${cy}h3.6"/></g>` : ''}`;
  };
  const book = c => `<g transform="rotate(-7 51 106)"><rect x="42" y="94" width="18" height="24" rx="1.6" fill="${c}"/><rect x="42" y="94" width="3.4" height="24" rx="1.2" fill="${tono(c, -.35)}"/><path d="M58.6 96v20" stroke="#efe6d2" stroke-width="1"/></g>`;
  const holds = o.grupo === 'anciano' || o.grupo === 'sm' || r() < .35, bag = o.grupo === 'reg' || o.grupo === 'aux';
  const cover = o.grupo === 'sm' ? '#6d5a3c' : look3 < .5 ? '#22252d' : '#5b2f34';
  if (man) {
    const suit = pick(TRAJES), d = tono(suit, -.28), l = tono(suit, .14), tie = pick(CORBATAS), pants = look < .7 ? tono(suit, -.12) : '#3a3f47', shoe = '#1b1715';
    const jacket = !kid || look2 < .4;
    s += `<path d="M31 236c-3 6-9 9-9 13h20c2-4 3-9 3-13zM69 236c3 6 9 9 9 13H58c-2-4-3-9-3-13z" fill="${shoe}"/>
      <path d="M33 138L31 240h15.5L50 164l3.5 76H69l-2-102z" fill="${pants}"/><path d="M50 164l3.5 76H69l-2-102H56z" fill="#000" opacity=".16"/><path d="M39 150l-1 88M61 150l1 88" stroke="${tono(pants, .16)}" stroke-width=".8" opacity=".7"/>
      <path d="M44 42h12v18H44z" fill="${sh}"/>`;
    const armL = `<path d="M29 63C21 66 20 74 19 86L16.5 136c0 3 8.500 4 9 .5L31 92z" fill="${jacket ? suit : '#f4f1ea'}"/><path d="M17 137c-1 6 0 11 3 12 4 0 5.500-5 5-12z" fill="${skin}"/>`;
    const armR = holds ? `<path d="M71 63c8 3 9 11 9.500 20L83 106c0 7-4 9-9 9L57 112l1.500-8 13-1-2-12z" fill="${jacket ? d : '#e6e1d6'}"/><path d="M59 103.500c-5-1.500-9 0-9.500 3 .5 4 5 5.500 9 4.500z" fill="${skin}"/>`
      : `<path d="M71 63c8 3 9 11 10 23l2.500 50c0 3-8.500 4-9 .5L69 92z" fill="${jacket ? d : '#e6e1d6'}"/><path d="M83 137c1 6 0 11-3 12-4 0-5.500-5-5-12z" fill="${sh}"/>`;
    if (jacket) s += `<path d="M34 59c5-3 27-3 32 0 8 3 10 6 9.500 15L72 146c-13 4-31 4-44 0L24.500 74C24 65 26 62 34 59z" fill="${suit}"/>
      <path d="M56 58c5 0 8 0 10 1 8 3 10 6 9.500 15L72 146c-6 2-12 3-20 3z" fill="${d}" opacity=".55"/>
      <path d="M42.500 56L50 98l7.500-42z" fill="#f7f4ec"/><path d="M48 61h4l1 5 2 24-5 7-5-7 2-24z" fill="${tie}"/><path d="M47.500 58h5l-1 5h-3z" fill="${tono(tie, -.25)}"/>
      <path d="M42.500 55L34 63l3.500 11 4-1.500L50 100z" fill="${l}"/><path d="M57.500 55l8.500 8-3.500 11-4-1.500L50 100z" fill="${suit}"/><path d="M50 100v47" stroke="${d}" stroke-width="1.200"/><circle cx="47.500" cy="110" r="1.300" fill="${d}"/><circle cx="47.500" cy="122" r="1.300" fill="${d}"/>
      <path d="M59.500 82l7-1.500" stroke="#f2eee4" stroke-width="2.200"/>`;
    else s += `<path d="M34 59c5-3 27-3 32 0 8 3 9 6 8.500 15L70 143H30L25.500 74C25 65 26 62 34 59z" fill="#f4f1ea"/><path d="M56 58c14 1 19 4 18.500 16L70 143H54z" fill="#cfc8ba" opacity=".5"/><path d="M48 61h4l2 28-4 6-4-6z" fill="${tie}"/><path d="M43 56l7 6 7-6-1 9-6-3-6 3z" fill="#fff"/><path d="M30 139h40v5H30z" fill="#241d19"/>`;
    s += armL + (holds ? book(cover) : '') + armR;
    if (bag) s += `<path d="M35 60L72 132" stroke="#5b3d26" stroke-width="3.200"/><rect x="62" y="126" width="25" height="21" rx="3" fill="#7a5233"/><path d="M62 129h25v8q-12 5-25 0z" fill="#5f3e25"/><rect x="72.500" y="136" width="4" height="4" rx="1" fill="#d9b36a"/>`;
    const beard = o.age > 22 && look3 > .72;
    s += face(28);
    if (beard) s += `<path d="M36 30c0 11 6 17 14 17s14-6 14-17c-2 5-4 6-7 6-4-1-10-1-14 0-3 0-5-1-7-6z" fill="${hair}" opacity=".92"/><path d="M45 39.500q5 2.500 10 0" stroke="${tono(skin, -.35)}" stroke-width="1.500" fill="none" stroke-linecap="round"/>`;
    if (old && look < .3) s += `<path d="M35 27c-2-5-1-9 1-11 1 4 1 7 1 10zM65 27c2-5 1-9-1-11-1 4-1 7-1 10z" fill="${hair}"/>`;
    else if (look < .55) s += `<path d="M34.500 25C32 12 40 6 50 6.500 61 6 68 12 65.500 25c-1-5-3-8-6-9.500C52 18 43 17 39 15.500c-2 2-3.500 5-4.500 9.500z" fill="${hair}"/><path d="M41 10c6-3 13-2.500 18 1" stroke="${hairL}" stroke-width="1.600" fill="none" opacity=".7"/>`;
    else s += `<path d="M34.500 26C31 11 41 5.500 52 6.500c9-.5 16 6 13.500 19.500-1-4-2-7-4-9-8 0-15-1.500-19-5-1 5-6 7-8 14z" fill="${hair}"/><path d="M44 11c4 3 10 4.500 16 4.500" stroke="${hairD}" stroke-width="1.200" fill="none"/>`;
  } else {
    const dress = pick(VESTIDOS), d = tono(dress, -.26), l = tono(dress, .2), top = look < .45 ? '#f1ebdf' : dress, cardi = look2 < .5 ? pick(['#e9dfcc', '#3a4454', '#7d8a8c', '#c9a98a', '#574a5e']) : null, topD = tono(top, -.18), shoe = pick(['#2b211d', '#6b4a35', '#3a2c3a']);
    const long = look3 < .55, bun = old ? look3 > .4 : look3 > .82;
    if (long) s += `<path d="M33 24c-4 18-5 34-3 46 8 5 32 5 40 0 2-12 1-28-3-46z" fill="${hairD}"/>`;
    if (bun) s += `<circle cx="50" cy="6.500" r="7.500" fill="${hairD}"/>`;
    s += `<path d="M38 236c-1 6-6 9-6 13h14c1-4 2-8 2-13zM62 236c1 6 6 9 6 13H54c-1-4-2-8-2-13z" fill="${shoe}"/><path d="M38.500 196l1 43h7.500l1-43zM52 196l1 43h7.500l1-43z" fill="${sh}"/>
      <path d="M44.500 42h11v18h-11z" fill="${sh}"/>
      <path d="M36 122h28c4 22 10 52 13 82-16 6-38 6-54 0 3-30 9-60 13-82z" fill="${dress}"/><path d="M54 122h10c4 22 10 52 13 82-6 2-12 3.500-19 4z" fill="${d}" opacity=".6"/>
      <path d="M43 130c-4 24-7 48-9 75M50 130v77M57 130c4 24 7 48 9 75" stroke="${d}" stroke-width="1.100" fill="none" opacity=".75"/><path d="M39 128c-3 16-6 30-8 46" stroke="${l}" stroke-width="1.600" fill="none" opacity=".5"/>
      <path d="M36 59c5-2 23-2 28 0 6 2 8 6 7 14l-6 52c-9 3-21 3-30 0l-6-52c-1-8 1-12 7-14z" fill="${top}"/><path d="M55 58c4 0 7 0 9 1 6 2 8 6 7 14l-6 52c-3 1-6 2-10 2z" fill="${topD}" opacity=".6"/>
      <path d="M43 57q7 11 14 0l-1-3H44z" fill="${skin}"/><path d="M43 57q7 11 14 0" stroke="${tono(top, .3)}" stroke-width="1.300" fill="none"/><path d="M35 122q15 4.500 30 0v5q-15 4.500-30 0z" fill="${tono(dress, -.38)}"/>`;
    if (cardi) s += `<path d="M36 59c-6 2-8 6-7.500 14l3 62c4 2 8 2.500 11 2.500L44 62zM64 59c6 2 8 6 7.500 14l-3 62c-4 2-8 2.500-11 2.500L56 62z" fill="${cardi}"/><path d="M64 59c6 2 8 6 7.500 14l-3 62c-2 1-4 1.500-6 2z" fill="#000" opacity=".13"/>`;
    const sl = cardi || top, slD = tono(sl, -.18);
    const armL = `<path d="M32 62c-7 3-8 10-9 20l-4 48c0 3 7 4 8 .5L34 92z" fill="${sl}"/><path d="M19.500 131c-1 6 0 10 2.500 11 4 0 5-5 5-11z" fill="${skin}"/>`;
    const armR = holds ? `<path d="M68 62c7 3 8 10 9 18l3 25c0 6-4 8-8 8l-15-2 1-7 12-1-3-12z" fill="${slD}"/><path d="M59 102.500c-5-1.500-9 0-9.500 3 .5 4 5 5.500 9 4.500z" fill="${skin}"/>`
      : `<path d="M68 62c7 3 8 10 9 20l4 48c0 3-7 4-8 .5L66 92z" fill="${slD}"/><path d="M80.500 131c1 6 0 10-2.500 11-4 0-5-5-5-11z" fill="${sh}"/>`;
    s += armL + (holds ? book(cover) : '') + armR;
    if (bag) s += `<path d="M66 60c8 20 11 40 10 62" stroke="#5b3d26" stroke-width="2.600" fill="none"/><path d="M65 120h23l2.500 24h-28z" fill="#8a5a3a"/><path d="M65 120h23l.6 6H64.400z" fill="#6b432a"/><circle cx="76.500" cy="129" r="1.800" fill="#d9b36a"/>`;
    s += face(28);
    if (long) s += `<path d="M33 40C29 17 38 6 50 6.500 62 6 71 17 67 40c-2-8-3-13-6-18-5-1-10-4-12.500-9-2 6-8 8-10.500 11-3 4-4 9-5 16z" fill="${hair}"/><path d="M33 38c-2 12-3 22-2 31 3 1 5 1 7 1-3-10-4-22-3-34zM67 38c2 12 3 22 2 31-3 1-5 1-7 1 3-10 4-22 3-34z" fill="${hair}"/><path d="M39 14c3-3 7-4.500 11-4.500" stroke="${hairL}" stroke-width="1.800" fill="none" opacity=".7"/>`;
    else s += `<path d="M34 33C29 14 38 6 50 6.500 62 6 71 14 66 33c-1-6-3-10-6-13-7 0-13-2-17-6-3 5-7 10-9 19z" fill="${hair}"/>${bun ? '' : `<path d="M34 24c-5 8-4 18-1 23 3 0 4-1 4-3-2-6-2-12-1-18zM66 24c5 8 4 18 1 23-3 0-4-1-4-3 2-6 2-12 1-18z" fill="${hair}"/>`}<path d="M40 12c4-3 9-3.500 13-3" stroke="${hairL}" stroke-width="1.700" fill="none" opacity=".7"/>`;
  }
  // Los niños, más bajitos y con la cabeza un poco más grande en proporción
  const k = kid ? .56 + Math.max(0, o.age) * .02 : o.age < 16 && o.age != null ? .9 : old ? .96 : 1 - look2 * .05;
  return `<g transform="translate(${50 - 50 * k} ${250 - 250 * k}) scale(${k})">${s}</g>`;
}
const figuraSVG = (o, cls = '') => `<svg class="fig ${cls}" viewBox="0 0 100 260" aria-hidden="true">${figura(o)}</svg>`;

// ---------- paisaje ----------
const HORAS = {
  amanecer: { sky: ['#355c86', '#e59a78', '#f8d9a8'], sun: [1480, 420, '#fff0c8'], far: '#8a86a0', mid: '#6f7f7c', near: '#54744f', ground: '#6f8a58', path: '#d8c7a8', wall: '#e9dcc4', roof: '#6a4a42', glass: '#ffdf9a', lit: .7, shade: .12 },
  dia: { sky: ['#2f7fb8', '#7dbbdb', '#d8ecec'], sun: [1560, 130, '#fffbe6'], far: '#8fabb8', mid: '#7d9a86', near: '#5d8a52', ground: '#7ba05b', path: '#e3d6bb', wall: '#f1e8d6', roof: '#7a5247', glass: '#a9cfdc', lit: .15, shade: 0 },
  tarde: { sky: ['#27395f', '#b85f55', '#f6b26b'], sun: [420, 440, '#ffe0a0'], far: '#75607c', mid: '#5b5d66', near: '#475a48', ground: '#5f7048', path: '#cdb08a', wall: '#e6cfae', roof: '#573a38', glass: '#ffd27a', lit: .9, shade: .2 },
  noche: { sky: ['#07131f', '#12304a', '#2b5468'], sun: [1500, 140, '#f2f0df'], far: '#1c3a4d', mid: '#17313d', near: '#15302f', ground: '#1f3b34', path: '#5f6663', wall: '#5f6468', roof: '#2a2428', glass: '#ffd58a', lit: 1, shade: .38 },
};
const horaDe = (d = new Date()) => { const x = d.getHours() + d.getMinutes() / 60; return x >= 5.5 && x < 8.5 ? 'amanecer' : x >= 8.5 && x < 17 ? 'dia' : x >= 17 && x < 19.25 ? 'tarde' : 'noche'; };
function cielo(H, noche) {
  const r = seedRnd('cielo'); let s = '';
  if (noche) for (let i = 0; i < 90; i++) s += `<circle cx="${(r() * 2000).toFixed(0)}" cy="${(r() * 380).toFixed(0)}" r="${(r() * 1.5 + .4).toFixed(1)}" fill="#fff" opacity="${(r() * .7 + .2).toFixed(2)}"/>`;
  const nube = (x, y, k) => `<path transform="translate(${x} ${y}) scale(${k})" d="M0 40c-4-18 18-28 32-20 6-22 44-26 56-6 16-12 44-4 44 14 18-2 28 16 14 22H8C2 50-1 46 0 40z" fill="#fff" opacity="${noche ? .07 : .5}"/>`;
  return `<rect width="2000" height="800" fill="url(#pCielo§)"/>${s}<circle cx="${H.sun[0]}" cy="${H.sun[1]}" r="230" fill="url(#pHalo§)"/><circle cx="${H.sun[0]}" cy="${H.sun[1]}" r="${noche ? 34 : 46}" fill="${H.sun[2]}"/>
    <g class="pan-nubes">${nube(160, 120, 1.3)}${nube(560, 60, .8)}${nube(1180, 130, 1.1)}${nube(1720, 210, .9)}</g>`;
}
const cardon = (x, y, k, c) => `<g transform="translate(${x} ${y}) scale(${k})" fill="${c}"><rect x="-9" y="-120" width="18" height="122" rx="9"/><path d="M-9-48h-14c-8 0-12-5-12-12v-26a7 7 0 0 1 14 0v20h12zM9-34h15c8 0 13-5 13-13v-34a7 7 0 0 0 -14 0v29H9z"/><path d="M-3-114V0M3-114V0" stroke="#000" stroke-opacity=".18" stroke-width="1.500"/></g>`;
const palma = (x, y, k, c, t) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-5 0C-2-60 0-110 6-160l9 1C8-108 6-58 7 0z" fill="${t}"/><g fill="${c}"><path d="M10-160c-30-26-66-20-84 8 26-14 52-14 84-8z"/><path d="M10-160c30-26 66-20 84 8-26-14-52-14-84-8z"/><path d="M10-160c-22-36-56-40-76-26 30-2 52 6 76 26z"/><path d="M10-160c22-36 56-40 76-26-30-2-52 6-76 26z"/><path d="M10-160c-34 2-56 26-56 54 14-24 30-40 56-54z"/><path d="M10-160c34 2 56 26 56 54-14-24-30-40-56-54z"/><path d="M10-160c-4-26 2-46 14-58 4 22 0 40-14 58z"/></g></g>`;
const arbusto = (x, y, k, c) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-50 0c-8-22 12-36 26-30 4-22 40-24 48-4 18-6 34 12 26 34z" fill="${c}"/><path d="M-30-8c4-12 14-16 22-14M2-14c6-10 16-12 24-8" stroke="#fff" stroke-opacity=".18" stroke-width="3" fill="none"/></g>`;
function lejos(H) {
  return `<path d="M0 470l150-70 130 44 190-104 180 96 170-60 210 74 180-92 210 86 190-76 190 62 200-50v230H0z" fill="${H.far}"/><path d="M0 470l150-70 40 14-90 90H0zM470 340l180 96-60 40-150-60zM1210 358l210 86-90 30-150-70z" fill="#000" opacity=".08"/>
    <path d="M0 540c200-46 380-50 560-24s380 20 560-10 420-36 880 14v110H0z" fill="${H.mid}"/>`;
}
function pueblo(H, noche) {
  const r = seedRnd('pueblo'); let s = '';
  for (let i = 0; i < 15; i++) { const x = 1430 + i * 38 + r() * 12, w = 30 + r() * 16, t = 34 + r() * 42, y = 566 - r() * 26, c = ['#d9c3a2', '#c98f72', '#a7b3a8', '#e2d6bf', '#b3a08f'][Math.floor(r() * 5)];
    s += `<g><rect x="${x}" y="${y - t}" width="${w}" height="${t + 30}" fill="${c}"/><rect x="${x + w * .62}" y="${y - t}" width="${w * .38}" height="${t + 30}" fill="#000" opacity=".12"/>${[0, 1].map(j => `<rect x="${x + 6 + j * 12}" y="${y - t + 9}" width="6" height="8" fill="${H.lit > .5 && r() < .7 ? H.glass : '#51606a'}"/>`).join('')}</g>`; }
  return `<g${noche ? ' opacity=".8"' : ''}>${s}</g>`;
}
function salon(H) {
  const win = x => `<rect x="${x}" y="468" width="34" height="112" rx="2" fill="#3b4148"/><rect x="${x + 3}" y="471" width="28" height="106" fill="${H.glass}"/><path d="M${x + 17} 471v106M${x + 3} 510h28" stroke="#3b4148" stroke-width="2.500"/><path d="M${x + 5} 575l22-60v-20l-22 60z" fill="#fff" opacity=".18"/>`;
  const r = seedRnd('piedra'); let piedra = '';
  for (let y = 452; y < 612; y += 14) for (let x = 868 + (y % 28 ? 0 : -10); x < 1132; x += 26) if (x > 862 && x < 1116) piedra += `<rect x="${x}" y="${y}" width="${22 + r() * 3}" height="12" rx="2" fill="${['#b59f83', '#a48d72', '#c4b196', '#9a8670'][Math.floor(r() * 4)]}"/>`;
  return `<g>
    <ellipse cx="1000" cy="616" rx="430" ry="16" fill="#000" opacity=".2"/>
    <path d="M640 478h130v134H640zM1230 478h130v134h-130z" fill="${tono(H.wall, -.12)}"/><path d="M622 466h160v16H622zM1218 466h160v16h-160z" fill="${H.roof}"/>
    ${[660, 706, 1254, 1300].map(win).join('')}
    <path d="M744 440h512v172H744z" fill="${H.wall}"/><path d="M1000 440h256v172h-256z" fill="#000" opacity=".05"/>
    ${[768, 812, 1154, 1198].map(win).join('')}
    <path d="M1000 296l262 148H738z" fill="${tono(H.wall, .06)}"/><path d="M1000 296l262 148h-262z" fill="#000" opacity=".06"/>
    <path d="M858 440h284v172H858z" fill="#8e7a64"/>${piedra}
    <path d="M1000 268l318 176-12 20-306-170-306 170-12-20z" fill="${H.roof}"/><path d="M1000 268l318 176-6 10-312-172-312 172-6-10z" fill="${tono(H.roof, .2)}"/>
    <rect x="926" y="474" width="148" height="138" fill="#30363d"/><rect x="932" y="480" width="66" height="132" fill="${H.glass}"/><rect x="1002" y="480" width="66" height="132" fill="${H.glass}"/><path d="M965 480v132M1035 480v132" stroke="#30363d" stroke-width="2" opacity=".5"/><rect x="990" y="540" width="3" height="28" rx="1.500" fill="#e8dcc0"/><rect x="1007" y="540" width="3" height="28" rx="1.500" fill="#e8dcc0"/><path d="M936 610l50-120v-8l-50 110zM1006 610l50-120v-8l-50 110z" fill="#fff" opacity=".16"/>
    <path d="M880 462h240l14 14H866z" fill="${tono(H.roof, -.1)}"/><path d="M884 476h8v136h-8zM1108 476h8v136h-8z" fill="${tono(H.wall, -.2)}"/>
    <g font-family="Palatino Linotype, Palatino, Book Antiqua, Georgia, serif" text-anchor="middle" fill="${H.shade > .3 ? '#fff3d6' : '#3f342c'}"><text x="1000" y="396" font-size="35" font-weight="700" letter-spacing=".5">Salón del Reino</text><text x="1000" y="424" font-size="16.500" letter-spacing=".6">de los Testigos de Jehová</text></g>
    <path d="M926 612l-120 90h388l-120-90z" fill="url(#pLuz§)" opacity="${H.lit}"/>
  </g>`;
}
// Escena completa: 2000×800. En el celular se ve la parte de en medio.
function escenaSVG(hora = horaDe(), gente = '') {
  const H = HORAS[hora], n = hora === 'noche';
  // § = la hora: así dos escenas en la misma pantalla no comparten colores
  return `<svg class="pan-svg" viewBox="0 0 2000 800" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><defs>
    <linearGradient id="pCielo§" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${H.sky[0]}"/><stop offset=".45" stop-color="${H.sky[1]}"/><stop offset=".72" stop-color="${H.sky[2]}"/></linearGradient>
    <radialGradient id="pHalo§"><stop offset="0" stop-color="${H.sun[2]}" stop-opacity="${n ? .28 : .75}"/><stop offset="1" stop-color="${H.sun[2]}" stop-opacity="0"/></radialGradient>
    <linearGradient id="pLuz§" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd98e" stop-opacity=".6"/><stop offset="1" stop-color="#ffd98e" stop-opacity="0"/></linearGradient>
    <linearGradient id="pSuelo§" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${H.ground}"/><stop offset="1" stop-color="${tono(H.ground, -.35)}"/></linearGradient></defs>
    ${cielo(H, n)}<g class="pan-lejos">${lejos(H)}${pueblo(H, n)}</g>
    <path d="M0 590c320-26 660-10 1000-8s700-20 1000 6v212H0z" fill="url(#pSuelo§)"/>
    ${palma(560, 612, 1.25, tono(H.near, -.1), '#7b6248')}${palma(1452, 616, 1.4, H.near, '#7b6248')}${cardon(300, 640, 1.3, tono(H.near, -.12))}${cardon(1640, 650, 1.1, tono(H.near, -.05))}
    ${salon(H)}
    <path d="M926 612h148l250 188H676z" fill="${H.path}"/><path d="M926 612h148l14 11H912zM880 647h240l22 16H858zM812 698h376l30 23H782z" fill="#000" opacity=".06"/><path d="M926 612l-120 90h388l-120-90z" fill="url(#pLuz§)" opacity="${H.lit}"/>
    ${[[690, 618, .8], [800, 620, .6], [1206, 620, .65], [1318, 618, .85], [470, 660, 1.1], [1560, 668, 1.2]].map(([x, y, k]) => arbusto(x, y, k, H.near)).join('')}
    ${gente}
    ${H.shade ? `<rect width="2000" height="800" fill="#0a1626" opacity="${H.shade * .55}"/>` : ''}
    ${n || H.lit > .8 ? `<g opacity="${H.lit * .5}"><path d="M926 474h148l60 190H866z" fill="url(#pLuz§)"/></g>` : ''}
  </svg>`.replace(/§/g, hora);
}
// Los hermanos afuera del Salón: dos filas a los lados del camino
function genteSVG(list) {
  const spots = [[700, 640, .5], [762, 652, .52], [826, 645, .5], [1176, 646, .5], [1240, 654, .52], [1302, 641, .5], [640, 700, .64], [720, 716, .67], [802, 706, .65], [1118, 708, .65], [1200, 718, .67], [1282, 704, .65], [560, 712, .64], [1364, 712, .64]];
  return spots.slice(0, list.length).map(([x, y, k], i) => `<g transform="translate(${x} ${y - 250 * k + 40}) scale(${k})">${figura(list[i])}</g>`).join('');
}

// ---------- la congregación ----------
const esNoPub = pr => pr.tipo === 'no';
const PAN_GRUPOS = [
  ['anciano', 'Ancianos', pr => pr.nombramiento === 'anciano'],
  ['sm', 'Siervos ministeriales', pr => pr.nombramiento === 'sm'],
  ['reg', 'Precursores regulares', pr => pr.tipo === 'reg'],
  ['aux', 'Precursores auxiliares', pr => auxIn(pr, todayISO().slice(0, 7))],
  ['pub', 'Publicadores', pr => !esNoPub(pr) && !isNombrado(pr) && pr.tipo !== 'reg' && !auxIn(pr, todayISO().slice(0, 7))],
  ['otros', 'Niños y otros', esNoPub],
];
const panGrupo = pr => (PAN_GRUPOS.find(g => g[2](pr)) || ['pub'])[0];
const panFigura = pr => ({ id: pr.id, sex: pr.sex, age: pr.age, grupo: panGrupo(pr) });
// Quien no ve los perfiles: figuras de ejemplo, sin nombre
const panEjemplo = n => Array.from({ length: n }, (_, i) => ({ id: 'ejemplo' + i * 7, sex: i % 2 ? 'F' : 'M', age: [45, 38, 70, 66, 30, 24, 9, 8, 55, 50, 35, 72, 28, 33][i % 14], grupo: ['anciano', 'reg', 'anciano', 'pub', 'sm', 'aux', 'pub', 'pub', 'sm', 'reg', 'reg', 'pub', 'aux', 'pub'][i % 14] }));
const panVePerfiles = () => (!FB_CONFIG || isElder()) && state.profiles.length > 0;
// Para Inicio: variados y distintos cada día
function panGente(n = 14) {
  if (!panVePerfiles()) return panEjemplo(n);
  const day = todayISO(), list = state.profiles.map(pr => [seedRnd(day + pr.id)(), pr]).sort((a, b) => a[0] - b[0]).map(x => panFigura(x[1]));
  return list.length >= n ? list.slice(0, n) : [...list, ...panEjemplo(n - list.length)];
}
function interiorSVG() { // el auditorio: pared de madera, plataforma, atril y plantas
  let tablas = ''; for (let i = 0; i < 40; i++) tablas += `<rect x="${i * 50}" y="0" width="49" height="330" fill="${['#8d6a4a', '#94704f', '#87654a', '#9a7653'][i * 7 % 4]}"/>`;
  const planta = x => `<g transform="translate(${x} 330)"><path d="M-26 0h52l-7 46h-38z" fill="#d9d2c4"/><g fill="#4d7a52"><path d="M0 0c-46-18-60-60-56-90 28 14 50 46 56 90zM0 0c46-18 60-60 56-90-28 14-50 46-56 90z"/><path d="M0 0c-18-44-16-92 0-124 16 32 18 80 0 124z" fill="#5f9063"/></g></g>`;
  return `<svg class="pan-svg" viewBox="0 0 2000 460" preserveAspectRatio="xMidYMin slice" aria-hidden="true"><defs><linearGradient id="pFoco" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe9bd" stop-opacity=".5"/><stop offset="1" stop-color="#ffe9bd" stop-opacity="0"/></linearGradient><linearGradient id="pTecho" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0b1a22" stop-opacity=".75"/><stop offset="1" stop-color="#0b1a22" stop-opacity="0"/></linearGradient></defs>
    ${tablas}<rect x="560" y="70" width="880" height="250" rx="4" fill="#e9dfcb"/><rect x="560" y="70" width="880" height="250" rx="4" fill="none" stroke="#6d5038" stroke-width="8"/>
    ${[620, 1000, 1380].map(x => `<path d="M${x - 30} 0h60l130 330h-320z" fill="url(#pFoco)"/>`).join('')}
    <rect y="326" width="2000" height="22" fill="#5d4330"/><rect y="348" width="2000" height="112" fill="#7b5b40"/><path d="M0 348h2000v8H0z" fill="#a47d59"/><path d="M0 392h2000M0 428h2000" stroke="#5d4330" stroke-opacity=".4" stroke-width="2"/>
    <g transform="translate(1300 356)"><path d="M-46-118h92l10 14h-112z" fill="#a47d59"/><path d="M-40-104h80v104h-80z" fill="#6d4d34"/><path d="M0-104h40v104H0z" fill="#000" opacity=".15"/><path d="M6-118c0-18 6-26 14-30" stroke="#2a2a2e" stroke-width="3" fill="none"/><circle cx="21" cy="-149" r="5" fill="#2a2a2e"/></g>
    ${planta(500)}${planta(1500)}<rect width="2000" height="180" fill="url(#pTecho)"/></svg>`;
}
const htmlEl = (cls, html) => { const d = h('div', { class: cls }); d.innerHTML = html; return d; };
let panTab = 'todos';
function renderCongregacion() {
  const ve = panVePerfiles(), all = ve ? [...state.profiles].sort((a, b) => a.name.localeCompare(b.name, 'es')) : [];
  const groups = PAN_GRUPOS.map(([k, t, f]) => [k, t, all.filter(f)]).filter(g => g[2].length);
  if (panTab !== 'todos' && !groups.some(g => g[0] === panTab)) panTab = 'todos';
  const person = pr => h('button', { class: 'pan-person', menu: () => menuHermano(pr), onclick: () => openPersona(pr) }, htmlEl('pan-fig', figuraSVG(panFigura(pr))), h('span', { class: 'pan-name', translate: 'no' }, pr.corto || pr.name));
  // En “Todos” cada quien sale una vez; en su grupo, siempre (un anciano precursor sale en los dos)
  const shown = panTab === 'todos' ? PAN_GRUPOS.map(([k, t]) => [k, t, all.filter(pr => panGrupo(pr) === k)]).filter(g => g[2].length) : groups.filter(g => g[0] === panTab);
  const tab = (k, t, n) => h('button', { class: panTab === k ? 'on' : '', 'aria-pressed': String(panTab === k), onclick: () => { panTab = k; render(); } }, t, h('b', null, n));
  return h('div', { class: 'pan-cong' },
    h('div', { class: 'pan-aud' }, htmlEl('pan-aud-bg', interiorSVG()),
      h('div', { class: 'pan-aud-t' }, h('h1', null, 'La congregación'), h('p', null, h('span', { translate: 'no' }, congName() || '')))),
    ve ? [h('div', { class: 'pan-tabs' }, tab('todos', 'Todos', all.length), groups.map(([k, t, l]) => tab(k, t, l.length))),
      h('div', { class: 'pan-grupos' }, shown.map(([k, t, l]) => h('section', { class: 'pan-grupo' }, h('h2', null, t, h('small', null, l.length)), h('div', { class: 'pan-fila' }, l.map(person)))))]
      : h('section', { class: 'pan-grupo' }, h('div', { class: 'pan-fila' }, panEjemplo(14).map(o => h('div', { class: 'pan-person' }, htmlEl('pan-fig', figuraSVG(o))))),
        h('p', { class: 'muted' }, 'Los nombres y datos de los hermanos solo los ven los ancianos.')));
}
function panProxima(pid) {
  const today = todayISO(), out = [];
  for (const w of myWeeks()) {
    const day = w.day || addDays(w.date, 6);
    if (day >= today) for (const r of w.rows || []) for (const k of ['a', 'b', 'xa', 'xb']) if (r[k] && r[k].id === pid) out.push({ day, label: r.labels && r.labels[k] ? `${r.t} (${r.labels[k]})` : r.t });
    for (const m of w.mec || []) if (m.day >= today) for (const it of m.items || []) if (it.id === pid) out.push({ day: m.day, label: it.l });
  }
  return out.sort((a, b) => a.day.localeCompare(b.day))[0];
}
function openPersona(pr) {
  const g = grupoOf(pr.id), roles = PAN_GRUPOS.filter(x => x[2](pr)).map(x => ({ anciano: 'Anciano', sm: 'Siervo ministerial', reg: 'Precursor regular', aux: 'Precursor auxiliar', pub: 'Publicador', otros: 'No es publicador' })[x[0]]);
  const asg = panProxima(pr.id);
  const row = (t, v, tr) => v ? h('div', { class: 'pan-dato' }, h('span', null, t), h('strong', tr ? null : { translate: 'no' }, v)) : null;
  const dlg = h('dialog', { class: 'dlg pan-ficha' },
    h('div', { class: 'dlg-body' }, htmlEl('pan-ficha-fig', figuraSVG(panFigura(pr))),
      h('div', { class: 'pan-ficha-t' }, h('h3', { translate: 'no' }, pr.name), h('div', { class: 'pan-roles' }, roles.map(t => h('span', null, t))),
        row('Grupo', g && g.nombre), asg ? row('Próxima asignación', fmtShort(asg.day) + ' · ' + asg.label) : row('Próxima asignación', 'Ninguna por ahora', true))),
    h('div', { class: 'dlg-foot' }, h('button', { class: 'btn', onclick: () => dlg.close() }, 'Cerrar'),
      h('button', { class: 'btn primary', onclick: () => { dlg.close(); openProfileDialog(pr); } }, 'Abrir ficha')));
  dlg.addEventListener('close', () => dlg.remove());
  document.body.append(dlg); dlg.showModal();
}

// ---------- Inicio ----------
// Los lugares de la escena: [vista, nombre, x y (PC), x y (celular)] en % de la escena completa
const PAN_LUGARES = [['list', 'Reuniones', 50, 29, 50, 28], ['congregacion', 'La congregación', 50, 87, 50, 89], ['territorios', 'Territorios', 78, 57, 58.6, 38.5], ['anuncios', 'Anuncios', 22, 57, 41.4, 38.5], ['report', 'Informe', 19, 83, 41, 61], ['calendario', 'Calendario', 81, 83, 59, 61]];
function panoramaHome(home) {
  const d = new Date(), hora = horaDe(d), today = todayISO();
  const hello = d.getHours() < 12 ? 'Buenos días' : d.getHours() < 19 ? 'Buenas tardes' : 'Buenas noches', first = (nube.me.nombre || '').split(' ')[0], me = profById(nube.me.perfil);
  const weeks = can('programa') ? publicWeeks() : nube.publico ? JSON.parse(nube.publico.semanas || '[]') : [];
  const next = weeks.find(w => (w.day || addDays(w.date, 6)) >= today), hoy = next && (next.day === today || (next.fin && next.fin.day === today));
  const items = navItems(true), sub = { list: hoy ? 'Hoy hay reunión' : next ? capFirst(meetingText(next, false)) : 'Sin programa publicado' };
  const lugar = ([v, t, x, y, mx, my]) => {
    const it = items.find(i => i[0] === v); if (!it) return null;
    return h('button', { class: 'pan-lugar' + (v === 'list' ? ' main' : v === 'congregacion' ? ' gente' : '') + (v === 'list' && hoy ? ' hoy' : ''), style: { '--x': x + '%', '--y': y + '%', '--mx': mx + '%', '--my': my + '%' }, onclick: () => go({ name: v }) },
      icon(v === 'congregacion' ? 'grupos' : v, 20), h('span', null, h('b', null, t), sub[v] ? h('small', null, sub[v]) : null), badge(it[2]));
  };
  const old = home.querySelector('.hello'), edit = home.querySelector('.hello-edit'); if (edit) edit.remove();
  const scene = h('div', { class: 'pan-escena' },
    h('div', { class: 'pan-stage' }, htmlEl('pan-dib', escenaSVG(hora, genteSVG(panGente()))), PAN_LUGARES.map(lugar)),
    h('div', { class: 'pan-hud' }, me && me.sex ? htmlEl('pan-yo', `<svg viewBox="22 -4 56 63" aria-hidden="true">${figura(panFigura(me))}</svg>`) : null,
      h('div', null, h('span', { class: 'pan-fecha' }, capFirst(d.toLocaleDateString(LOC, { weekday: 'long', day: 'numeric', month: 'long' }))), h('h1', null, `${hello}${first ? ', ' + first : ''}`), h('p', { translate: 'no' }, congName() || ''))),
    edit);
  if (old) old.replaceWith(scene); else home.prepend(scene);
  home.classList.add('pan-home');
  return home;
}
// Franja del paisaje detrás del título de las demás secciones
function panoramaFondo() {
  let f = document.getElementById('pan-fondo');
  const on = panorama() && !['inicio', 'congregacion'].includes(view.name);
  if (!on) { if (f) f.remove(); return; }
  const hora = horaDe();
  if (f && f.dataset.hora === hora) return;
  if (f) f.remove();
  f = htmlEl('', escenaSVG(hora)); f.id = 'pan-fondo'; f.dataset.hora = hora; f.setAttribute('aria-hidden', 'true');
  document.body.prepend(f);
}
// Ajustes: elegir el diseño (por ahora, cada quien en su equipo)
function designRow() {
  const box = h('div', { class: 'pan-elige' });
  const mini = k => k === 'panorama' ? htmlEl('pan-mini', escenaSVG('tarde', genteSVG(panEjemplo(14)))) : htmlEl('pan-mini', '<svg viewBox="0 0 200 100" preserveAspectRatio="xMidYMid slice"><rect width="200" height="100" fill="#f4f6fb"/><rect width="200" height="14" fill="#fff"/><rect x="12" y="22" width="176" height="28" rx="5" fill="#2563eb"/><g fill="#fff" stroke="#e2e7f0"><rect x="12" y="57" width="55" height="32" rx="5"/><rect x="72.500" y="57" width="55" height="32" rx="5"/><rect x="133" y="57" width="55" height="32" rx="5"/></g></svg>');
  const paint = () => box.replaceChildren(...DISENOS.map(([k, t, d]) => h('button', { class: diseno() === k ? 'on' : '', 'aria-pressed': String(diseno() === k), onclick: () => {
    if (diseno() === k) return;
    try { localStorage.setItem('diseno', k); } catch (e) {}
    applyDiseno(); render(); toast(k === 'panorama' ? 'Diseño Panorama puesto. Míralo en Inicio.' : 'Regresaste al diseño de siempre.');
  } }, mini(k), h('strong', null, t), h('small', null, d))));
  paint();
  return h('div', { style: { margin: '10px 0' } }, h('strong', { class: 'small-text' }, '🖼️ Diseño de la app (en este equipo)'), box,
    h('div', { class: 'muted small-text', style: { marginTop: '4px' } }, 'Panorama está a prueba. Cámbialo cuando quieras: no se pierde nada.'));
}
