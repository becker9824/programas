// Saca de app/novedades.js las notas de una versión (lo usa publicar.ps1). Falla si esa versión no tiene novedades.
// node notas.js 1.60.0 2.15.0          → dist/notas.md (notas de GitHub; las muestra el aviso de actualización de la PC)
// node notas.js 1.60.0 2.15.0 nativa   → dist/nativa.json (versión y novedades que revisa la app de Android)
const fs = require('fs'), path = require('path');
const [, , version, nativa, modo] = process.argv;
const lista = new Function(fs.readFileSync(path.join(__dirname, 'app/novedades.js'), 'utf8') + '\nreturn NOVEDADES;')();
const n = lista[0], a = lista.find(x => x.a === nativa);
const mal = m => { console.error(m); process.exit(1); };
if (!n || n.v !== version) mal('El primer renglón de app/novedades.js debe ser ' + version);
if (!a) mal('Ningún renglón de app/novedades.js tiene a: ' + nativa);
for (const x of lista) for (const k of ['es', 'en', 'pt']) if (!Array.isArray(x[k]) || !x[k].length) mal(x.v + ': falta ' + k);
fs.mkdirSync(path.join(__dirname, 'dist'), { recursive: true });
if (modo === 'nativa') fs.writeFileSync(path.join(__dirname, 'dist/nativa.json'), JSON.stringify({ version: nativa, es: a.aEs || a.es, en: a.aEn || a.en, pt: a.aPt || a.pt }));
else fs.writeFileSync(path.join(__dirname, 'dist/notas.md'), n.es.map(t => '- ' + t).join('\n') + '\n');
