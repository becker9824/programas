// Programas · Que se sienta como programa de computadora: clic derecho, menú de arriba (Archivo, Edición, Ver, Ir a, Ayuda) y atajos.
// En el programa de PC el menú es el de Windows (preload.js y main.js); en la web, con ratón, uno propio con las mismas opciones.
// Cada renglón puede decir sus opciones con h('tr', { menu: () => [['Editar…', fn], null, ['Eliminar…', fn, 'danger']] });
// si no las dice, se usan los botones que ya tiene ese renglón (así se respetan los permisos de cada quien).
const PC = window.pcNativo || null;
if (PC) document.documentElement.classList.add('pc');

// Menú fijo a la izquierda: todas las secciones a la vista, por tema (o sueltas, si así lo eligió en Personalizar)
function menuLado(nav, items) {
  const y = nav.scrollTop;
  const btn = ([v, n, c]) => h('button', { class: isActiveView(v) ? 'active' : null, title: n, 'aria-current': isActiveView(v) ? 'page' : null, onclick: () => go({ name: v }) }, icon(v, 18), h('span', { class: 'lado-n' }, n), badge(c));
  // Ajustes se queda siempre abajo, junto a Ayuda
  const aj = items.find(i => i[0] === 'settings'), viejo = document.querySelector('.lado-aj');
  if (viejo) viejo.remove();
  if (aj) { const b = btn(aj); b.classList.add('search-btn', 'lado-aj'); document.querySelector('.help-btn').before(b); }
  items = items.filter(i => i !== aj);
  const list = menuSuelto() ? [items] : [items.filter(i => !NAV_GROUPS.some(g => g[3].includes(i[0]))), ...NAV_GROUPS.map(g => [g[1], ...items.filter(i => g[3].includes(i[0]))]).filter(g => g.length > 1)];
  nav.replaceChildren(...list.flatMap(g => typeof g[0] === 'string' ? [h('div', { class: 'lado-g' }, g[0]), ...g.slice(1).map(btn)] : g.map(btn)));
  nav.scrollTop = y;
  const on = nav.querySelector('.active');
  if (on) on.scrollIntoView({ block: 'nearest' });
  nav.onscroll = () => nav.classList.toggle('sigue', nav.scrollHeight - nav.clientHeight - nav.scrollTop > 6); // se desvanece abajo si hay más
  nav.onscroll();
}
function tituloVentana() {
  const s = nube.acceso && navItems(true).find(([v]) => isActiveView(v));
  document.title = s && s[0] !== 'inicio' ? t(s[1]) + ' - Programas' : 'Programas';
}
// Las preguntas (“¿Eliminar…?”) salen en una ventana de Windows, con sus botones en el idioma de la app
if (PC && PC.confirmar) {
  window.confirm = m => PC.confirmar(t(String(m)), [t('Aceptar'), t('Cancelar')], /^¿(Eliminar|Borrar|Quitar)/.test(m));
}

// Borrar desde el menú: usa el mismo botón “Eliminar” de su ventana, con su misma pregunta de confirmación
function borrarDesde(abrir) {
  abrir();
  const dlg = [...document.querySelectorAll('dialog[open]')].pop(), btn = dlg && dlg.querySelector('.dlg-foot .btn.danger');
  if (!btn) return;
  const preguntar = window.confirm; let si = true;
  window.confirm = m => (si = preguntar.call(window, m));
  try { btn.click(); } finally { window.confirm = preguntar; }
  if (!si) { dlg.close(); if (dlg.isConnected) dlg.remove(); }
}
const copiarTexto = (text, ok = 'Copiado') => navigator.clipboard.writeText(text).then(() => toast(ok), () => toast('No se pudo copiar'));

// Opciones de un hermano y de un evento (se usan en varias pantallas)
function menuHermano(pr) {
  const c = FB_CONFIG && isElder() ? nube.contactos.get(pr.id) || {} : {};
  return [['Abrir ficha…', () => openProfileDialog(pr)], FB_CONFIG && isElder() ? ['Avisar una ausencia…', () => openAbsenceDialog(pr.id, pr.name, render)] : false, null,
    ['Copiar nombre', () => copiarTexto(pr.name)], c.tel ? ['Copiar teléfono', () => copiarTexto(c.tel)] : false, c.tel ? ['Escribir por WhatsApp', () => window.open(waLink(c.tel), '_blank')] : false,
    ...(canPeople() ? [null, ['Eliminar…', () => borrarDesde(() => openProfileDialog(pr)), 'danger']] : [])];
}
const menuEvento = e => [['Editar…', () => openEventDialog(e)], null, ['Borrar…', () => borrarDesde(() => openEventDialog(e)), 'danger']];

