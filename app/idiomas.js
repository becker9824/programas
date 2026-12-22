// Programas · Idiomas (español, inglés y portugués).
// La app está escrita en español. Los textos traducidos están en app/traducciones.js (TR = { "texto en español": ["inglés", "portugués"] }).
// Aquí no hace falta tocar cada pantalla: un observador cambia los textos que aparecen en la página (y los de alert/confirm/prompt)
// buscándolos en TR. Para textos armados con datos, TR acepta plantillas con {0}, {1}… (por ejemplo "Hace {0} días").
// Lo escrito por los hermanos (nombres, notas) y lo que viene de jw.org no está en TR, así que se queda igual.
// En español no se hace nada. La app de Android usa el mismo TR (armar.js lo copia a assets/traducciones.json).
const IDIOMAS = [['es', 'Español'], ['en', 'English'], ['pt', 'Português']];
const IDIOMA = (() => {
  try { const v = localStorage.getItem('idioma'); if (v === 'es' || v === 'en' || v === 'pt') return v; } catch (e) {}
  const n = ((navigator.languages && navigator.languages[0]) || navigator.language || 'es').slice(0, 2).toLowerCase();
  return n === 'en' || n === 'pt' ? n : 'es';
})();
// Para fechas y números (toLocaleDateString). Los PDF oficiales siguen en español (pdf.js usa 'es').
const LOC = { es: 'es', en: 'en-US', pt: 'pt-BR' }[IDIOMA];
document.documentElement.lang = IDIOMA;
function setIdioma(v) { try { localStorage.setItem('idioma', v); } catch (e) {} location.reload(); }

const I18N = (() => {
  if (IDIOMA === 'es' || typeof TR !== 'object') return null;
  const ix = IDIOMA === 'en' ? 0 : 1;
  const exact = new Map(), pats = [];
  const esc = s => s.replace(/[.*+?^$()|[\]\\]/g, '\\$&');
  for (const [k, v] of Object.entries(TR)) {
    const tr = v && v[ix];
    if (!tr) continue;
    if (/\{\d\}/.test(k)) {
      const parts = k.split(/\{(\d)\}/); // literal, n, literal, n…
      let src = '^', order = [];
      parts.forEach((p, i) => { if (i % 2) { src += '(.*?)'; order.push(+p); } else src += esc(p); });
      const letters = parts.filter((p, i) => !(i % 2)).join('').replace(/[^\p{L}]/gu, '').length;
      if (letters >= 3) pats.push({ re: new RegExp(src + '$', 's'), order, tr, len: letters });
    } else exact.set(k, tr);
  }
  pats.sort((a, b) => b.len - a.len);
  return { exact, pats, cache: new Map(), miss: new Set() };
})();

