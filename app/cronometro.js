// Programas · Cronómetro de la reunión (para el presidente o el consejero).
// Cada parte cuenta hacia atrás; se pone amarilla en el último minuto y roja si se pasa (cuenta lo que se pasó).
// Las duraciones salen del horario de la semana: lo que hay entre el inicio de una parte y el de la siguiente.
// Si una parte tiene consejo, el minuto de consejo va aparte. Funciona con la semana completa (editor) o la publicada.

// items: [{ t, who, min, start }] con start en minutos desde las 0:00
function timerSegments(items) {
  const out = [];
  items.forEach((it, i) => {
    const next = items[i + 1];
    let dur = next ? next.start - it.start : 5; // la última (canción y oración final) dura 5
    if (dur < 0) dur += 720; // por si el horario se escribe con 12 horas (12:55 → 1:00)
    if (dur <= 0) return;
    // Consejo: la parte lo tiene (o, en la publicada, sobra justo 1 minuto). Si sobra más (antes de la canción final), cuenta solo lo de la parte
    if (it.min && dur > it.min && (it.counsel ?? dur - it.min === 1)) { out.push({ t: it.t, who: it.who, min: it.min }); out.push({ t: 'Consejo', who: '', min: dur - it.min, counsel: true }); }
    else if (it.min && dur > it.min) out.push({ t: it.t, who: it.who, min: it.min });
    else out.push({ t: it.t, who: it.who, min: dur });
  });
  return out;
}
// Desde la semana completa (quien hace los programas)
function timerFromProgram(p) {
  const times = timesFor(p);
  return timerSegments(p.rows.filter(r => times[r.id] != null && r.kind !== 'role').map(r => ({
    t: displayTitle(r), min: r.kind === 'part' || r.kind === 'chair' ? +r.min || 0 : 0, start: times[r.id], counsel: hasCounsel(r),
    who: ['a', 'b', 'xa', 'xb'].map(k => r[k] && profById(r[k])).filter(Boolean).map(progName).join(' y ') })));
}
// Desde la semana publicada (los demás ancianos)
function timerFromPublic(w) {
  const mins = s => { const m = /(\d{1,2}):(\d{2})/.exec(s || ''); return m ? +m[1] * 60 + +m[2] : null; };
  return timerSegments((w.rows || []).filter(r => mins(r.time) != null).map(r => ({
    t: r.t, min: +r.min || +r.cmin || 0, start: mins(r.time), counsel: r.kind ? hasCounsel({ kind: r.kind, section: r.section, title: r.t }) : undefined, who: ['a', 'b'].filter(k => r[k]).map(k => r[k].n).join(' y ') })));
}
const fmtTimer = s => { const a = Math.abs(Math.round(s)); return `${s < 0 ? '+' : ''}${Math.floor(a / 60)}:${String(a % 60).padStart(2, '0')}`; };

function openMeetingTimer(segs, title) {
  if (!segs.length) return toast('Esta semana no tiene horario para medir.');
  let at = 0, used = segs.map(() => 0), running = false, last = 0, tick = null, lock = null;
  const now = () => performance.now() / 1000;
  const elapsed = () => used[at] + (running ? now() - last : 0);
  const partEl = h('div', { class: 'cr-part' }), whoEl = h('div', { class: 'cr-who' }), clock = h('div', { class: 'cr-clock' });
  const bar = h('div', { class: 'cr-bar' }, h('span')), info = h('div', { class: 'cr-info' }), list = h('ol', { class: 'cr-list' });
  const playB = h('button', { class: 'btn primary cr-play' });
  const save = () => { if (running) { used[at] += now() - last; last = now(); } };
  const go = d => { save(); const n = at + d; if (n < 0 || n >= segs.length) return; at = n; paint(); };
  const toggle = async () => {
    if (running) { save(); running = false; }
    else { running = true; last = now(); try { lock = lock || await navigator.wakeLock.request('screen'); } catch (e) {} }
    paint();
  };
  const paint = () => {
    const s = segs[at], left = s.min * 60 - elapsed();
    partEl.textContent = s.t; whoEl.textContent = s.who || '';
    clock.textContent = fmtTimer(left);
    dlg.dataset.estado = left < 0 ? 'pasado' : left <= 60 ? 'ultimo' : 'bien';
    bar.firstChild.style.width = Math.min(100, elapsed() / (s.min * 60) * 100) + '%';
    playB.textContent = running ? '⏸ Pausar' : elapsed() > 0 ? '▶ Seguir' : '▶ Empezar';
    // Cómo va la reunión: lo usado contra lo planeado hasta aquí
    const plan = segs.slice(0, at + 1).reduce((a, x) => a + x.min * 60, 0), real = used.slice(0, at).reduce((a, x) => a + x, 0) + Math.max(elapsed(), segs[at].min * 60);
    const diff = Math.round((real - plan) / 60);
    info.textContent = `Parte ${at + 1} de ${segs.length} · ${s.min} min · ` + (diff > 0 ? `la reunión va ${diff} min atrasada` : diff < 0 ? `la reunión va ${-diff} min adelantada` : 'la reunión va a tiempo');
    list.replaceChildren(...segs.map((x, i) => h('li', { class: (i === at ? 'on' : '') + (used[i] > x.min * 60 + 1 ? ' over' : used[i] ? ' done' : ''), onclick: () => { save(); at = i; paint(); } },
      h('span', { translate: 'no' }, x.t), h('small', null, used[i] ? `${fmtTimer(used[i])} de ${x.min} min` : `${x.min} min`))));
    list.querySelector('.on')?.scrollIntoView({ block: 'nearest' });
  };
  const close = () => { clearInterval(tick); try { lock && lock.release(); } catch (e) {} removeEventListener('keydown', keys); dlg.close(); dlg.remove(); };
  const keys = e => { if (e.key === ' ') { e.preventDefault(); toggle(); } else if (e.key === 'ArrowRight') go(1); else if (e.key === 'ArrowLeft') go(-1); };
  playB.onclick = toggle;
  const dlg = h('dialog', { class: 'dlg cron' },
    h('div', { class: 'cr-top' }, h('strong', null, '⏱ ', title), h('button', { class: 'btn', onclick: close }, 'Cerrar')),
    h('div', { class: 'cr-main' }, partEl, whoEl, clock, bar, info,
      h('div', { class: 'cr-btns' }, h('button', { class: 'btn', onclick: () => go(-1) }, '⏮ Anterior'), playB,
        h('button', { class: 'btn', onclick: () => { go(1); if (!running) toggle(); } }, 'Siguiente ⏭'))),
    list);
  dlg.addEventListener('cancel', e => { e.preventDefault(); close(); });
  addEventListener('keydown', keys);
  document.body.append(dlg); dlg.showModal();
  tick = setInterval(() => { if (running) paint(); }, 250);
  paint();
}
