// Programas · Ayuda de cada pantalla (botón “?” arriba). La misma fuente sirve para la app de Android:
// armar.js de la nativa la copia a assets/ayuda.json. Debe quedar como JSON válido dentro de AYUDA.
// t: título · que: para qué sirve · pasos: cómo se usa · rol + extra: pasos que solo ve quien tiene esa función
const AYUDA = {
  "inicio": { "t": "Inicio", "que": "Lo más importante de un vistazo: tu próxima asignación, avisos y lo que falta por hacer.",
    "pasos": ["Toca cualquier tarjeta para ir a esa sección.", "En “Tu próxima asignación” toca “Ya la recibí” para avisar que la viste.", "Si vas a faltar un tiempo, toca “Ausencia” y no te pondrán asignaciones esos días.", "¿Te cuesta leer? En Ajustes activa la vista fácil: letra grande y solo lo importante."],
    "rol": "programa", "extra": ["Las tarjetas en amarillo dicen qué falta: semanas sin completar, mecánicas vacías o hermanos que no han confirmado."] },
  "list": { "t": "Semanas", "que": "El programa de la reunión de entre semana, semana por semana.",
    "pasos": ["Toca una semana para ver quién tiene cada parte.", "Tu nombre sale resaltado cuando tienes asignación.", "Si eres anciano, dentro de cada semana está el “⏱ Cronómetro de la reunión” para medir el tiempo de las partes."],
    "rol": "programa", "extra": ["Las guías de jw.org se bajan solas; si falta una, toca “Buscar semanas nuevas”.", "“Armar el mes” llena lo vacío de forma justa; luego puedes cambiar lo que quieras.", "Toca una semana para asignar a mano: elige de la lista de recomendados."] },
  "edit": { "t": "Editar la semana", "que": "Aquí asignas cada parte de la semana.",
    "pasos": ["Toca un espacio y elige un nombre; arriba salen los más recomendados y cuándo fue “Última vez”.", "“✨ Sugerencias” llena toda la semana de una vez.", "“Avisar por WhatsApp” manda a cada quien su asignación.", "“Programa PDF” saca la hoja para imprimir o compartir.", "“⏱ Cronómetro” mide cada parte durante la reunión: se pone amarillo en el último minuto y rojo si se pasa.", "Si hay sala auxiliar, actívala con el botón de la sala auxiliar."] },
  "mecanicas": { "t": "Mecánicas", "que": "Acomodadores, micrófonos, audio y video de cada reunión.",
    "pasos": ["Toca un espacio y elige quién lo hace.", "“✨ Sugerir” llena lo vacío con los que tienen ese privilegio, sin repetir a nadie seguido.", "Los privilegios de cada hermano se ponen en su ficha (Hermanos)."] },
  "finsemana": { "t": "Fin de semana", "que": "La reunión del fin de semana: discurso público, orador, presidente y lector de La Atalaya.",
    "pasos": ["Escribe el tema y el orador de cada semana.", "Si el orador es de otra congregación, escribe su nombre y congregación.", "La semana de la visita del superintendente se ajusta sola desde Visita del SC."] },
  "people": { "t": "Hermanos", "que": "La lista de hermanos de la congregación y sus cuentas en la app.",
    "pasos": ["Busca un nombre arriba y tócalo para ver su ficha.", "En la ficha ves sus datos, privilegios e historial de asignaciones."],
    "rol": "programa", "extra": ["“+ Nuevo hermano” para uno nuevo, o “Cargar de Excel” para subir una lista.", "“⬆ Actualizar con fichas (ZIP)” pone al día teléfonos, direcciones, contactos de emergencia y fechas con los PDF de NWS Desktop.", "Cuando alguien quiere entrar a la app, sale arriba: tócalo para dejarlo entrar y unirlo con su nombre.", "Comparte el enlace o código de la congregación para invitar."] },
  "families": { "t": "Familias", "que": "Quién vive con quién, para que la app sugiera parejas y ayudantes de la misma familia.",
    "pasos": ["Toca “+ Nueva familia” y elige a sus integrantes.", "Una familia sirve para las sugerencias de ayudantes."] },
  "grupos": { "t": "Grupos", "que": "Los grupos de servicio, con su superintendente, auxiliar y hermanos.",
    "pasos": ["Toca un grupo para cambiar sus integrantes.", "Los grupos se usan en informes, limpieza del Salón y predicación."] },
  "pastoreo": { "t": "Pastoreo", "que": "Las visitas de pastoreo de los ancianos.",
    "pasos": ["Toca “+ Anotar visita”: a quién, cuándo y quién fue.", "Arriba salen los hermanos que llevan más de 6 meses sin visita."] },
  "asistencia": { "t": "Asistencia", "que": "Cuántos asistieron a cada reunión (para el S-88).",
    "pasos": ["Elige el mes y escribe la asistencia de cada reunión.", "El promedio se saca solo."] },
  "estadisticas": { "t": "Estadísticas", "que": "Números de la congregación: asistencia, informes y asignaciones.",
    "pasos": ["Solo se ven; no se cambia nada aquí.", "Sirven para ver cómo va la congregación con el tiempo."] },
  "historial": { "t": "Historial", "que": "Quién cambió qué y cuándo.",
    "pasos": ["Cada cambio queda anotado con el nombre de quien lo hizo.", "Sirve para saber qué pasó si algo cambió sin que lo esperaras."] },
  "pantalla": { "t": "Pantalla del Salón", "que": "Muestra el programa y los anuncios en la pantalla o tele del Salón.",
    "pasos": ["Ábrela en la computadora conectada a la pantalla.", "Cambia sola de página cada 20 segundos; con las flechas cambias a mano.", "Para salir, toca la X o la tecla Esc."] },
  "report": { "t": "Informe", "que": "El informe de predicación de cada mes.",
    "pasos": ["Elige si predicaste ese mes y, si eres precursor, escribe tus horas.", "Toca “Enviar”. Puedes corregirlo después si hace falta."],
    "rol": "secretario", "extra": ["Como secretario ves quién falta, capturas informes de otros y sacas las tarjetas S-21."] },
  "anuncios": { "t": "Anuncios", "que": "Cartas, recordatorios y avisos de la congregación.",
    "pasos": ["Toca un anuncio para leerlo completo.", "Los nuevos salen marcados hasta que los lees."],
    "rol": "programa", "extra": ["“+ Nuevo anuncio” para publicar uno; puedes elegir hasta qué fecha se muestra."] },
  "calendario": { "t": "Calendario", "que": "Visita del superintendente, asambleas, Conmemoración y otros eventos.",
    "pasos": ["Toca un evento para ver sus detalles.", "Los ancianos agregan eventos con “+ Nuevo evento”."] },
  "arreglos": { "t": "Arreglos", "que": "Salidas de predicación, predicación pública y limpieza del Salón.",
    "pasos": ["Mira dónde y cuándo son las salidas de predicación.", "En predicación pública toca un turno con lugar para apuntarte.", "Abajo sale qué grupo limpia el Salón cada semana."] },
  "visita": { "t": "Visita del superintendente", "que": "Todo lo de la visita del superintendente de circuito (SC).",
    "pasos": ["Aquí ves las fechas, el programa de la semana y las salidas de predicación.", "Los ancianos agregan la visita con “+ Preparar una visita”.", "“Ajustar el programa para la visita” pone solo sus discursos, su nombre y la oración final.", "“🗞️ Tríptico para imprimir” hace un folleto con todo el programa y las comidas: imprímelo por las dos caras (volteando por el borde corto) y dóblalo en tres."] },
  "cuentas": { "t": "Cuentas", "que": "Entradas, salidas y saldo de la congregación (efectivo y banco).",
    "pasos": ["“+ Entrada” o “− Salida” para anotar dinero que entra o sale.", "El saldo se calcula solo.", "Los movimientos quedan ordenados por mes."] },
  "privacidad": { "t": "Privacidad", "que": "Datos del responsable de la privacidad y solicitudes de los hermanos.",
    "pasos": ["Llena quién responde por los datos, domicilio y correo.", "Si un hermano pide ver o borrar sus datos, sale aquí; respóndela en máximo 20 días hábiles."] },
  "territorios": { "t": "Territorios", "que": "Las tarjetas de territorio en el mapa y quién trabaja cada una.",
    "pasos": ["En “Mis tarjetas” salen las que te asignaron.", "Al llegar toca “Empezar salida con GPS”: graba lo que recorren.", "Los colores dicen cómo va cada tarjeta: disponible, asignada o terminada."] },
  "settings": { "t": "Ajustes", "que": "Cómo se ve la app y tus preferencias.",
    "pasos": ["“Vista fácil” y “Tamaño de letra” para leer mejor.", "“Diseño de la app” cambia cómo se ve todo: prueba “Panorama”.", "“Novedades” dice qué cambió en cada actualización.", "Deja el dedo presionado sobre un renglón (en la computadora, clic derecho) para ver lo que puedes hacer con él.", "Activa los avisos para recibir recordatorios de tus asignaciones.", "“Ver la guía de la app” repite la guía de bienvenida.", "Elige el idioma: español, inglés o portugués."] }
};
// Pasos que ve esta persona (los de su función, solo si la tiene)
function helpSteps(v) {
  const a = AYUDA[v]; if (!a) return [];
  const extra = a.rol && (!FB_CONFIG || (a.rol === 'secretario' ? can('secretario') : can(a.rol))) ? a.extra || [] : [];
  return [...a.pasos, ...extra];
}
function openHelp(v = view.name) {
  const a = AYUDA[v]; if (!a) return openGuide();
  const dlg = h('dialog', { class: 'dlg ayuda' },
    h('div', { class: 'dlg-body' },
      h('h3', null, '💡 ', a.t),
      h('p', { class: 'ay-que' }, a.que),
      h('ol', { class: 'ay-pasos' }, helpSteps(v).map(s => h('li', null, s)))),
    h('div', { class: 'dlg-foot' },
      h('button', { class: 'btn', onclick: () => { dlg.close(); openGuide(); } }, 'Ver la guía completa'),
      h('button', { class: 'btn primary', onclick: () => dlg.close() }, 'Entendido')));
  dlg.addEventListener('close', () => dlg.remove());
  document.body.append(dlg); dlg.showModal();
}
