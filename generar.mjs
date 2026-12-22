// Genera el sitio en docs/ a partir de contenido/ y tema/.  Uso: node generar.mjs  (--ver abre un servidor local)
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import { cordillera } from './tema/cordillera.mjs';

const RAIZ = import.meta.dirname;
const SALIDA = path.join(RAIZ, 'docs');
const JUEGOS = path.join(RAIZ, 'contenido', 'juegos');
const leer = (f) => fs.readFileSync(f, 'utf8').replace(/^\uFEFF/, '');
const e = (t) => String(t ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const fallo = (m) => { throw new Error(m); };

const sitio = JSON.parse(leer(path.join(RAIZ, 'contenido', 'sitio.json')));
const URL_BASE = sitio.url.replace(/\/+$/, '');
const IDIOMAS = ['es', 'en'];

const TEXTOS = {
  es: {
    raiz: '', juegos: 'juegos', privacidad: 'privacidad', soporte: 'soporte', otro: 'English',
    saltar: 'Saltar al contenido', navJuegos: 'Juegos', navSoporte: 'Soporte', navPrivacidad: 'Privacidad',
    titulo: 'Raíces latinas. Mundos infinitos.',
    intro: 'Andeon Studios es un estudio independiente que crea juegos para Android. Cada juego es un mundo distinto.',
    descripcion: 'Andeon Studios es un estudio independiente que crea juegos para Android. Conoce nuestros juegos.',
    verJuegos: 'Ver los juegos', conocer: 'Conocer', pronto: 'Próximamente en Google Play', descargar: 'Descargar en Google Play', perfil: 'Ver en Google Play',
    comoTitulo: 'Juegos que respetan a quien juega',
    comoTexto: 'Queremos que pruebes un juego de verdad antes de decidir si te gusta. Por eso nuestros juegos comparten las mismas reglas.',
    principios: [
      ['Pruébalos gratis', 'La primera parte de cada juego se juega completa, sin límite de tiempo.'],
      ['Una sola compra', 'El juego completo se paga una vez. No hay suscripciones.'],
      ['Sin anuncios', 'Nada interrumpe la partida.'],
      ['Tu partida es tuya', 'Se guarda en tu dispositivo y puedes jugar sin conexión.'],
    ],
    contactoTitulo: '¿Algo que contarnos?', contactoTexto: 'Un fallo, una idea o una duda sobre una compra: escríbenos.',
    capturas: 'Capturas', ficha: 'Ficha del juego', politica: 'Política de privacidad', politicaDe: 'Política de privacidad de',
    soporteTitulo: 'Soporte', soporteTexto: 'Escríbenos y dinos qué juego es, qué móvil tienes y qué ha pasado.',
    soporteCuerpo: (c) => `## Contacto

Escribe a [${c}](mailto:${c}). Si es un fallo, una captura de pantalla ayuda mucho.

## No aparece algo que compré

Comprueba que en Google Play usas la misma cuenta con la que compraste y que tienes conexión. Después abre la tienda del juego y restaura las compras. Si sigue sin aparecer, escríbenos con el número de pedido, que empieza por GPA y está en el recibo de Google Play.

## Quiero un reembolso

Puedes pedirlo a Google Play desde [su página de reembolsos](https://support.google.com/googleplay/answer/2479637?hl=es). Si no puedes hacerlo allí, escríbenos.

## Quiero borrar mis datos

Nuestros juegos no crean cuentas ni nos envían tu partida: todo está en tu dispositivo. Para borrarlo, desinstala el juego o borra sus datos en Ajustes → Aplicaciones. Si nos has escrito y quieres que borremos tus mensajes, pídelo en el mismo correo.`,
    privTitulo: 'Privacidad', privTexto: 'Cada juego tiene su propia política. Esta página incluye también la de este sitio web.',
    privCuerpo: (c) => `## Este sitio web

**Última actualización:** {{fecha}}
**Responsable:** {{responsable}}

Este sitio no usa cookies, analítica ni publicidad, y no tiene formularios. La empresa que lo aloja puede registrar datos técnicos de cada visita, como la dirección IP, para servir las páginas y protegerlas.

Si nos escribes a [${c}](mailto:${c}), usamos tu correo y lo que nos cuentes solo para responderte. Puedes pedirnos en cualquier momento que lo borremos.`,
    noExiste: 'Esta página no existe', noExisteTexto: 'Puede que el enlace esté mal escrito o que la página haya cambiado de sitio.', volver: 'Ir al inicio',
  },
  en: {
    raiz: 'en/', juegos: 'games', privacidad: 'privacy', soporte: 'support', otro: 'Español',
    saltar: 'Skip to content', navJuegos: 'Games', navSoporte: 'Support', navPrivacidad: 'Privacy',
    titulo: 'Latin roots. Infinite worlds.',
    intro: 'Andeon Studios is an independent studio making games for Android. Every game is a different world.',
    descripcion: 'Andeon Studios is an independent studio making games for Android. Discover our games.',
    verJuegos: 'See the games', conocer: 'Discover', pronto: 'Coming soon to Google Play', descargar: 'Get it on Google Play', perfil: 'See us on Google Play',
    comoTitulo: 'Games that respect the player',
    comoTexto: 'We want you to try a real game before deciding whether you like it. That is why our games share the same rules.',
    principios: [
      ['Try them for free', 'The first part of each game is complete, with no time limit.'],
      ['One purchase', 'You pay for the full game once. There are no subscriptions.'],
      ['No ads', 'Nothing interrupts your game.'],
      ['Your progress is yours', 'It is saved on your device and you can play offline.'],
    ],
    contactoTitulo: 'Something to tell us?', contactoTexto: 'A bug, an idea or a question about a purchase: write to us.',
    capturas: 'Screenshots', ficha: 'Game details', politica: 'Privacy policy', politicaDe: 'Privacy policy for',
    soporteTitulo: 'Support', soporteTexto: 'Write to us and say which game it is, which phone you have and what happened.',
    soporteCuerpo: (c) => `## Contact

Write to [${c}](mailto:${c}). If it is a bug, a screenshot helps a lot.

## Something I bought is missing

Check that Google Play is using the same account you bought it with and that you are online. Then open the game's shop and restore your purchases. If it is still missing, write to us with the order number, which starts with GPA and is on your Google Play receipt.

## I want a refund

You can request it from Google Play on [its refunds page](https://support.google.com/googleplay/answer/2479637?hl=en). If you cannot do it there, write to us.

## I want to delete my data

Our games create no accounts and do not send us your progress: everything is on your device. To delete it, uninstall the game or clear its data in Settings → Apps. If you have written to us and want your messages deleted, ask in the same email.`,
    privTitulo: 'Privacy', privTexto: 'Each game has its own policy. This page also covers this website.',
    privCuerpo: (c) => `## This website

**Last updated:** {{fecha}}
**Responsible party:** {{responsable}}

This site uses no cookies, analytics or advertising, and has no forms. The company that hosts it may log technical data about each visit, such as the IP address, to serve and protect the pages.

If you write to us at [${c}](mailto:${c}), we use your address and what you tell us only to reply. You can ask us to delete it at any time.`,
  },
};

// --- Juegos -----------------------------------------------------------------
const juegos = fs.readdirSync(JUEGOS, { withFileTypes: true }).filter((d) => d.isDirectory()).map(({ name: id }) => {
  const dir = path.join(JUEGOS, id);
  let j;
  try { j = JSON.parse(leer(path.join(dir, 'juego.json'))); } catch (x) { fallo(`contenido/juegos/${id}/juego.json: ${x.message}`); }
  if (!j.publicado) return null;
  if (!/^[a-z0-9-]+$/.test(id)) fallo(`La carpeta «${id}» solo puede llevar minúsculas, números y guiones.`);
  for (const f of ['portada.webp', 'icono.webp', 'privacidad.es.md', 'privacidad.en.md']) {
    if (!fs.existsSync(path.join(dir, f))) fallo(`Falta contenido/juegos/${id}/${f}`);
  }
  for (const l of IDIOMAS) if (!j[l]) fallo(`${id}: falta el bloque "${l}" en juego.json`);
  const fotos = (l) => {
    const d = path.join(dir, 'capturas', l);
    return fs.existsSync(d) ? fs.readdirSync(d).filter((f) => /\.(webp|jpe?g|png)$/i.test(f)).sort().map((f) => `${l}/${f}`) : [];
  };
  const capturas = { es: fotos('es') };
  capturas.en = fotos('en').length ? fotos('en') : capturas.es;
  for (const l of IDIOMAS) if (capturas[l].length !== j[l].capturas.length) fallo(`${id}: hay ${capturas[l].length} capturas y ${j[l].capturas.length} textos en "${l}.capturas"`);
  return { ...j, id, dir, fotos: capturas };
}).filter(Boolean).sort((a, b) => a.orden - b.orden);

// --- Utilidades de página ----------------------------------------------------
const fecha = (iso, l) => new Intl.DateTimeFormat(l, { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(`${iso}T00:00:00Z`));

function markdown(texto, iso, l) {
  const datos = { fecha: fecha(iso, l), responsable: sitio.responsable, correo: sitio.correo };
  const linea = (t) => e(t)
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\[([^\]]+)\]\(((?:https:|mailto:)[^)\s]+)\)/g, '<a href="$2">$1</a>');
  return texto.replace(/\r/g, '').replace(/\{\{(\w+)\}\}/g, (_, k) => datos[k] ?? fallo(`Dato desconocido: {{${k}}}`))
    .split(/\n{2,}/).map((b) => b.trim()).filter(Boolean).map((b) => {
      if (b.startsWith('## ')) return `<h2>${linea(b.slice(3))}</h2>`;
      if (b.startsWith('- ')) return `<ul>${b.split(/\n(?=- )/).map((i) => `<li>${linea(i.slice(2))}</li>`).join('')}</ul>`;
      return `<p>${b.split('\n').map(linea).join('<br>')}</p>`;
    }).join('\n');
}

