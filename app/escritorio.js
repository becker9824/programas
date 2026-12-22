// Programas · Que se sienta como programa de computadora: clic derecho, menú de arriba (Archivo, Edición, Ver, Ir a, Ayuda) y atajos.
// En el programa de PC el menú es el de Windows (preload.js y main.js); en la web, con ratón, uno propio con las mismas opciones.
// Cada renglón puede decir sus opciones con h('tr', { menu: () => [['Editar…', fn], null, ['Eliminar…', fn, 'danger']] });
// si no las dice, se usan los botones que ya tiene ese renglón (así se respetan los permisos de cada quien).
const PC = window.pcNativo || null;
document.documentElement.classList.add('pc'); // el aire de programa (escritorio.css) va en la PC, la web y el iPhone; PC dice si es el programa de Windows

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
  // En el celular, al bajar, la barra de arriba dice en qué sección estás (como en el iPhone)
  const n = document.querySelector('.sec-name'); if (n) n.textContent = s ? t(s[1]) : '';
  tituloArriba();
}
function tituloArriba() {
  const h1 = document.querySelector('#app h1'), hd = document.querySelector('header');
  hd.classList.toggle('titulo-arriba', scrollY > 24 && !!h1 && view.name !== 'inicio' && h1.getBoundingClientRect().bottom < hd.offsetHeight);
}
addEventListener('scroll', () => { if (innerWidth <= 760) tituloArriba(); }, { passive: true });

// Regresar: el gesto del iPhone, el botón de Android o del ratón y Alt+← vuelven a la sección anterior. Si hay una ventana abierta, la cierran.
try { history.replaceState({ v: { name: 'inicio' } }, ''); } catch (e) {}
function recordarVista(v) {
  if (view.name === v.name && view.id === v.id) return;
  try { history.pushState({ v: JSON.parse(JSON.stringify(v)) }, ''); } catch (e) {} // Safari limita cuántas por minuto
}
addEventListener('popstate', e => {
  const v = e.state && e.state.v, abierta = [...document.querySelectorAll('dialog[open]')].pop();
  if (abierta) {
    try { history.pushState({ v: JSON.parse(JSON.stringify(view)) }, ''); } catch (x) {}
    if (abierta.dispatchEvent(new Event('cancel', { cancelable: true }))) abierta.close();
    return;
  }
  if (!v || (FB_CONFIG && !nube.acceso) || document.querySelector('.kiosk')) return;
  view = v; render(); scrollTo(0, 0);
});

// Las preguntas (“¿Eliminar…?”) salen en una ventana de Windows, con sus botones en el idioma de la app
if (PC && PC.confirmar) {
  window.confirm = m => PC.confirmar(t(String(m)), [t('Aceptar'), t('Cancelar')], /^¿(Eliminar|Borrar|Quitar)/.test(m));
}

// En la web y el iPhone, la pregunta del navegador dice “tal página dice…”. Se cambia por una propia. confirm() tiene que contestar
// en el momento, así que primero contesta que no y, si la persona acepta, se repite el mismo toque ya con la respuesta.
let ultimaPregunta = null, aprobadas = new Set(), repetir = null;
const confirmNavegador = window.confirm.bind(window);
if (!PC) window.confirm = m => {
  if (aprobadas.has(m)) return true;
  const ev = window.event, el = ev && ev.currentTarget;
  const otra = repetir || (el instanceof HTMLElement && (ev.type === 'click' || (ev.type === 'change' && el.type === 'checkbox')) ? () => el.click() : null);
  if (!otra) return confirmNavegador(m); // después de una espera ya no se puede repetir el toque
  const ya = new Set([...aprobadas, m]);
  ultimaPregunta = preguntarBonito(m, () => { aprobadas = ya; const antes = repetir; repetir = otra; try { otra(); } finally { aprobadas = new Set(); repetir = antes; } });
  return false;
};
function preguntarBonito(m, alSi) {
  const p = { alNo: null }, malo = /^¿(Eliminar|Borrar|Quitar)/.exec(m), corte = m.lastIndexOf('?') === m.length - 1 ? -1 : m.indexOf('? ');
  const cerrar = si => { dlg.close(); dlg.remove(); if (si) alSi(); else if (p.alNo) p.alNo(); };
  const dlg = h('dialog', { class: 'pregunta' },
    h('div', { class: 'pregunta-t' }, h('strong', { translate: 'no' }, corte > 0 ? t(m).slice(0, t(m).indexOf('? ') + 1) || t(m) : t(m)), corte > 0 && t(m).includes('? ') ? h('p', { translate: 'no' }, t(m).slice(t(m).indexOf('? ') + 2)) : null),
    h('div', { class: 'pregunta-b' }, h('button', { onclick: () => cerrar(false) }, 'Cancelar'),
      h('button', { class: malo ? 'danger' : 'si', onclick: () => cerrar(true) }, malo ? malo[1] : 'Aceptar')));
  dlg.addEventListener('cancel', e => { e.preventDefault(); cerrar(false); });
  document.body.append(dlg); dlg.showModal();
  return p;
}

