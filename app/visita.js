// Programas · Visita del superintendente de circuito: todo lo preparado para esa semana y la tarjeta de bienvenida.
// Se carga en orden desde index.html (scripts normales: comparten variables y funciones).
//
// visitas/{id del evento} = { sc, esposa, desde, hasta, reuniones: [{ dia, hora, tipo, lugar, nota }],
//   comidas: [{ dia, tipo, quien, hora, lugar }], salidas: [{ dia, hora, lugar, dirige, territorio, nota }],
//   predicacion, territorios, notas }
// Va junto a un evento “visita” del Calendario (mismo id): así sale en Semanas y en el programa.
// La ven todos los de la congregación; la preparan los ancianos (cualquier función).

const VISIT_MEETINGS = [
  ['congregacion', 'Reunión de entre semana'],
  ['fin', 'Reunión del fin de semana'],
  ['precursores', 'Reunión con los precursores'],
  ['nombrados', 'Reunión con los ancianos y siervos ministeriales'],
  ['otra', 'Otra reunión'],
];
const VISIT_MEALS = [['desayuno', 'Desayuno'], ['comida', 'Comida'], ['cena', 'Cena']];
const visitMeetingLabel = t => (VISIT_MEETINGS.find(x => x[0] === t) || VISIT_MEETINGS[4])[1];
const visitMealLabel = t => (VISIT_MEALS.find(x => x[0] === t) || VISIT_MEALS[1])[1];
const visitDays = v => { const out = []; if (!v.desde) return out; for (let d = v.desde; d <= (v.hasta || v.desde) && out.length < 14; d = addDays(d, 1)) out.push(d); return out; };
const visitDayLabel = d => capFirst(toDate(d).toLocaleDateString('es', { weekday: 'long', day: 'numeric', month: 'long' }));
const visitRange = v => !v.hasta || v.hasta === v.desde ? fmtShort(v.desde) : `${fmtShort(v.desde)} – ${fmtShort(v.hasta)}`;
const visitCouple = v => v.esposa ? `Hermanos ${v.sc} y ${v.esposa}` : `Hermano ${v.sc}`;
// La visita que viene (o la que está pasando ahora)
const nextVisit = () => nube.visitas.filter(v => (v.hasta || v.desde) >= todayISO()).sort((a, b) => a.desde.localeCompare(b.desde))[0] || null;

// Todo lo de un día, por hora: reuniones, salidas y comidas
function visitAgenda(v, d) {
  const out = [];
  for (const m of v.reuniones || []) if (m.dia === d) out.push({ hora: m.hora, kind: 'reunion', t: visitMeetingLabel(m.tipo), s: [m.lugar, m.nota].filter(Boolean).join(' · ') });
  for (const s of v.salidas || []) if (s.dia === d) out.push({ hora: s.hora, kind: 'salida', t: 'Salida al servicio' + (s.lugar ? ': ' + s.lugar : ''),
    s: [s.dirige ? 'Dirige ' + s.dirige : '', s.territorio ? 'Territorio ' + s.territorio : '', s.nota].filter(Boolean).join(' · ') });
  const order = { desayuno: '07:00', comida: '13:00', cena: '19:30' };
  for (const c of v.comidas || []) if (c.dia === d) out.push({ hora: c.hora, sort: c.hora || order[c.tipo], kind: 'comida', t: visitMealLabel(c.tipo) + (c.quien ? ': ' + c.quien : ''), s: c.lugar || '' });
  return out.sort((a, b) => (a.sort || a.hora || '99').localeCompare(b.sort || b.hora || '99'));
}
// El programa publicado de la semana de la visita (entre semana, fin de semana y mecánicas)
function visitWeek(v) {
  const weeks = can('programa') ? publicWeeks() : nube.publico ? JSON.parse(nube.publico.semanas || '[]') : [];
  return weeks.find(w => w.date <= v.desde && addDays(w.date, 6) >= v.desde) || weeks.find(w => w.date >= v.desde && w.date <= (v.hasta || v.desde)) || null;
}