const ruta = {
  inicio: (l) => TEXTOS[l].raiz,
  soporte: (l) => `${TEXTOS[l].raiz}${TEXTOS[l].soporte}/`,
  privacidad: (l) => `${TEXTOS[l].raiz}${TEXTOS[l].privacidad}/`,
  juego: (l, j) => `${TEXTOS[l].raiz}${TEXTOS[l].juegos}/${j.id}/`,
  privJuego: (l, j) => `${TEXTOS[l].raiz}${TEXTOS[l].juegos}/${j.id}/${TEXTOS[l].privacidad}/`,
};
const mapa = [];

// Escribe una página en los dos idiomas. `cuerpo` recibe (idioma, textos, a) y a() da enlaces relativos.
function pagina(rutaDe, cuerpo, { portada = false } = {}) {
  for (const l of IDIOMAS) {
    const t = TEXTOS[l];
    const aqui = rutaDe(l);
    const arriba = '../'.repeat(aqui.split('/').length - 1) || './';
    const a = (r) => (arriba + r).replace(/^\.\/(?=.)/, '');
    const { titulo, descripcion, html } = cuerpo(l, t, a);
    const otro = l === 'es' ? 'en' : 'es';
    const actual = (r) => (r === aqui ? ' aria-current="page"' : '');
    const cabecera = `<header class="cabecera"><a class="marca" href="${a(ruta.inicio(l))}"><img src="${a('tema/img/emblema.webp')}" alt="" width="222" height="194">Andeon Studios</a><nav>
<a href="${a(ruta.inicio(l))}#${t.juegos}">${t.navJuegos}</a><a href="${a(ruta.soporte(l))}"${actual(ruta.soporte(l))}>${t.navSoporte}</a><a href="${a(ruta.privacidad(l))}"${actual(ruta.privacidad(l))}>${t.navPrivacidad}</a><a href="${a(rutaDe(otro))}" lang="${otro}" hreflang="${otro}">${t.otro}</a></nav></header>`;
    const seo = URL_BASE ? `<link rel="canonical" href="${e(`${URL_BASE}/${aqui}`)}">
${IDIOMAS.map((x) => `<link rel="alternate" hreflang="${x}" href="${e(`${URL_BASE}/${rutaDe(x)}`)}">`).join('\n')}
<meta property="og:url" content="${e(`${URL_BASE}/${aqui}`)}">
<meta property="og:image" content="${e(`${URL_BASE}/tema/img/compartir.jpg`)}">` : '';
    escribir(`${aqui}index.html`, `<!DOCTYPE html>
<html lang="${l}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${e(titulo)}</title>
<meta name="description" content="${e(descripcion)}">
<meta name="theme-color" content="#061a33">
<meta property="og:type" content="website"><meta property="og:site_name" content="Andeon Studios">
<meta property="og:title" content="${e(titulo)}"><meta property="og:description" content="${e(descripcion)}">
${seo}
${sitio.verificacionGoogle ? `<meta name="google-site-verification" content="${e(sitio.verificacionGoogle)}">` : ''}
<link rel="icon" type="image/png" href="${a('tema/img/icono.png')}">
<link rel="preload" href="${a('tema/fuentes/montserrat.woff2')}" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${a('tema/estilos.css')}">
</head>
<body>
<a class="saltar" href="#contenido">${t.saltar}</a>
${portada ? '' : cabecera}
${html.replace('<!--cabecera-->', cabecera)}
<footer class="pie"><div class="caja"><div><a class="marca" href="${a(ruta.inicio(l))}"><img src="${a('tema/img/emblema.webp')}" alt="" width="222" height="194">Andeon Studios</a>
<p><a href="mailto:${e(sitio.correo)}">${e(sitio.correo)}</a></p><p>© ${new Date().getFullYear()} Andeon Studios</p></div>
<div class="listas"><ul>${juegos.map((j) => `<li><a href="${a(ruta.juego(l, j))}">${e(j.nombre)}</a></li>`).join('')}</ul>
<ul><li><a href="${a(ruta.soporte(l))}">${t.navSoporte}</a></li><li><a href="${a(ruta.privacidad(l))}">${t.navPrivacidad}</a></li>${sitio.perfilGooglePlay ? `<li><a href="${e(sitio.perfilGooglePlay)}">Google Play</a></li>` : ''}</ul></div></div></footer>
</body>
</html>
`);
    mapa.push(aqui);
  }
}