// Borrar desde el menú: usa el mismo botón “Eliminar” de su ventana, con su misma pregunta de confirmación
function borrarDesde(abrir) {
  abrir();
  ultimaPregunta = null;
  const dlg = [...document.querySelectorAll('dialog[open]')].pop(), btn = dlg && dlg.querySelector('.dlg-foot .btn.danger');
  if (!btn) return;
  if (!PC) { // la pregunta es una ventana propia: si dice que no, se cierra también la ficha
    const antes = repetir; repetir = null; // al aceptar se repite este botón, no se abre otra ficha
    try { btn.click(); } finally { repetir = antes; }
    if (ultimaPregunta) ultimaPregunta.alNo = () => { dlg.close(); if (dlg.isConnected) dlg.remove(); };
    return;
  }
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
  if (ultimoPuntero !== 'mouse') return hojaAcciones(items, row);
  if (row) row.classList.add('ctx-on');
  const done = () => row && row.classList.remove('ctx-on');
  if (PC) {
    const i = await PC.menu(items.map(x => x && { t: t(x[0]), malo: x[2] === 'danger' })).catch(() => -1);
    done(); if (items[i]) hacer(items[i][1]);
    return;
  }
  document.querySelectorAll('.ctx-menu').forEach(m => m.cerrar());
  const box = h('div', { class: 'ctx-menu', role: 'menu' }, items.map(x => x
    ? h('button', { role: 'menuitem', class: x[2] || '', onclick: () => { box.cerrar(); hacer(x[1]); } }, x[0]) : h('hr')));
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
// Las opciones no salen de un botón: si preguntan algo, lo que se repite es la opción misma
function hacer(fn) { const antes = repetir; repetir = fn; try { fn(); } finally { repetir = antes; } }
// En el celular: dejar el dedo presionado sobre un renglón saca sus opciones desde abajo
function hojaAcciones(items, row) {
  const cerrar = () => { row && row.classList.remove('ctx-on'); dlg.close(); dlg.remove(); };
  const nombre = row && row.querySelector('strong, .pan-n');
  const dlg = h('dialog', { class: 'sheet acciones', onclick: e => { if (e.target === dlg) cerrar(); } },
    h('div', { class: 'acc-g' }, nombre ? h('div', { class: 'acc-t', translate: 'no' }, nombre.textContent.trim()) : null,
      items.filter(Boolean).map(x => h('button', { class: x[2] || '', onclick: () => { cerrar(); hacer(x[1]); } }, x[0]))),
    h('div', { class: 'acc-g' }, h('button', { class: 'acc-no', onclick: cerrar }, 'Cancelar')));
  dlg.addEventListener('cancel', e => { e.preventDefault(); cerrar(); });
  document.body.append(dlg); dlg.showModal(); document.activeElement && document.activeElement.blur();
}
let presion = null, comerClic = 0;
const soltar = () => { if (presion) clearTimeout(presion.id); presion = null; };
addEventListener('pointerdown', e => {
  soltar();
  if (e.pointerType !== 'touch' || !e.isPrimary || !e.target.closest) return;
  const row = e.target.closest('[data-menu]');
  if (!row || e.target.closest('input, select, textarea, a[href], .btn')) return;
  presion = { x: e.clientX, y: e.clientY, id: setTimeout(() => {
    presion = null; const items = (row._menu() || []).filter(x => x !== false);
    if (!items.length || !row.isConnected) return;
    comerClic = Infinity; row.classList.add('ctx-on'); if (navigator.vibrate) navigator.vibrate(12);
    hojaAcciones(items, row);
  }, 450) };
}, true);
addEventListener('pointermove', e => { if (presion && Math.hypot(e.clientX - presion.x, e.clientY - presion.y) > 9) soltar(); }, { capture: true, passive: true });
for (const k of ['pointerup', 'pointercancel']) addEventListener(k, () => { soltar(); if (comerClic === Infinity) comerClic = Date.now() + 350; }, true);
addEventListener('scroll', soltar, { capture: true, passive: true });
addEventListener('click', e => { if (Date.now() < comerClic) { e.preventDefault(); e.stopPropagation(); } comerClic = 0; }, true); // al levantar el dedo no se abre el renglón

let ultimoPuntero = 'mouse';
addEventListener('pointerdown', e => { ultimoPuntero = e.pointerType || 'mouse'; }, true);
addEventListener('contextmenu', e => {
  // Con el dedo no (en el celular, dejar presionado sirve para seleccionar texto). Al escribir, sobre texto marcado o enlaces: el menú normal
  if (ultimoPuntero !== 'mouse' && e.target.closest && e.target.closest('[data-menu]')) return e.preventDefault(); // Android: ya lo atiende dejar presionado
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