function renderVisit() {
  const editor = isElder(), today = todayISO();
  const all = [...nube.visitas].sort((a, b) => a.desde.localeCompare(b.desde));
  const coming = all.filter(v => (v.hasta || v.desde) >= today), past = all.filter(v => (v.hasta || v.desde) < today).reverse();
  // Eventos “visita” del Calendario que todavía no tienen nada preparado
  const loose = nube.eventos.filter(e => e.tipo === 'visita' && (e.hasta || e.desde) >= today && !nube.visitas.some(v => v.id === e.id));
  return h('div', null,
    h('div', { class: 'row spread', style: { alignItems: 'flex-start' } },
      h('div', null, h('h1', null, 'Visita del superintendente'),
        h('p', { class: 'sub', style: { margin: 0 } }, editor ? 'Prepara todo para la semana de la visita: reuniones, comidas, salidas al servicio y la tarjeta de bienvenida.'
          : 'Todo lo preparado para la semana de la visita del superintendente de circuito.')),
      editor ? h('button', { class: 'btn primary', onclick: () => openVisitEditor(null) }, '+ Preparar una visita') : null),
    loose.map(e => h('div', { class: 'card notice', style: { marginTop: '12px' } },
      h('div', null, h('strong', null, evTitle(e)), ' · ', fmtRange(e)),
      editor ? h('button', { class: 'btn small primary', style: { marginTop: '8px' }, onclick: () => openVisitEditor(null, e) }, 'Preparar esta visita') : null)),
    coming.length ? coming.map(v => visitCard(v, editor))
      : loose.length ? null : h('div', { class: 'card empty', style: { marginTop: '12px' } }, editor ? 'No hay ninguna visita preparada. Toca “+ Preparar una visita”.' : 'Todavía no hay una visita preparada.'),
    past.length ? [h('h2', { class: 'group' }, 'Visitas anteriores'),
      past.slice(0, 6).map(v => h('details', { class: 'card', style: { padding: '12px 16px' } },
        h('summary', null, h('strong', null, visitCouple(v)), h('span', { class: 'muted small-text' }, ' · ' + visitRange(v))), visitBody(v)))] : null);
}

function visitCard(v, editor) {
  const w = visitWeek(v), prog = can('programa') && state.programs.find(p => p.date <= v.desde && addDays(p.date, 6) >= v.desde);
  const adjusted = prog && visitAdjusted(prog);
  return h('div', { class: 'card visit-card' },
    h('div', { class: 'visit-head' },
      h('div', { class: 'visit-kicker' }, 'Visita del superintendente de circuito'),
      h('div', { class: 'visit-names' }, visitCouple(v)),
      h('div', { class: 'visit-dates' }, visitRange(v))),
    h('div', { class: 'row', style: { gap: '8px', margin: '12px 0 4px', flexWrap: 'wrap' } },
      editor ? h('button', { class: 'btn primary', onclick: () => openVisitEditor(v) }, '✏️ Preparar o cambiar') : null,
      h('button', { class: 'btn', onclick: () => visitCardPDF(v) }, '💌 Tarjeta de bienvenida'),
      prog && !adjusted ? h('button', { class: 'btn', onclick: () => { if (adjustForVisit(prog)) render(); } }, 'Ajustar el programa para la visita') : null),
    !w ? h('p', { class: 'muted small-text' }, 'El programa de esa semana todavía no está publicado; la tarjeta lo incluirá cuando esté.') : null,
    visitBody(v));
}

