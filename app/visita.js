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
const visitDayLabel = d => capFirst(toDate(d).toLocaleDateString(LOC, { weekday: 'long', day: 'numeric', month: 'long' }));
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
      h('button', { class: 'btn', title: 'Hoja horizontal para imprimir por las dos caras y doblar en tres', onclick: () => visitTrifoldPDF(v) }, '🗞️ Tríptico para imprimir'),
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
    [...new Set([...days(), val].filter(Boolean))].sort().map(d => h('option', { value: d, selected: d === val ? true : null }, capFirst(toDate(d).toLocaleDateString(LOC, { weekday: 'long', day: 'numeric' })))));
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

// ---------- tríptico de la visita: hoja horizontal a dos caras, doblada en tres ----------
// Cara de afuera: [solapa: comidas y familias] [atrás: predicación, notas y agradecimiento] [portada]
// Cara de adentro: [la semana día por día] [reunión de entre semana] [reunión del fin de semana y mecánicas]
// Cada panel se acomoda solo: si no cabe, se prueba con letra un poco más chica (primero “en seco”, sin dibujar).
function visitTrifoldPDF(v) {
  const J = window.jspdf && window.jspdf.jsPDF;
  if (!J) return toast('Se necesita internet para crear el tríptico.');
  const s = state.settings || {}, doc = new J({ unit: 'pt', format: s.paper === 'a4' ? 'a4' : 'letter', orientation: 'landscape' });
  const W = doc.internal.pageSize.getWidth(), H = doc.internal.pageSize.getHeight(), P = W / 3, PAD = 24;
  const NAVY = [27, 46, 82], NAVY2 = [44, 82, 150], RING = [64, 92, 140], GOLD = [184, 145, 74], INK = [33, 37, 41], MUTED = [108, 117, 125], GREEN = [46, 125, 50];
  const cong = congName() || s.congregation || '', congLabel = cong ? (/^congregaci/i.test(cong) ? cong : 'Congregación ' + cong) : '';
  const w = visitWeek(v), meetHour = t => { const m = (v.reuniones || []).find(x => x.tipo === t && x.hora); return m ? fmtHora(m.hora) : ''; };

  const pen = (x0, x1, y, k, dry) => {
    const c = { x0, x1, y, k };
    const font = (f, st, z) => { doc.setFont(f, st); doc.setFontSize(z); };
    // Texto que avanza hacia abajo (con renglones partidos al ancho)
    c.para = (t, o = {}) => {
      const z = (o.size || 9.5) * k, x = o.x ?? x0, wd = o.w ?? (x1 - x), lh = z * (o.lh || 1.3);
      font(o.font || 'helvetica', o.style || 'normal', z);
      const lines = doc.splitTextToSize(String(t), wd);
      if (!dry) { doc.setTextColor(...(o.color || INK)); lines.forEach((l, i) => doc.text(l, o.align === 'center' ? x + wd / 2 : x, c.y + z * 0.92 + i * lh, o.align === 'center' ? { align: 'center' } : undefined)); }
      c.y += lines.length * lh;
    };
    // Texto al lado, en el mismo renglón que lo siguiente (la hora a la izquierda)
    c.side = (t, o = {}) => { if (dry || !t) return; const z = (o.size || 8) * k; font('helvetica', o.style || 'bold', z); doc.setTextColor(...(o.color || MUTED)); doc.text(String(t), o.x ?? x0, c.y + z * 0.92 + (o.dy || 0) * k); };
    c.dot = (rgb, dy = 4.2) => { if (!dry) { doc.setFillColor(...rgb); doc.circle(x0 + 2.2 * k, c.y + dy * k, 2.1 * k, 'F'); } };
    c.gap = n => { c.y += n * k; };
    c.head = (t, sub) => {
      c.para(t, { font: 'times', style: 'bold', size: 18, color: NAVY, lh: 1.12 });
      c.gap(4); if (!dry) { doc.setDrawColor(...GOLD); doc.setLineWidth(1.4); doc.line(x0, c.y, x0 + 34, c.y); } c.gap(7);
      if (sub) c.para(sub, { size: 8.5, color: MUTED, style: 'italic' });
      c.gap(7);
    };
    c.bar = (t, rgb) => {
      const hb = 13 * k, z = 7.3 * k;
      if (!dry) { doc.setFillColor(...rgb); doc.rect(x0, c.y, x1 - x0, hb, 'F'); font('helvetica', 'bold', z); doc.setTextColor(255); doc.text(t.toUpperCase(), x0 + 5 * k, c.y + hb / 2 + z * 0.35); }
      c.y += hb + 5 * k;
    };
    c.label = (t, rgb = GOLD) => c.para(t.toUpperCase(), { size: 7.2, style: 'bold', color: rgb, lh: 1.25 });
    c.rule = () => { c.gap(3); if (!dry) { doc.setDrawColor(225, 222, 214); doc.setLineWidth(0.6); doc.line(x0, c.y, x1, c.y); } c.gap(6); };
    return c;
  };
  const panel = (col, draw, top = PAD + 4, bottom = H - PAD) => {
    const x0 = col * P + PAD, x1 = (col + 1) * P - PAD;
    let k = 1;
    while (k > 0.6 && draw(pen(x0, x1, top, k, true)) > bottom) k -= 0.04;
    draw(pen(x0, x1, top, k, false));
  };
  const folds = () => { doc.setDrawColor(200); doc.setLineWidth(0.5); for (const x of [P, 2 * P]) { doc.line(x, 0, x, 9); doc.line(x, H - 9, x, H); } };

  // ===== Cara de afuera =====
  folds();
  // Solapa: comidas y familias
  panel(0, c => {
    c.head('Comidas', 'Gracias a las familias que los reciben con cariño.');
    const days = visitDays(v).filter(d => (v.comidas || []).some(m => m.dia === d));
    if (!days.length) c.para('Todavía no hay comidas anotadas.', { color: MUTED, style: 'italic' });
    const at = m => m.hora || { desayuno: '07:00', comida: '13:00', cena: '19:30' }[m.tipo] || '13:00';
    days.forEach((d, i) => {
      if (i) c.rule();
      c.para(visitDayLabel(d), { size: 10, style: 'bold', color: NAVY });
      c.gap(3);
      for (const m of (v.comidas || []).filter(m => m.dia === d).sort((a, b) => at(a).localeCompare(at(b)))) {
        c.label(visitMealLabel(m.tipo) + (m.hora ? ' · ' + fmtHora(m.hora) : ''));
        c.para(m.quien || 'Por confirmar', { size: 10, style: 'bold', color: m.quien ? INK : MUTED });
        if (m.lugar) c.para(m.lugar, { size: 8.5, color: MUTED });
        c.gap(5);
      }
    });
    return c.y;
  });
  // Atrás: predicación, territorios y notas; abajo, el agradecimiento
  const extras = [['Arreglos de predicación', v.predicacion], ['Territorios', v.territorios], ['Notas', v.notas]].filter(x => x[1]);
  if (extras.length) panel(1, c => {
    c.head('Para la semana');
    extras.forEach(([t, x], i) => { if (i) c.gap(6); c.label(t, NAVY2); c.para(x, { size: 9 }); });
    return c.y;
  }, PAD + 4, H - 200);
  {
    const x0 = P + PAD, x1 = 2 * P - PAD, mid = (x0 + x1) / 2, y = H - 178;
    doc.setDrawColor(...GOLD); doc.setLineWidth(0.8); doc.line(mid - 40, y, mid - 8, y); doc.line(mid + 8, y, mid + 40, y);
    doc.setFillColor(...GOLD); doc.circle(mid, y, 2.4, 'F');
    doc.setFont('times', 'italic'); doc.setFontSize(12.5); doc.setTextColor(...NAVY);
    doc.text(doc.splitTextToSize('Gracias por su amor, su ejemplo y todo su trabajo. Es una alegría tenerlos con nosotros esta semana.', x1 - x0 - 10), mid, y + 26, { align: 'center', lineHeightFactor: 1.35 });
    doc.setFont('helvetica', 'bold'); doc.setFontSize(9.5); doc.setTextColor(...GOLD);
    doc.text(congLabel ? 'Con cariño, ' + congLabel : 'Con cariño, sus hermanos', mid, H - 72, { align: 'center', maxWidth: x1 - x0 });
    doc.setFont('helvetica', 'normal'); doc.setFontSize(7); doc.setTextColor(...MUTED);
    doc.text(`Impreso ${fmtShort(todayISO())}`, mid, H - PAD - 4, { align: 'center' });
  }
  // Portada
  {
    const x = 2 * P + 10, cw = P - 22, mid = x + cw / 2;
    doc.setFillColor(...NAVY); doc.roundedRect(x, 12, cw, H - 24, 10, 10, 'F');
    doc.setDrawColor(...GOLD); doc.setLineWidth(0.8); doc.roundedRect(x + 9, 21, cw - 18, H - 42, 6, 6, 'S');
    doc.setFont('helvetica', 'bold'); doc.setFontSize(7.5); doc.setTextColor(...GOLD);
    doc.text(doc.splitTextToSize('VISITA DEL SUPERINTENDENTE DE CIRCUITO', cw - 70), mid, 66, { align: 'center', lineHeightFactor: 1.5 });
    const cy = 178;
    doc.setDrawColor(...RING); doc.setLineWidth(0.8); doc.circle(mid, cy, 62, 'S');
    doc.setDrawColor(...GOLD); doc.setLineWidth(1.3); doc.circle(mid, cy, 52, 'S');
    const short = d => toDate(d).toLocaleDateString(LOC, { day: 'numeric', month: 'short' }).replace('.', '');
    doc.setFont('times', 'bold'); doc.setTextColor(255);
    if (v.hasta && v.hasta !== v.desde) {
      doc.setFontSize(15); doc.text(short(v.desde), mid, cy - 9, { align: 'center' });
      doc.setFontSize(9); doc.setTextColor(...GOLD); doc.text('al', mid, cy + 4, { align: 'center' });
      doc.setFontSize(15); doc.setTextColor(255); doc.text(short(v.hasta), mid, cy + 20, { align: 'center' });
    } else { doc.setFontSize(17); doc.text(short(v.desde), mid, cy + 6, { align: 'center' }); }
    doc.setFontSize(9); doc.setTextColor(...GOLD); doc.text(String(toDate(v.desde).getFullYear()), mid, cy + 80, { align: 'center' });
    doc.setFont('times', 'bolditalic'); let big = 34; doc.setFontSize(big); while (big > 22 && doc.getTextWidth('¡Bienvenidos!') > cw - 44) doc.setFontSize(big -= 1);
    doc.setTextColor(255); doc.text('¡Bienvenidos!', mid, 318, { align: 'center' });
    doc.setDrawColor(...GOLD); doc.setLineWidth(1.4); doc.line(mid - 22, 334, mid + 22, 334);
    doc.setFont('helvetica', 'normal'); doc.setFontSize(13); doc.setTextColor(255);
    doc.text(doc.splitTextToSize(visitCouple(v), cw - 50), mid, 360, { align: 'center', lineHeightFactor: 1.35 });
    if (congLabel) { doc.setFont('helvetica', 'bold'); doc.setFontSize(9); doc.setTextColor(...GOLD); doc.text(doc.splitTextToSize(congLabel, cw - 50), mid, H - 72, { align: 'center' }); }
    doc.setFont('helvetica', 'normal'); doc.setFontSize(7.5); doc.setTextColor(200, 208, 222); doc.text('Programa de la semana', mid, H - 56, { align: 'center' });
  }

  // ===== Cara de adentro =====
  doc.addPage(); folds();
  // La semana día por día (reuniones especiales y salidas; las comidas van en la solapa)
  panel(0, c => {
    c.head('La semana', visitRange(v));
    let any = false;
    for (const d of visitDays(v)) {
      const items = visitAgenda(v, d).filter(x => x.kind !== 'comida');
      if (!items.length) continue;
      if (any) c.rule(); any = true;
      c.para(visitDayLabel(d), { size: 10, style: 'bold', color: NAVY }); c.gap(3);
      for (const x of items) {
        const tx = x0Of(c) + 56 * c.k;
        c.dot(x.kind === 'salida' ? GREEN : NAVY2);
        c.side(x.hora ? fmtHora(x.hora) : '', { x: x0Of(c) + 8 * c.k, size: 7.8 });
        c.para(x.t, { x: tx, size: 9, style: x.kind === 'reunion' ? 'bold' : 'normal' });
        if (x.s) c.para(x.s, { x: tx, size: 8, color: MUTED });
        c.gap(4);
      }
    }
    if (!any) c.para('Pronto les daremos los detalles de cada día.', { color: MUTED, style: 'italic' });
    if (!any) return c.y;
    c.gap(6);
    c.dot(NAVY2, 3.6); c.para('Reuniones', { x: x0Of(c) + 8 * c.k, size: 7.5, color: MUTED, lh: 1.1 });
    c.dot(GREEN, 3.6); c.para('Salidas al servicio', { x: x0Of(c) + 8 * c.k, size: 7.5, color: MUTED, lh: 1.1 });
    return c.y;
  });
  // Reunión de entre semana, con todas sus asignaciones
  panel(1, c => {
    const hour = meetHour('congregacion');
    c.head('Reunión de entre semana', w ? capFirst(w.meeting || w.title) + (hour ? ' · ' + hour : '') : null);
    if (!w) { c.para('El programa de esa semana todavía no está publicado.', { color: MUTED, style: 'italic' }); return c.y; }
    let sec = null;
    const tx = x0Of(c) + 30 * c.k;
    for (const r of w.rows) {
      if (r.kind === 'role') continue;
      if (r.section && r.section !== sec) { sec = r.section; const S = SECTIONS.find(x => x.name === sec); c.gap(2); c.bar(sec, S ? S.rgb : NAVY); }
      const names = ['a', 'b', 'xa', 'xb'].filter(k => r[k]).map(k => (r.labels && r.labels[k] ? r.labels[k] + ': ' : '') + r[k].n).join(' · ');
      const sc = /superintendente/i.test(r.t);
      c.side(r.time || '', { size: 7.3 });
      c.para(r.t + (r.min ? ` (${r.min} min.)` : ''), { x: tx, size: 8.6, style: sc ? 'bold' : 'normal', color: sc ? NAVY : INK });
      if (names) c.para(names, { x: tx, size: 8.1, color: NAVY2 });
      c.gap(3.5);
    }
    return c.y;
  });
  // Reunión del fin de semana y asignaciones mecánicas
  panel(2, c => {
    const finM = w && (w.mec || []).find(m => m.mtg === 'fin'), who = key => finM && (finM.items.find(i => i.k === key) || {}).n;
    const day = (w && w.fin && w.fin.day) || (finM && finM.day), hour = meetHour('fin');
    c.head('Reunión del fin de semana', day ? visitDayLabel(day) + (hour ? ' · ' + hour : '') : null);
    if (!w) { c.para('El programa de esa semana todavía no está publicado.', { color: MUTED, style: 'italic' }); return c.y; }
    const item = (t, name, bold) => { c.para(t, { size: 9, style: bold ? 'bold' : 'normal', color: bold ? NAVY : INK }); if (name) c.para(name, { size: 8.3, color: NAVY2 }); c.gap(5); };
    if (who('presidente')) item('Presidente', who('presidente'));
    const scWeek = w.fin && w.fin.cong === SC_CONG;
    if (w.fin) item('Discurso público' + (w.fin.tema ? ': ' + w.fin.tema : ''), w.fin.orador || (scWeek ? v.sc : ''), scWeek);
    item('Estudio de La Atalaya' + (scWeek ? ' (30 min.)' : ''), who('lector') ? 'Lector: ' + who('lector') : '');
    if (scWeek) item('Discurso final del superintendente de circuito (30 min.)', v.sc, true);
    const mecs = (w.mec || []).map(m => ({ ...m, items: m.items.filter(i => !(m.mtg === 'fin' && (i.k === 'presidente' || i.k === 'lector'))) })).filter(m => m.items.length);
    if (mecs.length) {
      c.gap(4); c.bar('Asignaciones mecánicas', NAVY);
      for (const m of mecs) {
        c.label(m.label + (m.day ? ' · ' + visitDayLabel(m.day) : ''), GOLD);
        const groups = []; for (const i of m.items) { const g = groups.find(x => x[0] === i.l); g ? g[1].push(i.n) : groups.push([i.l, [i.n]]); }
        for (const [l, ns] of groups) c.para(`${l}: ${ns.join(', ')}`, { size: 8.3 });
        c.gap(6);
      }
    }
    return c.y;
  });
  savePDF(doc, `Tríptico ${visitCouple(v)}`);
  function x0Of(c) { return c.x0; }
}