function escribir(r, contenido) {
  const f = path.join(SALIDA, r);
  fs.mkdirSync(path.dirname(f), { recursive: true });
  fs.writeFileSync(f, contenido);
}

// Franja de un juego: la usan el inicio (h2) y la página del juego (h1).
function franja(j, l, t, a, enInicio) {
  const c = j.colores;
  const h = enInicio ? 'h2' : 'h1';
  const cartel = j.composicion === 'cartel';
  const tienda = j.googlePlay ? `<a class="boton" href="${e(j.googlePlay)}">${t.descargar}</a>` : '';
  const acciones = enInicio
    ? `<a class="boton" href="${a(ruta.juego(l, j))}">${t.conocer} ${e(j.nombre)}</a>${j.googlePlay ? `<a href="${e(j.googlePlay)}">${t.descargar}</a>` : `<span class="estado">${t.pronto}</span>`}`
    : tienda || `<span class="estado">${t.pronto}</span>`;
  return `<section class="juego ${cartel ? 'cartel' : 'fondo'}" style="--f:${e(c.fondo)};--t:${e(c.texto)};--b:${e(c.boton)};--bt:${e(c.textoBoton)}">
<img${j.pixelArt ? ' class="pixel"' : ''} src="${a(`juegos/${j.id}/portada.webp`)}" alt=""${enInicio ? ' loading="lazy"' : ''}>
<div class="texto"><div><${h}>${e(j.nombre)}</${h}><p>${e(j[l].lema)}</p></div><div class="acciones">${acciones}</div></div></section>`;
}