function visitBody(v) {
  const days = visitDays(v);
  const kindIc = { reunion: '🏛️', salida: '🚶', comida: '🍽️' };
  return h('div', { class: 'visit-body' },
    days.map(d => {
      const items = visitAgenda(v, d);
      return h('div', { class: 'visit-day' }, h('div', { class: 'visit-day-t' }, visitDayLabel(d)),
        items.length ? items.map(x => h('div', { class: 'visit-item' }, h('span', { class: 'visit-h' }, x.hora ? fmtHora(x.hora) : ''),
          h('div', null, h('div', null, kindIc[x.kind] + ' ', x.t), x.s ? h('div', { class: 'muted small-text' }, x.s) : null)))
          : h('div', { class: 'muted small-text' }, 'Nada preparado este día.'));
    }),
    v.predicacion ? [h('h3', { class: 'visit-sec' }, 'Arreglos especiales de predicación'), h('p', { class: 'visit-text' }, v.predicacion)] : null,
    v.territorios ? [h('h3', { class: 'visit-sec' }, 'Territorios para la visita'), h('p', { class: 'visit-text' }, v.territorios)] : null,
    v.notas ? [h('h3', { class: 'visit-sec' }, 'Notas'), h('p', { class: 'visit-text' }, v.notas)] : null);
}