const FILAS = 'tr, .cal-ev, .pitem, .urow, .fam, .ann, .tile, .member, .pan-person, li, .card';
const ctxVisible = b => !b.disabled && b.offsetParent !== null;
function menuDeBotones(row) {
  if (row.matches('.card:not(.pitem):not(.fam)') && row.querySelector('input:not([type=checkbox]), select, textarea, table, .card')) return null; // un formulario, no un renglón
  if (row.matches('button.tile') && !row.closest('.editing')) return [['Abrir', () => row.click()]];
  const seen = new Set(), out = [];
  for (const b of row.querySelectorAll('button, a[href]')) {
    if (!ctxVisible(b)) continue;
    const words = /\p{L}/u.test(b.textContent), t = (words ? b.textContent : b.title).trim();
    if (!t || t.length > 40 || seen.has(t)) continue;
    seen.add(t); out.push([t, () => b.click(), b.classList.contains('danger') || /^(Quitar|Borrar|Eliminar)/.test(t) ? 'danger' : '']);
  }
  if (!out.length || out.length > 9) return null;
  const bad = out.filter(x => x[2]), good = out.filter(x => !x[2]);
  return good.length && bad.length ? [...good, null, ...bad] : out;
}
function menuGeneral() {
  const items = [];
  if (FB_CONFIG && nube.acceso) items.push(['Buscar…', openSearch], ['Ir a Inicio', () => go({ name: 'inicio' })]);
  items.push(['Ayuda de esta pantalla', () => openHelp()], null, ['Volver a cargar', () => location.reload()]);
  return items;
}
async function mostrarMenu(items, e, row) {
  if (row) row.classList.add('ctx-on');
  const done = () => row && row.classList.remove('ctx-on');
  if (PC) {
    const i = await PC.menu(items.map(x => x && { t: t(x[0]), malo: x[2] === 'danger' })).catch(() => -1);
    done(); if (items[i]) items[i][1]();
    return;
  }
  document.querySelectorAll('.ctx-menu').forEach(m => m.cerrar());
  const box = h('div', { class: 'ctx-menu', role: 'menu' }, items.map(x => x
    ? h('button', { role: 'menuitem', class: x[2] || '', onclick: () => { box.cerrar(); x[1](); } }, x[0]) : h('hr')));
  const out = ev => { if (ev.type !== 'keydown' ? !box.contains(ev.target) : ev.key === 'Escape') { ev.type === 'keydown' && ev.preventDefault(); box.cerrar(); } };
  const keys = ev => { const b = [...box.querySelectorAll('button')], i = b.indexOf(document.activeElement);
    if (ev.key === 'ArrowDown' || ev.key === 'ArrowUp') { ev.preventDefault(); b[(i + (ev.key === 'ArrowDown' ? 1 : -1) + b.length) % b.length].focus(); } };
  const evs = ['pointerdown', 'scroll', 'blur', 'keydown'];
  box.cerrar = () => { evs.forEach(k => removeEventListener(k, out, true)); box.remove(); done(); };
  box.addEventListener('keydown', keys);
  (document.querySelector('dialog[open]') || document.body).append(box);
  const z = parseFloat(document.documentElement.style.zoom) || 1, r = box.getBoundingClientRect();
  box.style.left = Math.max(4, Math.min(e.clientX, innerWidth - r.width - 6)) / z + 'px';
  box.style.top = Math.max(4, Math.min(e.clientY, innerHeight - r.height - 6)) / z + 'px';
  evs.forEach(k => addEventListener(k, out, true));
  box.querySelector('button').focus({ preventScroll: true });
}
let ultimoPuntero = 'mouse';
addEventListener('pointerdown', e => { ultimoPuntero = e.pointerType || 'mouse'; }, true);
addEventListener('contextmenu', e => {
  // Con el dedo no (en el celular, dejar presionado sirve para seleccionar texto). Al escribir, sobre texto marcado o enlaces: el menú normal
  if (ultimoPuntero !== 'mouse' || e.shiftKey) return;
  const el = e.target;
  if (!el.closest || el.closest('input:not([type=checkbox]):not([type=radio]), textarea, select, a[href], img, .leaflet-container, .ctx-menu, .kiosk') || el.isContentEditable) return;
  if (String(getSelection()).trim()) return;
  let row = null, items = null;
  for (let r = el.closest(FILAS); r && !items; r = r.parentElement && r.parentElement.closest(FILAS)) {
    const own = r._menu && r._menu();
    items = own ? own.filter(x => x !== false) : menuDeBotones(r); if (items) row = r;
  }
  if (!items && !PC) return; // en la web, fuera de un renglón, se queda el menú del navegador
  if (!items && document.querySelector('dialog[open]')) return;
  e.preventDefault();
  mostrarMenu(items || menuGeneral(), e, row);
});

// Menú de arriba (solo en el programa de PC) y atajos
function mandarSecciones() {
  if (!PC || !FB_CONFIG) return;
  const items = nube.acceso ? navItems(true).map(([v, n]) => ({ v, t: t(n) })) : [], key = JSON.stringify([items, IDIOMA]);
  if (mandarSecciones.last !== key) { mandarSecciones.last = key; PC.secciones(items); }
}
if (PC) {
  PC.alPedir((orden, dato) => {
    if (orden === 'novedades') return abrirNovedades();
    if (FB_CONFIG && !nube.acceso) return;
    if (document.querySelector('dialog[open], .kiosk')) return; // primero hay que cerrar la ventana abierta
    if (orden === 'ir' && navItems(true).some(([v]) => v === dato)) go({ name: dato });
    else if (orden === 'buscar' && FB_CONFIG) openSearch();
    else if (orden === 'ayuda') openHelp();
    else if (orden === 'hermano' && canPeople()) openProfileDialog();
    else if (orden === 'anuncio' && isElder()) openAnnouncementDialog(null);
  });
  setInterval(mandarSecciones, 3000); // los permisos pueden cambiar con la app abierta
}