// --- Generación --------------------------------------------------------------
// docs/ se rehace entero: solo se borra si es una carpeta creada por este programa.
if (fs.existsSync(SALIDA)) {
  if (!fs.existsSync(path.join(SALIDA, '.nojekyll'))) fallo('docs/ existe y no la creó este programa. Muévela antes de generar.');
  fs.rmSync(SALIDA, { recursive: true });
}
escribir('.nojekyll', '');
fs.cpSync(path.join(RAIZ, 'tema'), path.join(SALIDA, 'tema'), { recursive: true, filter: (f) => !f.endsWith('.mjs') });
for (const j of juegos) {
  const destino = path.join(SALIDA, 'juegos', j.id);
  for (const f of ['portada.webp', 'icono.webp', 'capturas']) {
    const origen = path.join(j.dir, f);
    if (fs.existsSync(origen)) fs.cpSync(origen, path.join(destino, f), { recursive: true });
  }
}

pagina(ruta.inicio, (l, t, a) => ({
  titulo: `Andeon Studios | ${t.titulo}`,
  descripcion: t.descripcion,
  html: `<div class="portada"><!--cabecera--><div class="lema"><h1>${t.titulo}</h1><p>${t.intro}</p><div class="acciones"><a class="boton" href="#${t.juegos}">${t.verJuegos}</a>${sitio.perfilGooglePlay ? `<a href="${e(sitio.perfilGooglePlay)}">${t.perfil}</a>` : ''}</div></div>
${cordillera(juegos.map((j) => ({ nombre: j.nombre, enlace: a(ruta.juego(l, j)), icono: a(`juegos/${j.id}/icono.webp`) })), e)}</div>
<main id="contenido"><div id="${t.juegos}">${juegos.map((j) => franja(j, l, t, a, true)).join('\n')}</div>
<section class="franja"><div class="caja principios"><div class="intro"><h2>${t.comoTitulo}</h2><p>${t.comoTexto}</p></div><dl>${t.principios.map(([x, y]) => `<div><dt>${x}</dt><dd>${y}</dd></div>`).join('')}</dl></div></section>
<section class="franja contacto"><div class="caja"><div><h2>${t.contactoTitulo}</h2><p>${t.contactoTexto}</p></div><a class="boton" href="mailto:${e(sitio.correo)}">${e(sitio.correo)}</a></div></section></main>`,
}), { portada: true });