// ---------- preparar la visita (diálogo grande) ----------
function openVisitEditor(v, ev) {
  const nextTue = (() => { let d = addDays(todayISO(), 1); while (toDate(d).getDay() !== 2) d = addDays(d, 1); return d; })();
  const base = v ? JSON.parse(JSON.stringify(v)) : {
    sc: '', esposa: '', desde: ev ? ev.desde : nextTue, hasta: ev ? ev.hasta || ev.desde : addDays(nextTue, 5),
    reuniones: [], comidas: [], salidas: [], predicacion: '', territorios: '', notas: '',
  };
  if (!v) base.reuniones = [
    { dia: base.desde, hora: '', tipo: 'congregacion', lugar: 'Salón del Reino', nota: '' },
    { dia: '', hora: '', tipo: 'precursores', lugar: '', nota: '' },
    { dia: '', hora: '', tipo: 'nombrados', lugar: '', nota: '' },
    { dia: base.hasta, hora: '', tipo: 'fin', lugar: 'Salón del Reino', nota: '' },
  ];
  const names = [...new Set([...state.profiles.map(p => p.name), ...(state.families || []).map(f => f.name)].filter(Boolean))].sort((a, b) => a.localeCompare(b, 'es'));
  const terrs = (nube.territorios || []).map(t => [t.numero, t.nombre].filter(Boolean).join(' · ')).filter(Boolean);
  const lists = h('div', null,
    h('datalist', { id: 'v-names' }, names.map(n => h('option', { value: n }))),
    h('datalist', { id: 'v-terr' }, terrs.map(n => h('option', { value: n }))));
  const inp = (val, ph, extra = {}) => h('input', { type: 'text', value: val || '', placeholder: ph, maxlength: 120, ...extra });
  const sc = inp(base.sc, 'Nombre del superintendente', { maxlength: 80 }), esposa = inp(base.esposa, 'Nombre de su esposa', { maxlength: 80 });
  const desde = h('input', { type: 'date', value: base.desde }), hasta = h('input', { type: 'date', value: base.hasta });
  const days = () => { const v2 = { desde: desde.value, hasta: hasta.value >= desde.value ? hasta.value : desde.value }; return visitDays(v2); };
  const daySelect = val => h('select', { class: 'v-dia' }, h('option', { value: '' }, 'Elegir día'),
    [...new Set([...days(), val].filter(Boolean))].sort().map(d => h('option', { value: d, selected: d === val ? true : null }, capFirst(toDate(d).toLocaleDateString('es', { weekday: 'long', day: 'numeric' })))));
  const time = val => h('input', { type: 'time', value: val || '', class: 'v-hora' });
  const del = row => h('button', { class: 'btn small', title: 'Quitar', onclick: () => row.remove() }, '✕');

  // Reuniones
  const meetBox = h('div', { class: 'v-rows' });
  const meetRow = m => { const row = h('div', { class: 'v-row' },
    daySelect(m.dia), time(m.hora),
    h('select', { class: 'v-tipo' }, VISIT_MEETINGS.map(([k, t]) => h('option', { value: k, selected: k === m.tipo ? true : null }, t))),
    inp(m.lugar, 'Lugar', { class: 'v-lugar' }), inp(m.nota, 'Nota (opcional)', { class: 'v-nota' })); row.append(del(row)); return row; };
  (base.reuniones || []).forEach(m => meetBox.append(meetRow(m)));
  // Salidas al servicio
  const outBox = h('div', { class: 'v-rows' });
  const outRow = s => { const row = h('div', { class: 'v-row' },
    daySelect(s.dia), time(s.hora), inp(s.lugar, 'Lugar de la salida', { class: 'v-lugar' }),
    inp(s.dirige, 'Dirige', { class: 'v-dirige', list: 'v-names' }), inp(s.territorio, 'Territorio', { class: 'v-terr', list: 'v-terr' }),
    inp(s.nota, 'Nota (opcional)', { class: 'v-nota' })); row.append(del(row)); return row; };
  (base.salidas || []).forEach(s => outBox.append(outRow(s)));
  const copyWeekly = () => {
    let n = 0;
    for (const d of days()) {
      const wd = (toDate(d).getDay() + 6) % 7; // 0 lunes … 6 domingo, como en salidas
      for (const s of nube.salidas.filter(x => x.fecha ? x.fecha === d : x.dia === wd))
        { outBox.append(outRow({ dia: d, hora: s.hora, lugar: s.lugar, dirige: s.dirige, territorio: s.territorio, nota: [s.tipo, s.notas].filter(Boolean).join(' · ') })); n++; }
    }
    toast(n ? `Se copiaron ${n} salida${n > 1 ? 's' : ''}. Cámbialas como haga falta.` : 'No hay salidas de cada semana en esos días.');
  };
  // Comidas: por día, desayuno, comida y cena (lo que quede vacío no se guarda)
  const mealVals = new Map((base.comidas || []).map(c => [c.dia + '|' + c.tipo, c]));
  const mealBox = h('div', null);
  const readMeals = () => mealBox.querySelectorAll('[data-k]').forEach(el => {
    const c = mealVals.get(el.dataset.k) || {}; c[el.dataset.f] = el.value; mealVals.set(el.dataset.k, c);
  });
  const paintMeals = () => {
    readMeals();
    mealBox.replaceChildren(...days().map(d => h('div', { class: 'v-meal-day' }, h('strong', null, visitDayLabel(d)),
      VISIT_MEALS.map(([t, label]) => { const k = d + '|' + t, c = mealVals.get(k) || {};
        return h('div', { class: 'v-row' }, h('span', { class: 'v-meal-l' }, label),
          h('input', { type: 'text', 'data-k': k, 'data-f': 'quien', value: c.quien || '', list: 'v-names', maxlength: 120, placeholder: '¿Quién invita?', class: 'v-quien' }),
          h('input', { type: 'time', 'data-k': k, 'data-f': 'hora', value: c.hora || '', class: 'v-hora' }),
          h('input', { type: 'text', 'data-k': k, 'data-f': 'lugar', value: c.lugar || '', maxlength: 120, placeholder: 'Dónde (opcional)', class: 'v-lugar' })); }))));
  };
  paintMeals();
  const redays = () => { paintMeals(); [...meetBox.children, ...outBox.children].forEach(row => { const s = row.querySelector('.v-dia'); s.replaceWith(daySelect(s.value)); }); };
  desde.onchange = () => { if (hasta.value < desde.value) hasta.value = addDays(desde.value, 5); redays(); };
  hasta.onchange = redays;

  const area = (val, ph) => h('textarea', { rows: 3, maxlength: 2000, placeholder: ph }, val || '');
  const predicacion = area(base.predicacion, 'Por ejemplo: salida especial el sábado con todos los grupos, predicación pública en el mercado…');
  const territorios = area(base.territorios, 'Territorios reservados para la visita y a quién se asignan');
  const notas = area(base.notas, 'Hospedaje, transporte, teléfonos, lo que haga falta');
  const err = h('div', { class: 'err' });
  const close = () => { dlg.close(); dlg.remove(); };
  const sec = (t, ...kids) => h('div', { class: 'v-sec' }, h('h4', null, t), ...kids);
  const dlg = h('dialog', { class: 'dlg wide visit-dlg' },
    h('div', { class: 'dlg-body' }, lists,
      h('h3', null, v ? 'Preparar la visita' : 'Nueva visita del superintendente'),
      sec('Quiénes y cuándo',
        h('div', { class: 'row', style: { gap: '12px', flexWrap: 'wrap' } }, h('label', { class: 'field' }, 'Superintendente', sc), h('label', { class: 'field' }, 'Su esposa', esposa)),
        h('div', { class: 'row', style: { gap: '12px', flexWrap: 'wrap' } }, h('label', { class: 'field' }, 'Llega (desde)', desde), h('label', { class: 'field' }, 'Se va (hasta)', hasta))),
      sec('Reuniones', h('p', { class: 'muted small-text' }, 'La de entre semana normalmente es el martes. Agrega la de los precursores y la de los ancianos y siervos ministeriales.'),
        meetBox, h('button', { class: 'btn small', onclick: () => meetBox.append(meetRow({ dia: '', tipo: 'otra' })) }, '+ Agregar reunión')),
      sec('Comidas', h('p', { class: 'muted small-text' }, 'Quién invita a desayunar, comer o cenar cada día. Lo que quede vacío no se muestra.'), mealBox),
      sec('Salidas al servicio', outBox, h('div', { class: 'row', style: { gap: '8px' } },
        h('button', { class: 'btn small', onclick: () => outBox.append(outRow({ dia: '' })) }, '+ Agregar salida'),
        nube.salidas.length ? h('button', { class: 'btn small', onclick: copyWeekly }, 'Copiar las salidas de cada semana') : null)),
      sec('Arreglos especiales de predicación', predicacion),
      sec('Territorios para la visita', territorios),
      sec('Notas', notas), err),
    h('div', { class: 'dlg-foot' },
      v ? h('button', { class: 'btn danger', style: { marginRight: 'auto' }, onclick: async () => {
        if (!confirm(`¿Borrar la visita de ${visitCouple(v).toLowerCase()} (${visitRange(v)})? También se quita del Calendario.`)) return;
        try { await F.deleteDoc(congRef('visitas', v.id)); await F.deleteDoc(congRef('eventos', v.id)).catch(() => {}); logChange(`Borró la visita del superintendente (${visitRange(v)})`); close(); }
        catch (e) { err.textContent = errMsg(e); }
      } }, 'Borrar') : null,
      h('button', { class: 'btn', onclick: close }, 'Cancelar'),
      h('button', { class: 'btn primary', onclick: async e => {
        const name = squash(sc.value);
        if (!name) return err.textContent = 'Escribe el nombre del superintendente.';
        if (!desde.value) return err.textContent = 'Elige cuándo llega.';
        readMeals();
        const val = (row, c) => { const el = row.querySelector(c); return el ? squash(el.value) : ''; };
        const data = {
          sc: name, esposa: squash(esposa.value), desde: desde.value, hasta: hasta.value >= desde.value ? hasta.value : desde.value,
          reuniones: [...meetBox.children].map(r => ({ dia: val(r, '.v-dia'), hora: val(r, '.v-hora'), tipo: val(r, '.v-tipo'), lugar: val(r, '.v-lugar'), nota: val(r, '.v-nota') })).slice(0, 20),
          salidas: [...outBox.children].map(r => ({ dia: val(r, '.v-dia'), hora: val(r, '.v-hora'), lugar: val(r, '.v-lugar'), dirige: val(r, '.v-dirige'), territorio: val(r, '.v-terr'), nota: val(r, '.v-nota') }))
            .filter(s => s.lugar || s.dirige || s.territorio).slice(0, 40),
          comidas: [...mealVals].map(([k, c]) => ({ dia: k.split('|')[0], tipo: k.split('|')[1], quien: squash(c.quien || ''), hora: c.hora || '', lugar: squash(c.lugar || '') }))
            .filter(c => c.quien && c.dia >= desde.value && c.dia <= (hasta.value || desde.value)).slice(0, 60),
          predicacion: predicacion.value.trim(), territorios: territorios.value.trim(), notas: notas.value.trim(),
        };
        e.target.disabled = true;
        try {
          const old = v ? nube.eventos.find(x => x.id === v.id) : ev;
          const evData = { tipo: 'visita', titulo: old ? old.titulo || '' : '', desde: data.desde, hasta: data.hasta, notas: old ? old.notas || '' : '' };
          let id = v ? v.id : ev ? ev.id : null;
          if (id) await F.setDoc(congRef('eventos', id), evData);
          else id = (await F.addDoc(F.collection(F.db, 'congregaciones', nube.cong, 'eventos'), evData)).id;
          await F.setDoc(congRef('visitas', id), data);
          // Si la semana ya está ajustada, el nombre del superintendente pasa a sus discursos
          const wk = can('programa') && state.programs.find(q => q.date <= data.desde && addDays(q.date, 6) >= data.desde);
          if (wk && fillVisitNames(wk, squash(data.sc))) save();
          logChange(`${v ? 'Cambió' : 'Preparó'} la visita del superintendente ${data.sc} (${visitRange(data)})`);
          toast('Visita guardada'); close();
        } catch (ex) { err.textContent = errMsg(ex); e.target.disabled = false; }
      } }, 'Guardar')));
  document.body.append(dlg); dlg.showModal();
}