// Traduce un texto (o lo deja igual si no está en TR)
function t(s) {
  if (!I18N || s == null) return s;
  s = String(s);
  if (!/\p{L}/u.test(s)) return s;
  const c = I18N.cache.get(s);
  if (c !== undefined) return c;
  const r = trCore(s);
  if (I18N.cache.size > 8000) I18N.cache.clear();
  I18N.cache.set(s, r);
  return r;
}
function trCore(s) {
  const m = s.match(/^(\s*)([\s\S]*?)(\s*)$/);
  const [, a, core, z] = m;
  if (!core) return s;
  let r = trOne(core);
  if (r == null) {
    // sin emoji, viñetas o signos al principio, y sin “:”, “…” o “.” al final
    const m2 = core.match(/^([^\p{L}\p{N}¿¡“"(]*)([\s\S]*?)([\s:.…,;)”"]*)$/u);
    if (m2 && m2[1] && m2[2]) { const r1 = trOne(m2[2] + m2[3]); if (r1 != null) r = m2[1] + r1; }
    if (r == null && m2 && (m2[1] || m2[3]) && m2[2]) { const r2 = trOne(m2[2]); if (r2 != null) r = m2[1] + r2 + m2[3]; }
  }
  if (r == null && core.includes(' · ')) { // partes unidas con “ · ”: cada una por su lado
    const ps = core.split(' · '); const tp = ps.map(x => t(x));
    if (tp.some((x, i) => x !== ps[i])) r = tp.join(' · ');
  }
  if (r == null && /[.!?]\s+\S/.test(core)) { // varias oraciones juntas: cada una por su lado
    const ss = core.replace(/(\p{L}{2}[.!?])\s+/gu, '$1\u0000').split('\u0000'); // sin (?<=…): Safari de iOS 15 no lo entiende y no carga el archivo
    const ts = ss.map(x => trOne(x));
    if (ts.some(x => x != null)) r = ss.map((x, i) => ts[i] != null ? ts[i] : x).join(' ');
  }
  if (r == null && /\n/.test(core)) { // varios renglones: cada uno por su lado
    const lines = core.split('\n'); const tl = lines.map(l => t(l));
    if (tl.some((x, i) => x !== lines[i])) r = tl.join('\n');
  }
  if (r == null && I18N.miss.size < 3000) I18N.miss.add(core); // para revisar qué falta traducir
  return r == null ? s : a + r + z;
}
function trOne(s) {
  const e = I18N.exact.get(s);
  if (e != null) return e;
  for (const p of I18N.pats) {
    const m = s.match(p.re);
    if (!m) continue;
    return p.tr.replace(/\{(\d)\}/g, (_, n) => { const i = p.order.indexOf(+n); const v = i < 0 ? '' : m[i + 1]; return t(v); });
  }
  return null;
}

// ---------- la página ----------
(() => {
  if (!I18N) return;
  const SKIP = 'script,style,textarea,[translate="no"],[contenteditable]';
  const ATTRS = ['placeholder', 'title', 'aria-label'];
  const doText = n => {
    const v = n.nodeValue;
    if (!v || !/\p{L}/u.test(v)) return;
    const p = n.parentElement;
    if (!p || p.closest(SKIP)) return;
    const r = t(v);
    if (r !== v) n.nodeValue = r;
  };
  const doAttrs = el => {
    for (const a of ATTRS) {
      const v = el.getAttribute(a);
      if (v && /\p{L}/u.test(v)) { const r = t(v); if (r !== v) el.setAttribute(a, r); }
    }
  };
  const walk = root => {
    if (root.nodeType === 3) return doText(root);
    if (root.nodeType !== 1 || root.closest(SKIP)) return;
    doAttrs(root);
    const tw = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT, {
      acceptNode: n => n.nodeType === 1 && n.matches(SKIP) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT });
    for (let n = tw.nextNode(); n; n = tw.nextNode()) n.nodeType === 3 ? doText(n) : doAttrs(n);
  };
  const obs = new MutationObserver(list => {
    for (const m of list) {
      if (m.type === 'childList') m.addedNodes.forEach(walk);
      else if (m.type === 'characterData') doText(m.target);
      else if (m.type === 'attributes') doAttrs(m.target);
    }
    obs.takeRecords(); // lo que cambiamos aquí no se vuelve a revisar
  });
  walk(document.body);
  document.title = t(document.title);
  obs.observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTRS });
  // alert, confirm y prompt
  const A = window.alert.bind(window), C = window.confirm.bind(window), P = window.prompt.bind(window);
  window.alert = m => A(t(m));
  window.confirm = m => C(t(m));
  window.prompt = (m, d) => P(t(m), d);
})();

// Botones para elegir el idioma (Ajustes y pantalla de entrada)
function languageRow() {
  return h('div', { style: { margin: '10px 0' } }, h('strong', { class: 'small-text' }, '🌐 Idioma (en este equipo)'),
    h('div', { class: 'chips wide', style: { margin: '6px 0 0' } },
      IDIOMAS.map(([v, n]) => h('button', { class: IDIOMA === v ? 'on' : '', translate: 'no', onclick: () => { if (v !== IDIOMA) setIdioma(v); } }, n))),
    h('div', { class: 'muted small-text', style: { marginTop: '4px' } }, 'Los nombres de las partes de la reunión salen como en la guía de jw.org, y los PDF oficiales en el idioma de la congregación.'));
}