for (const j of juegos) {
  pagina((l) => ruta.juego(l, j), (l, t, a) => {
    const d = j[l];
    return {
      titulo: `${j.nombre} | Andeon Studios`,
      descripcion: d.lema,
      html: `<main id="contenido">${franja(j, l, t, a, false)}
<section class="franja"><div class="caja"><p class="descripcion">${e(d.descripcion)}</p><div class="rasgos">${d.secciones.map((s) => `<div><h3>${e(s.titulo)}</h3><ul>${s.puntos.map((p) => `<li>${e(p)}</li>`).join('')}</ul></div>`).join('')}</div></div></section>
${j.fotos[l].length ? `<section class="franja galeria"><h2>${t.capturas}</h2><div class="tira" tabindex="0" role="region" aria-label="${t.capturas}">${j.fotos[l].map((f, i) => {
        const src = a(`juegos/${j.id}/capturas/${f}`);
        return `<figure><a href="${src}"><img src="${src}" alt="${e(d.capturas[i])}" loading="lazy" width="1600" height="900"></a><figcaption>${e(d.capturas[i])}</figcaption></figure>`;
      }).join('')}</div></section>` : ''}
<section class="franja"><div class="caja"><h2>${t.ficha}</h2><dl class="ficha">${Object.entries(d.ficha).map(([k, v]) => `<div><dt>${e(k)}</dt><dd>${e(v)}</dd></div>`).join('')}<div><dt>${t.navPrivacidad}</dt><dd><a href="${a(ruta.privJuego(l, j))}">${t.politica}</a></dd></div><div><dt>${t.navSoporte}</dt><dd><a href="mailto:${e(sitio.correo)}">${e(sitio.correo)}</a></dd></div></dl></div></section></main>`,
    };
  });
  pagina((l) => ruta.privJuego(l, j), (l, t, a) => ({
    titulo: `${t.politicaDe} ${j.nombre} | Andeon Studios`,
    descripcion: `${t.politicaDe} ${j.nombre}.`,
    html: `<main id="contenido"><div class="titular"><div class="franja"><div class="caja"><h1>${t.politicaDe} ${e(j.nombre)}</h1><p><a href="${a(ruta.juego(l, j))}">${e(j.nombre)}</a></p></div></div></div>
<div class="franja"><div class="caja"><div class="legal">${markdown(leer(path.join(j.dir, `privacidad.${l}.md`)), j.privacidadActualizada, l)}</div></div></div></main>`,
  }));
}