// ---------- tarjeta de bienvenida (PDF o imagen) ----------
function visitCardPDF(v) {
  const J = window.jspdf && window.jspdf.jsPDF;
  if (!J) return toast('Se necesita internet para crear la tarjeta.');
  const s = state.settings || {}, doc = new J({ unit: 'pt', format: s.paper === 'a4' ? 'a4' : 'letter' });
  const W = doc.internal.pageSize.getWidth(), H = doc.internal.pageSize.getHeight(), M = 44, cong = congName() || s.congregation || '', congLabel = cong ? (/^congregaci/i.test(cong) ? cong : 'Congregación ' + cong) : '';
  const BLUE = [37, 99, 235], INK = [30, 41, 59], MUTED = [100, 116, 139];
  let y = 0;
  const foot = () => { doc.setFont('helvetica', 'italic'); doc.setFontSize(9); doc.setTextColor(...MUTED); doc.text(congLabel ? `Con cariño, ${congLabel}` : 'Con cariño, tus hermanos', W / 2, H - 24, { align: 'center' }); };
  const room = need => { if (y + need > H - 46) { foot(); doc.addPage(); y = 50; } };
  const section = t => { room(40); y += 10; doc.setFont('helvetica', 'bold'); doc.setFontSize(13); doc.setTextColor(...BLUE); doc.text(t.toUpperCase(), M, y);
    doc.setDrawColor(...BLUE); doc.setLineWidth(1.2); doc.line(M, y + 5, W - M, y + 5); y += 22; };
  const para = (t, size = 10.5, color = INK, style = 'normal', x = M, w = W - 2 * M) => {
    doc.setFont('helvetica', style); doc.setFontSize(size); doc.setTextColor(...color);
    for (const line of doc.splitTextToSize(String(t), w)) { room(size + 4); doc.text(line, x, y); y += size + 4; }
  };
  // Encabezado
  doc.setFillColor(...BLUE); doc.rect(0, 0, W, 150, 'F');
  doc.setFillColor(59, 130, 246); doc.circle(W - 40, 20, 90, 'F'); doc.setFillColor(...BLUE); doc.circle(W - 40, 20, 62, 'F');
  doc.setTextColor(255); doc.setFont('helvetica', 'bold'); doc.setFontSize(36); doc.text('¡Bienvenidos!', M, 66);
  doc.setFontSize(18); doc.text(visitCouple(v), M, 98);
  doc.setFont('helvetica', 'normal'); doc.setFontSize(11.5);
  doc.text(`Visita del superintendente de circuito · ${congLabel ? congLabel + ' · ' : ''}${visitRange(v)}`, M, 124);
  y = 182;
  para('Nos alegra mucho tenerlos con nosotros esta semana. Aquí está todo lo que preparamos para la visita. Si necesitan algo, con gusto los ayudamos.', 11, INK, 'italic');
  // Agenda por día
  section('Agenda de la visita');
  for (const d of visitDays(v)) {
    const items = visitAgenda(v, d);
    room(34); doc.setFont('helvetica', 'bold'); doc.setFontSize(11.5); doc.setTextColor(...INK); doc.text(visitDayLabel(d), M, y); y += 16;
    if (!items.length) { para('Día libre.', 10, MUTED, 'italic', M + 12); y += 4; continue; }
    for (const x of items) {
      room(16); doc.setFont('helvetica', 'bold'); doc.setFontSize(10); doc.setTextColor(...BLUE); doc.text(x.hora ? fmtHora(x.hora) : '', M + 12, y);
      para(x.t, 10.5, INK, 'normal', M + 70, W - 2 * M - 70); if (x.s) { y -= 2; para(x.s, 9.5, MUTED, 'normal', M + 70, W - 2 * M - 70); }
      y += 2;
    }
    y += 6;
  }
  // Programa publicado de esa semana: asignaciones de todos
  const w = visitWeek(v);
  if (w) {
    section(`Reunión de entre semana · ${w.meeting || w.title}`);
    for (const r of w.rows) {
      const names = ['a', 'b', 'xa', 'xb'].filter(k => r[k]).map(k => (r.labels && r.labels[k] ? r.labels[k] + ': ' : '') + r[k].n).join(' · ');
      room(16); doc.setFont('helvetica', 'bold'); doc.setFontSize(9.5); doc.setTextColor(...MUTED); doc.text(r.time || '', M, y);
      para(r.t + (r.min ? ` (${r.min} min.)` : ''), 10.5, INK, /superintendente/i.test(r.t) ? 'bold' : 'normal', M + 46, W - 2 * M - 46);
      if (names) { y -= 2; para(names, 9.5, BLUE, 'normal', M + 46, W - 2 * M - 46); }
      y += 2;
    }
    if (w.fin) { section('Reunión del fin de semana');
      para(`Discurso público${w.fin.tema ? ': ' + w.fin.tema : ''}`, 10.5); para(`Orador: ${w.fin.orador || 'el superintendente de circuito'}`, 9.5, BLUE);
      if (w.fin.cong === SC_CONG) { para('Estudio de La Atalaya (30 min.)', 10.5); para('Discurso final del superintendente de circuito (30 min.)', 10.5, INK, 'bold'); } }
    if ((w.mec || []).length) { section('Asignaciones mecánicas');
      for (const m of w.mec) para(`${m.label}: ${m.items.map(it => `${it.l}: ${it.n}`).join(' · ')}`, 9.5); }
  }
  if (v.predicacion) { section('Arreglos especiales de predicación'); para(v.predicacion); }
  if (v.territorios) { section('Territorios para la visita'); para(v.territorios); }
  if (v.notas) { section('Notas'); para(v.notas); }
  foot();
  savePDF(doc, `Bienvenida ${visitCouple(v)}`);
}
