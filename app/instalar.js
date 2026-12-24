// Programas · Instalar en iPhone y iPad: Safari no ofrece un botón para instalar, así que aquí se explica con dibujos.
// Sale en la primera pantalla, en Inicio y en Ajustes, solo si no está instalada. Android tiene su propia app y la PC su programa.
const IOS_UA = navigator.userAgent, ES_IPAD = /iPad/.test(IOS_UA) || (/Macintosh/.test(IOS_UA) && navigator.maxTouchPoints > 1);
const ES_IOS = ES_IPAD || /iPhone|iPod/.test(IOS_UA);
const iosInstalada = () => navigator.standalone === true || matchMedia('(display-mode: standalone)').matches;
const faltaInstalar = () => ES_IOS && !NATIVE && !PC && !iosInstalada();
// La versión de iOS: Safari nuevo la dice en “Version/26.0” (en “OS 18_6” se quedó fija); los demás, solo en “OS 17_2”
function iosVersion() {
  const a = /Version\/(\d+)(?:\.(\d+))?/.exec(IOS_UA), b = / OS (\d+)_(\d+)/.exec(IOS_UA);
  const n = m => m ? +m[1] + (+m[2] || 0) / 100 : 0;
  return Math.max(n(a), n(b));
}
// Chrome, Firefox y Edge en el iPhone: el botón Compartir está arriba, y solo pueden instalar desde iOS 16.4
const OTRO_NAV = /CriOS|FxiOS|EdgiOS/.test(IOS_UA);
// Dentro de Facebook, Instagram, Google y otras no existe “Agregar a inicio”: primero hay que pasar a Safari
const dentroDeOtraApp = () => /FBAN|FBAV|Instagram|Line\/|GSA\/|MicroMessenger|Snapchat|TikTok|musical_ly/.test(IOS_UA) || !/Safari\//.test(IOS_UA) || (OTRO_NAV && iosVersion() < 16.04);

const INST_SVG = (d, n = 22) => `<svg viewBox="0 0 24 24" width="${n}" height="${n}" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const INST_COMPARTIR = '<path d="M12 3v12M8.5 6.5 12 3l3.5 3.5M8 10H6.5A1.5 1.5 0 0 0 5 11.5v8A1.5 1.5 0 0 0 6.5 21h11a1.5 1.5 0 0 0 1.5-1.5v-8a1.5 1.5 0 0 0-1.5-1.5H16"/>';
const INST_MAS = '<rect x="4" y="4" width="16" height="16" rx="4"/><path d="M12 8.5v7M8.5 12h7"/>';
const INST_PUNTOS = '<g fill="currentColor" stroke="none"><circle cx="6" cy="12" r="1.7"/><circle cx="12" cy="12" r="1.7"/><circle cx="18" cy="12" r="1.7"/></g>';

function openInstalar() {
  const cerrar = () => { dlg.close(); dlg.remove(); };
  const dib = (cls, ...k) => h('div', { class: 'ins-dib ' + cls, 'aria-hidden': 'true' }, ...k), ic = (d, c = '') => htmlEl('ins-ic ' + c, INST_SVG(d));
  const paso = (n, titulo, sub, dibujo) => h('li', { class: 'ins-paso' }, h('span', { class: 'ins-n', translate: 'no' }, String(n)),
    h('div', { class: 'ins-txt' }, h('strong', null, titulo), sub ? h('span', { class: 'muted small-text' }, sub) : null, dibujo));
  const enlace = location.origin + '/';
  const pasos = dentroDeOtraApp()
    ? [paso(1, 'Copia el enlace de la app', 'Aquí dentro no se puede instalar; se hace desde Safari.',
        h('button', { class: 'btn primary', onclick: () => copiarTexto(enlace, 'Enlace copiado. Ahora abre Safari.') }, 'Copiar enlace')),
      paso(2, 'Abre Safari y pega el enlace arriba', 'Safari es la app con el dibujo de una brújula.', dib('ins-barra', h('span', { class: 'ins-url', translate: 'no' }, location.host))),
      paso(3, 'Ahí vuelve a salir esta guía', 'Toca “Cómo instalarla” y sigue los pasos.')]
    : [paso(1, 'Toca el botón Compartir', ES_IPAD || OTRO_NAV ? 'Está arriba, a la derecha. Si no lo ves, toca primero los tres puntitos.' : 'Está abajo, en la barra de Safari. Si no lo ves, toca primero los tres puntitos.',
        dib('ins-barra', ES_IPAD || OTRO_NAV ? h('span', { class: 'ins-url', translate: 'no' }, location.host) : null, ic(INST_COMPARTIR, 'on'), h('span', { class: 'muted small-text' }, 'o'), ic(INST_PUNTOS))),
      paso(2, 'Baja y toca “Agregar a inicio”', 'Si no aparece, toca “Ver más” o sigue bajando.',
        dib('ins-lista', h('div', null, h('i'), h('b')), h('div', { class: 'on' }, h('span', null, 'Agregar a inicio'), ic(INST_MAS)), h('div', null, h('i'), h('b')))),
      paso(3, 'Toca “Agregar”', 'Está arriba, a la derecha. Si sale “Abrir como app web”, déjalo encendido.',
        dib('ins-final', h('img', { src: 'icon.png', alt: '', width: 38, height: 38 }), h('span', { translate: 'no' }, 'Programas'), h('span', { class: 'ins-ok' }, 'Agregar'))),
      paso(4, 'Ábrela desde su dibujo en tu pantalla', 'La primera vez es normal que te pida entrar con tu correo otra vez.')];
  const dlg = h('dialog', { class: 'dlg ins-dlg' },
    h('div', { class: 'dlg-body' }, h('h3', null, ES_IPAD ? 'Instala la app en tu iPad' : 'Instala la app en tu iPhone'),
      h('p', { class: 'muted', style: { margin: 0 } }, 'No se busca en la App Store: se instala desde aquí, gratis.'), h('ol', { class: 'ins-pasos' }, pasos)),
    h('div', { class: 'dlg-foot' }, h('button', { class: 'btn primary', onclick: cerrar }, 'Entendido')));
  dlg.addEventListener('cancel', e => { e.preventDefault(); cerrar(); });
  document.body.append(dlg); dlg.showModal(); document.activeElement && document.activeElement.blur();
  dlg.querySelector('.dlg-body').scrollTop = 0;
}
// Tarjeta en Inicio (se puede quitar con “Ahora no”) y en Ajustes (siempre, mientras no esté instalada)
function tarjetaInstalar(compact) {
  if (!faltaInstalar()) return null;
  try { if (compact && localStorage.getItem('instalar-no')) return null; } catch (e) {}
  const box = h('div', { class: compact ? 'card push-card' : 'push-card-flat' }, h('div', { class: 'push-ic' }, '📲'),
    h('div', { class: 'push-txt' }, h('strong', null, ES_IPAD ? 'Instala la app en tu iPad' : 'Instala la app en tu iPhone'),
      h('span', { class: 'muted small-text' }, iosVersion() >= 16.04 ? 'Se abre como las demás apps y así puedes recibir avisos de tus asignaciones.' : 'Se abre como las demás apps, a pantalla completa.')),
    h('div', { class: 'row' }, h('button', { class: 'btn small primary', onclick: openInstalar }, 'Cómo instalarla'),
      compact ? h('button', { class: 'btn small', onclick: () => { try { localStorage.setItem('instalar-no', '1'); } catch (e) {} box.remove(); } }, 'Ahora no') : null));
  return box;
}
