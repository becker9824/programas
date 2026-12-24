// Programas · Novedades: qué trae cada actualización. Al abrir por primera vez una versión nueva sale un aviso chico (una sola vez),
// y en Ajustes → “Novedades” queda la lista. La app de Android usa la misma lista (armar.js la copia a assets/novedades.json).
// CADA VERSIÓN QUE SE PUBLIQUE LLEVA SU RENGLÓN AQUÍ (publicar.ps1 no deja publicar sin él): lo más nuevo primero.
//   v = versión de la web y la PC · a = versión de Android que salió con ella (sin "a" si Android no cambió)
//   es/en/pt = frases cortas para los hermanos (sin tecnicismos) · aEs/aEn/aPt = lo de Android, si es distinto
const NOVEDADES = [
  { v: '1.63.0', fecha: '2026-12-23',
    es: ['En iPhone y iPad, una guía con dibujos te enseña a instalar la app en tu pantalla de inicio.'],
    en: ['On iPhone and iPad, a picture guide shows you how to install the app on your Home Screen.'],
    pt: ['No iPhone e no iPad, um guia com desenhos ensina a instalar o app na tela de início.'] },
  { v: '1.62.0', a: '2.16.0', fecha: '2026-12-22',
    es: ['En el celular, deja el dedo presionado sobre un hermano, una semana o un evento para ver qué puedes hacer.', 'El gesto y el botón de regresar vuelven a la sección anterior.', 'En la web también está el menú a la izquierda, sin barra de desplazamiento.'],
    en: ['On your phone, press and hold a person, a week or an event to see what you can do.', 'The back gesture and button return to the previous section.', 'The web version also has the menu on the left, with no scroll bar.'],
    pt: ['No celular, segure o dedo sobre um irmão, uma semana ou um evento para ver o que dá para fazer.', 'O gesto e o botão de voltar levam à seção anterior.', 'Na web também há o menu à esquerda, sem barra de rolagem.'],
    aEs: ['Deja el dedo presionado sobre un hermano, una semana, un anuncio o un evento para ver qué puedes hacer.', 'En tabletas, el menú queda fijo a la izquierda con todas las secciones.'],
    aEn: ['Press and hold a person, a week, an announcement or an event to see what you can do.', 'On tablets, the menu stays on the left with every section.'],
    aPt: ['Segure o dedo sobre um irmão, uma semana, um anúncio ou um evento para ver o que dá para fazer.', 'Em tablets, o menu fica fixo à esquerda com todas as seções.'] },
  { v: '1.61.0', fecha: '2026-12-22',
    es: ['El programa de PC tiene el menú fijo a la izquierda, con todas las secciones a la vista.', 'Se quitó la barra de desplazamiento: usa la rueda del ratón o las flechas.', 'Se ve menos como página web: botones más sencillos y preguntas en ventanas de Windows.'],
    en: ['The PC program has a fixed menu on the left, with every section in view.', 'The scroll bar is gone: use the mouse wheel or the arrow keys.', 'It looks less like a web page: simpler buttons, and questions in Windows dialogs.'],
    pt: ['O programa de PC tem o menu fixo à esquerda, com todas as seções à vista.', 'A barra de rolagem foi retirada: use a roda do mouse ou as setas.', 'Parece menos uma página da web: botões mais simples e perguntas em janelas do Windows.'] },
  { v: '1.60.0', a: '2.15.0', fecha: '2026-12-21',
    es: ['En la computadora ya funciona el clic derecho: abre, copia o elimina desde ahí.', 'El programa de PC tiene menú arriba (Archivo, Edición, Ver, Ir a) y atajos de teclado.', 'Cada actualización te dirá aquí lo que cambió.'],
    en: ['Right-click now works on the computer: open, copy or delete from there.', 'The PC program has a menu bar (File, Edit, View, Go to) and keyboard shortcuts.', 'Every update will tell you here what changed.'],
    pt: ['No computador, o clique direito já funciona: abra, copie ou exclua por ali.', 'O programa de PC tem menu em cima (Arquivo, Editar, Exibir, Ir para) e atalhos de teclado.', 'Cada atualização vai dizer aqui o que mudou.'],
    aEs: ['Nuevo diseño Panorama: el Salón, el paisaje y la congregación dibujados. Actívalo en Ajustes.', 'Cada actualización te dirá aquí lo que cambió.'],
    aEn: ['New Panorama design: the hall, the landscape and the congregation, illustrated. Turn it on in Settings.', 'Every update will tell you here what changed.'],
    aPt: ['Novo visual Panorama: o Salão, a paisagem e a congregação ilustrados. Ative em Configurações.', 'Cada atualização vai dizer aqui o que mudou.'] },
  { v: '1.59.0', fecha: '2026-12-21',
    es: ['Nuevo diseño Panorama, con el Salón y la congregación dibujados. Se elige en Ajustes.'],
    en: ['New Panorama design, with the hall and the congregation illustrated. Choose it in Settings.'],
    pt: ['Novo visual Panorama, com o Salão e a congregação ilustrados. Escolha em Configurações.'] },
  { v: '1.58.0', fecha: '2026-12-20',
    es: ['Al actualizar con fichas (ZIP), si dos nombres se parecen te pregunta si es el mismo hermano.'],
    en: ['When updating from records (ZIP), it asks whether two similar names are the same person.'],
    pt: ['Ao atualizar com fichas (ZIP), pergunta se dois nomes parecidos são o mesmo irmão.'] },
  { v: '1.57.0', fecha: '2026-12-20',
    es: ['En Hermanos puedes actualizar teléfonos, direcciones y contactos de emergencia con un ZIP de fichas en PDF.'],
    en: ['In the people list you can update phones, addresses and emergency contacts from a ZIP of PDF records.'],
    pt: ['Em Irmãos dá para atualizar telefones, endereços e contatos de emergência com um ZIP de fichas em PDF.'] },
  { v: '1.56.1', fecha: '2026-12-19',
    es: ['Corregido: la app vuelve a abrir en iPhone con iOS 15.'], en: ['Fixed: the app opens again on iPhones with iOS 15.'], pt: ['Corrigido: o app volta a abrir em iPhones com iOS 15.'] },
];
const novTexto = n => n[IDIOMA] || n.es;
const novVista = v => { try { v ? localStorage.setItem('novedades', v) : 0; return localStorage.getItem('novedades'); } catch (e) { return APP_VERSION; } };
function avisoNovedades() {
  if (document.querySelector('.nov-aviso')) return;
  const antes = novVista();
  if (antes === APP_VERSION) return;
  let usada = false; try { usada = Object.keys(localStorage).some(k => k === 'facil' || k.startsWith('guia-')); } catch (e) {}
  const nuevas = NOVEDADES.filter(n => !newerVersion(n.v, APP_VERSION) && (antes ? newerVersion(n.v, antes) : n.v === APP_VERSION));
  if (!nuevas.length || (!antes && !usada)) return novVista(APP_VERSION); // quien apenas empieza no tiene "novedades"
  const lineas = nuevas.flatMap(novTexto), close = () => { novVista(APP_VERSION); box.remove(); };
  const box = h('aside', { class: 'nov-aviso', role: 'status' },
    h('div', { class: 'nov-t' }, h('strong', null, `Se actualizó a la versión ${APP_VERSION}`), h('button', { class: 'nov-x', title: 'Cerrar', 'aria-label': 'Cerrar', onclick: close }, '×')),
    h('ul', { translate: 'no' }, lineas.slice(0, 3).map(x => h('li', null, x))),
    h('button', { class: 'linkbtn', onclick: () => { close(); abrirNovedades(); } }, 'Ver todas las novedades'));
  document.body.append(box);
}
function abrirNovedades() {
  if (document.querySelector('dialog.nov-lista[open]')) return;
  const dlg = h('dialog', { class: 'dlg nov-lista' },
    h('div', { class: 'dlg-body' }, h('h3', null, 'Novedades'), NOVEDADES.filter(n => !newerVersion(n.v, APP_VERSION)).map(n => h('section', null,
      h('div', { class: 'nov-v', translate: 'no' }, h('strong', null, n.v), ' ', h('small', { class: 'muted' }, fmtShort(n.fecha))), h('ul', { translate: 'no' }, novTexto(n).map(x => h('li', null, x)))))),
    h('div', { class: 'dlg-foot' }, h('button', { class: 'btn primary', onclick: () => dlg.close() }, 'Cerrar')));
  dlg.addEventListener('close', () => dlg.remove());
  document.body.append(dlg); dlg.showModal(); dlg.querySelector('.dlg-foot .btn').focus({ focusVisible: false });
}
const novedadesRow = () => h('p', { class: 'muted small-text nov-row' }, `Versión ${APP_VERSION}`, ' · ', h('button', { class: 'linkbtn', onclick: abrirNovedades }, 'Novedades'));
