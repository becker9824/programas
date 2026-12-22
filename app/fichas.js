// ---------- actualizar hermanos con las fichas PDF de NWS Desktop (ZIP o PDF sueltos) ----------
// En NWS: "Información de Persona detallada", un PDF por hermano. Todo se lee en este equipo (nada se manda a internet).
// Actualiza teléfono, dirección y contacto de emergencia (contactos/{perfil}) y, con Programa VyM, fechas de nacimiento y bautismo.
// Lo que en la ficha viene vacío no borra lo que ya tiene la app.
async function unzipPdfs(file) {
  const b = new Uint8Array(await file.arrayBuffer()), v = new DataView(b.buffer);
  if (b[0] === 0x52 && b[1] === 0x61 && b[2] === 0x72) throw new Error('Los archivos RAR no se pueden abrir aquí. Descomprímelo (clic derecho → Extraer) y elige todos los PDF juntos.');
  let e = b.length - 22;
  while (e >= 0 && v.getUint32(e, true) !== 0x06054b50) e--;
  if (e < 0) throw new Error('Ese ZIP está dañado o no es un ZIP.');
  if (typeof DecompressionStream !== 'function') throw new Error('Este equipo no puede abrir ZIP. Descomprímelo y elige todos los PDF juntos, o hazlo en la computadora.');
  const out = [], dec = new TextDecoder();
  for (let n = v.getUint16(e + 10, true), p = v.getUint32(e + 16, true); n--;) {
    const flags = v.getUint16(p + 8, true), how = v.getUint16(p + 10, true), size = v.getUint32(p + 20, true), nl = v.getUint16(p + 28, true), at = v.getUint32(p + 42, true);
    const name = dec.decode(b.subarray(p + 46, p + 46 + nl));
    p += 46 + nl + v.getUint16(p + 30, true) + v.getUint16(p + 32, true);
    if (!/\.pdf$/i.test(name)) continue;
    if (flags & 1) throw new Error('El ZIP tiene contraseña. Descomprímelo y elige todos los PDF juntos.');
    const s = at + 30 + v.getUint16(at + 26, true) + v.getUint16(at + 28, true), raw = b.slice(s, s + size);
    out.push(how === 0 ? raw : new Uint8Array(await new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer()));
  }
  return out;
}
// Textos del PDF con su lugar en la hoja; la hoja 2 sigue debajo de la 1
async function pdfItems(data) {
  const pdf = await (await loadPdfjs()).getDocument({ data, verbosity: 0 }).promise, out = [];
  try {
    for (let i = 1; i <= pdf.numPages; i++)
      for (const t of (await (await pdf.getPage(i)).getTextContent()).items) if (t.str.trim()) out.push({ x: t.transform[4], y: t.transform[5] - (i - 1) * 1000, s: t.str.trim() });
  } finally { pdf.destroy(); }
  return out;
}
// Una ficha → datos. null si el PDF no es una ficha de persona de NWS.
function parseFicha(items) {
  const y = label => { const i = items.find(t => t.s === label); return i ? i.y : null; };
  const L = Object.fromEntries(['Nombre', 'Dirección', 'Correo', 'Teléfono', 'Fecha de nacimiento', 'Género', 'Notas', 'Contactos de emergencia', 'Datos Espirituales',
    'Grupo', 'Privilegio', 'Fecha de bautismo', 'Aprobado como', 'Precursor', 'Asignar'].map(k => [k, y(k)]));
  if (Object.values(L).some(v => v === null)) return null;
  const box = (from, to, x0, x1) => items.filter(t => t.y < from + 4 && t.y > to + 4 && t.x >= x0 && t.x < x1);
  const join = a => squash(a.map(t => t.s).join(' '));
  const phone = s => squash(s.replace(/^[^\d+(]*:\s*/, '').replace(/^\([^\d)]*\)\s*/, ''));
  const digits = s => s.replace(/\D/g, '');
  const tels = box(L['Teléfono'], L['Fecha de nacimiento'], 390, 600).map(t => t.s).filter(s => digits(s).length >= 7);
  // Contactos de emergencia: hasta tres columnas; el principal lleva asterisco
  const em = items.filter(t => t.y < L['Contactos de emergencia'] - 4 && t.y > L['Datos Espirituales'] + 4);
  const top = em.find(t => t.s.startsWith('*')) || [...em].sort((a, b) => b.y - a.y || a.x - b.x)[0];
  let emergencia = '', emergenciaTel = '';
  if (top) {
    const col = t => Math.floor((t.x - 20) / 187), mine = em.filter(t => col(t) === col(top));
    emergencia = join(mine.filter(t => Math.abs(t.y - top.y) < 4)).replace(/^\*\s*/, '');
    const tel = mine.filter(t => t.y < top.y - 4 && t.y > top.y - 40).sort((a, b) => b.y - a.y).find(t => digits(t.s).length >= 7 && !t.s.includes('@') && !/^\d{4}\/\d\d\/\d\d/.test(t.s));
    emergenciaTel = tel ? phone(tel.s) : '';
  }
  const val = (a, b) => join(box(L[a], L[b], 126, 300));
  // Las fechas, el sexo, el nombramiento… se entienden igual que en una lista de Excel
  const [p] = rowsToPeople([['Nombre', 'Sexo', 'Nacimiento', 'Privilegio', 'Fecha de bautismo', 'Precursor', 'Grupo', 'Teléfono', 'Dirección'],
    [join(box(L.Nombre, L['Dirección'], 105, 300)), join(box(L['Género'], L.Notas, 105, 300)), join(box(L['Fecha de nacimiento'], L['Género'], 390, 600)).split(' ')[0],
      val('Privilegio', 'Fecha de bautismo'), val('Fecha de bautismo', 'Aprobado como').split(' ')[0], val('Precursor', 'Asignar'), val('Grupo', 'Privilegio').replace(/\s*\(.*$/, ''),
      phone(tels.find(s => /^m[oó]vil/i.test(s)) || tels[0] || ''), join(box(L['Dirección'], L.Correo, 105, 340))]]);
  return p ? { ...p, emergencia, emergenciaTel } : null;
}
// ¿Quién es en la app? Con el mismo nombre se une solo; con uno parecido (le falta o le sobra un apellido, una letra distinta) se pregunta.
const fichaWords = s => norm(s).split(/[^a-z0-9ñ]+/).filter(w => w.length > 1 && !['de', 'del', 'la', 'las', 'los', 'y'].includes(w));
// Misma palabra o casi: hasta una letra de diferencia (Gonzales/González, Jhon/John)
function sameWord(a, b) {
  if (a === b) return true;
  if (Math.min(a.length, b.length) < 4 || Math.abs(a.length - b.length) > 1) return false;
  let i = 0, j = 0;
  while (i < a.length && a[i] === b[i]) i++;
  while (j < Math.min(a.length, b.length) - i && a[a.length - 1 - j] === b[b.length - 1 - j]) j++;
  const x = a.slice(i, a.length - j), y = b.slice(i, b.length - j);
  return x.length + y.length <= 2 && x.length < 2 && y.length < 2 || (x.length === 2 && x === y[1] + y[0]);
}
// Qué tanto se parece la ficha a un hermano de la app: null si no; si sí, { score, sure, why }
function fichaScore(f, prof) {
  if (f.sex && prof.sex && f.sex !== prof.sex) return null;
  const a = fichaWords(f.name), rest = fichaWords(prof.name), b = [...rest], tail = s => (s || '').replace(/\D/g, '').slice(-10);
  if (!a.length || !b.length) return null;
  const firstOk = b.some(w => sameWord(w, a[0])) || a.some(w => sameWord(w, b[0]));
  let hits = 0;
  for (const w of a) { const i = rest.findIndex(x => sameWord(x, w)); if (i >= 0) { hits++; rest.splice(i, 1); } }
  const part = hits / Math.min(a.length, b.length), born = !!f.born && f.born === prof.nacimiento, notBorn = !!f.born && !!prof.nacimiento && !born;
  const c = nube.contactos.get(prof.id) || {}, tel = tail(f.tel).length >= 7 && tail(f.tel) === tail(c.tel);
  // El teléfono solo no basta (lo comparten las familias); con otra fecha de nacimiento, todos los nombres deben coincidir
  if (!firstOk || !(hits >= 2 && part >= (notBorn ? 1 : 0.6) || (born && hits >= 1) || (tel && hits >= 1 && part >= 0.5))) return null;
  const why = [born ? 'misma fecha de nacimiento' : '', tel ? 'mismo teléfono' : '', notBorn ? 'ojo: otra fecha de nacimiento' : ''].filter(Boolean);
  return { score: part + hits * 0.1 + (born ? 1 : 0) + (tel ? 0.4 : 0) - (notBorn ? 0.5 : 0), sure: born && part === 1 && hits >= 2, why };
}
// Reparte las fichas entre los hermanos sin repetir a nadie: primero los nombres iguales, luego los más parecidos
function matchFichas(rows, set) {
  const taken = new Set();
  for (const r of rows) { const p = profByName(r.f.name); if (p && !taken.has(p.id)) { taken.add(p.id); set(r, p); } }
  const pairs = [];
  for (const r of rows) if (!r.prof) for (const p of state.profiles) { if (taken.has(p.id)) continue; const m = fichaScore(r.f, p); if (m) pairs.push({ r, p, ...m }); }
  pairs.sort((x, y) => y.score - x.score);
  for (const { r, p, sure, why } of pairs) {
    if (r.prof || taken.has(p.id)) continue;
    taken.add(p.id); set(r, p); if (!sure) { r.ask = true; r.why = why; r.on = false; }
  }
}
const FICHA_CONTACT = { tel: ['Teléfono', 60], dir: ['Dirección', 300], emergencia: ['Contacto de emergencia', 150], emergenciaTel: ['Teléfono de emergencia', 60] };
// Lo que cambiaría: [campo, título, antes, después]
function fichaChanges(f, prof) {
  const c = nube.contactos.get(prof.id) || {}, out = [], tail = s => s.replace(/\D/g, '').slice(-10);
  for (const [k, [label, max]] of Object.entries(FICHA_CONTACT)) {
    const now = c[k] || '', next = (f[k] || '').slice(0, max);
    if (!next || norm(next) === norm(now) || (/tel/i.test(k) && now && tail(now) === tail(next))) continue; // el mismo número escrito de otra forma no es cambio
    out.push([k, label, now, next]);
  }
  if (can('programa')) for (const [k, src, label] of [['nacimiento', 'born', 'Fecha de nacimiento'], ['bautismoFecha', 'baptDate', 'Fecha de bautismo']])
    if (f[src] && f[src] !== prof[k]) out.push([k, label, prof[k] || '', f[src]]);
  return out;
}
function openFichasDialog() {
  const fileI = h('input', { type: 'file', accept: '.zip,.rar,.pdf', multiple: true });
  const box = h('div'), err = h('div', { class: 'err' });
  let rows = []; // { f, prof, on, isNew, ask: hay que preguntar si es el mismo, pick: lo eligió la persona }
  const close = () => { dlg.close(); dlg.remove(); };
  const saveBtn = h('button', { class: 'btn primary', disabled: true, onclick: apply }, 'Actualizar');
  const todo = () => rows.filter(r => r.isNew || (r.prof && r.on && r.changes.length));
  const count = () => { const n = todo().length; saveBtn.disabled = !n; saveBtn.textContent = n ? `Actualizar ${n}` : 'Actualizar'; };
  const setProf = (r, prof) => { r.prof = prof; r.changes = prof ? fichaChanges(r.f, prof) : []; };
  function draw() {
    const asks = rows.filter(r => r.ask), found = rows.filter(r => r.prof && !r.pick && !r.ask), change = found.filter(r => r.changes.length), lost = rows.filter(r => !r.ask && (!r.prof || r.pick));
    const taken = new Set([...found, ...asks].map(r => r.prof.id)), free = state.profiles.filter(p => !taken.has(p.id)).sort((a, b) => a.name.localeCompare(b.name));
    const answer = (r, yes) => { r.ask = false; if (yes) { r.on = true; r.same = true; } else setProf(r, null); };
    const list = r => r.changes.map(([, label, was, now]) => h('div', { class: 'small-text' }, h('span', { class: 'muted' }, label), ': ', was ? h('span', { translate: 'no' }, h('s', { class: 'muted' }, was), ' → ') : null, h('strong', { translate: 'no' }, now)));
    const scroll = (box.querySelector('.ficha-list') || {}).scrollTop || 0; // que la lista no brinque al contestar
    box.replaceChildren(
      h('p', { class: 'small-text' }, h('strong', null, `${change.length} con cambios`), ` · ${found.length - change.length} ya están al día`, asks.length ? ` · ${asks.length} por confirmar` : '', lost.length ? ` · ${lost.length} sin encontrar` : ''),
      h('div', { class: 'ficha-list', style: { maxHeight: '48vh', overflow: 'auto' } },
        asks.length > 1 ? h('div', { class: 'ficha-row' }, h('div', { style: { flex: 1 } }, 'Estos nombres se parecen, pero no son iguales. Revisa cada uno.'),
          h('button', { class: 'btn small', onclick: () => { if (confirm(`¿Ya los revisaste? Se van a tomar los ${asks.length} como los mismos hermanos.`)) { asks.forEach(r => answer(r, true)); draw(); } } }, 'Sí a todos')) : null,
        asks.map(r => h('div', { class: 'ficha-row ficha-ask' }, h('div', { style: { flex: 1 } }, h('div', { class: 'small-text' }, '¿Es el mismo hermano?'),
          h('div', null, h('span', { class: 'muted small-text' }, 'En la ficha'), ': ', h('strong', { translate: 'no' }, r.f.name)),
          h('div', null, h('span', { class: 'muted small-text' }, 'En la app'), ': ', h('strong', { translate: 'no' }, r.prof.name)),
          r.why.map(w => h('div', { class: 'small-text muted' }, w)),
          h('div', { class: 'row', style: { gap: '8px', margin: '8px 0 4px' } }, h('button', { class: 'btn small primary', onclick: () => { answer(r, true); draw(); } }, 'Sí, es el mismo'),
            h('button', { class: 'btn small', onclick: () => { answer(r, false); draw(); } }, 'No, es otro')), list(r)))),
        lost.map(r => h('div', { class: 'ficha-row' }, h('div', { style: { flex: 1 } }, h('strong', { translate: 'no' }, r.f.name), h('div', { class: 'muted small-text' }, 'No encontré este nombre en la app. ¿Quién es?'),
          h('select', { style: { maxWidth: '100%' }, onchange: e => { r.isNew = e.target.value === 'nuevo'; r.pick = true; setProf(r, state.profiles.find(p => p.id === e.target.value) || null); r.on = true; draw(); } },
            h('option', { value: '' }, 'Saltar'),
            can('programa') && r.f.sex ? h('option', { value: 'nuevo', selected: !!r.isNew }, '+ Agregar como nuevo') : null,
            free.map(p => h('option', { value: p.id, selected: r.prof === p, translate: 'no' }, p.name))), list(r)))),
        change.map(r => h('label', { class: 'ficha-row' }, h('input', { type: 'checkbox', checked: r.on, onchange: e => { r.on = e.target.checked; count(); } }),
          h('div', { style: { flex: 1 } }, h('strong', { translate: 'no' }, r.prof.name), r.same ? h('div', { class: 'muted small-text', translate: 'no' }, '= ' + r.f.name) : null, list(r))))));
    box.querySelector('.ficha-list').scrollTop = scroll;
    count();
  }
  fileI.addEventListener('change', async () => {
    const files = [...fileI.files]; if (!files.length) return;
    err.textContent = ''; rows = []; count();
    const msg = h('p', { class: 'muted' }, 'Leyendo…'); box.replaceChildren(msg);
    try {
      const pdfs = [];
      for (const f of files) { if (/\.pdf$/i.test(f.name)) pdfs.push(new Uint8Array(await f.arrayBuffer())); else pdfs.push(...await unzipPdfs(f)); }
      let bad = 0;
      for (const [i, d] of pdfs.entries()) {
        msg.textContent = `Leyendo ${i + 1} de ${pdfs.length}…`;
        const f = await pdfItems(d).then(parseFicha).catch(e => (console.warn('ficha', e.message), null));
        if (!f) { bad++; continue; }
        rows.push({ f, on: true, isNew: false, prof: null, changes: [] });
      }
      if (!rows.length) throw new Error('No encontré fichas de hermanos. Deben ser los PDF “Información de Persona detallada” de NWS Desktop, en español.');
      matchFichas(rows, setProf); draw(); if (bad) err.textContent = `${bad} PDF no son fichas de NWS y se saltaron.`;
    } catch (e) { rows = []; count(); box.replaceChildren(); err.textContent = e.message || 'No se pudo leer el archivo.'; }
  });
  async function apply() {
    const list = todo(), added = []; saveBtn.disabled = true; fileI.disabled = true;
    try {
      for (const r of list) {
        const { f } = r;
        if (r.isNew) {
          const preset = PRIV_PRESETS.find(x => x[2] && x[2] === f.nombramiento);
          r.prof = { id: uid(), name: f.name, sex: f.sex, age: f.age, notes: '', familyId: null, tipo: f.tipo, auxMeses: [], nombramiento: f.nombramiento, situacion: '', bautizado: f.bautizado,
            capitan: false, nacimiento: f.born, bautismoFecha: f.baptDate, esperanza: '' };
          if (preset) r.prof.puede = [...preset[1]];
          state.profiles.push(r.prof); added.push({ p: f, id: r.prof.id }); r.changes = fichaChanges(f, r.prof);
        }
        for (const [k, , , now] of r.changes) {
          if (k === 'nacimiento') { r.prof.nacimiento = now; r.prof.age = f.age; }
          if (k === 'bautismoFecha') { r.prof.bautismoFecha = now; r.prof.bautizado = true; }
        }
      }
      if (can('programa')) { save(); refreshDatalist(); }
      await Promise.all(list.map(r => {
        const upd = r.changes.filter(([k]) => FICHA_CONTACT[k]); if (!upd.length) return null;
        const c = nube.contactos.get(r.prof.id) || {}, data = Object.fromEntries(Object.keys(FICHA_CONTACT).map(k => [k, c[k] || '']));
        for (const [k, , , now] of upd) data[k] = now;
        return F.setDoc(congRef('contactos', r.prof.id), data);
      }));
      if (added.length && canGroups()) await importGroups(added);
      logChange(`Actualizó ${list.length} hermanos con las fichas de NWS`);
      close(); render(); toast(`Listo: ${list.length} actualizado${list.length === 1 ? '' : 's'}`);
    } catch (e) { fileI.disabled = false; saveBtn.disabled = false; err.textContent = 'No se guardó todo: ' + errMsg(e); }
  }
  const dlg = h('dialog', { class: 'dlg wide' },
    h('div', { class: 'dlg-body' }, h('h3', null, 'Actualizar con fichas de NWS'),
      h('p', { class: 'muted small-text', style: { margin: 0 } }, 'Elige el ZIP (o todos los PDF juntos) con las fichas “Información de Persona detallada” de NWS Desktop. Verás los cambios antes de guardarlos. Lo que venga vacío en la ficha no borra lo que ya tiene la app.'),
      h('div', { class: 'row' }, fileI), box, err),
    h('div', { class: 'dlg-foot' }, h('button', { class: 'btn', onclick: close }, 'Cancelar'), saveBtn));
  document.body.append(dlg); dlg.showModal();
}