pagina(ruta.soporte, (l, t) => ({
  titulo: `${t.soporteTitulo} | Andeon Studios`,
  descripcion: t.soporteTexto,
  html: `<main id="contenido"><div class="titular"><div class="franja"><div class="caja"><h1>${t.soporteTitulo}</h1><p>${t.soporteTexto}</p></div></div></div>
<div class="franja"><div class="caja"><div class="legal">${markdown(t.soporteCuerpo(sitio.correo), sitio.privacidadActualizada, l)}</div></div></div></main>`,
}));

pagina(ruta.privacidad, (l, t, a) => ({
  titulo: `${t.privTitulo} | Andeon Studios`,
  descripcion: t.privTexto,
  html: `<main id="contenido"><div class="titular"><div class="franja"><div class="caja"><h1>${t.privTitulo}</h1><p>${t.privTexto}</p></div></div></div>
<div class="franja"><div class="caja"><div class="legal"><h2>${t.navJuegos}</h2><ul>${juegos.map((j) => `<li><a href="${a(ruta.privJuego(l, j))}">${t.politicaDe} ${e(j.nombre)}</a></li>`).join('')}</ul>${markdown(t.privCuerpo(sitio.correo), sitio.privacidadActualizada, l)}</div></div></div></main>`,
}));

// La 404 se sirve desde cualquier dirección: lleva sus estilos dentro.
const inicio = e(URL_BASE ? `${URL_BASE}/` : '/');
escribir('404.html', `<!DOCTYPE html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${TEXTOS.es.noExiste} | Andeon Studios</title>
<style>body{margin:0;min-height:100vh;display:grid;place-content:center;gap:16px;padding:24px;background:#061a33;color:#fff;font:17px/1.6 "Segoe UI",system-ui,sans-serif}h1,p{margin:0}a{color:#8fd0f2}</style></head>
<body><h1>${TEXTOS.es.noExiste}</h1><p>${TEXTOS.es.noExisteTexto}</p><p><a href="${inicio}">${TEXTOS.es.volver}</a></p></body></html>\n`);

if (URL_BASE) {
  escribir('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${mapa.map((r) => `<url><loc>${e(`${URL_BASE}/${r}`)}</loc></url>`).join('\n')}\n</urlset>\n`);
  const dominio = new URL(URL_BASE).hostname;
  if (!/\.(github\.io|pages\.dev|netlify\.app)$/.test(dominio)) escribir('CNAME', `${dominio}\n`);
}
escribir('robots.txt', `User-agent: *\nAllow: /\n${URL_BASE ? `Sitemap: ${URL_BASE}/sitemap.xml\n` : ''}`);

console.log(`Listo: ${mapa.length} páginas y ${juegos.length} juegos en docs/`);
if (!URL_BASE) console.log('Aviso: falta "url" en contenido/sitio.json (hace falta para el mapa del sitio y las vistas previas al compartir).');

// --- Vista local ---------------------------------------------------------------
if (process.argv.includes('--ver')) {
  const tipos = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.woff2': 'font/woff2', '.txt': 'text/plain', '.xml': 'text/xml' };
  http.createServer((req, res) => {
    let f = path.join(SALIDA, decodeURIComponent(new URL(req.url, 'http://x').pathname));
    if (f !== SALIDA && !f.startsWith(SALIDA + path.sep)) { res.writeHead(403).end(); return; }
    if (fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, 'index.html');
    const existe = fs.existsSync(f);
    if (!existe) f = path.join(SALIDA, '404.html');
    res.writeHead(existe ? 200 : 404, { 'Content-Type': tipos[path.extname(f)] ?? 'application/octet-stream' });
    fs.createReadStream(f).pipe(res);
  }).listen(4173, '127.0.0.1', () => console.log('Ábrelo en http://localhost:4173'));
}
