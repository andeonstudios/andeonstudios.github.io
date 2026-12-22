// Dibuja la portada: la cordillera y la órbita del logo, con un mundo por juego.
// Lienzo de 2240 × 800 con la cima principal en el centro (x = 1120).

function azar(semilla) {
  return () => {
    semilla = (semilla * 16807) % 2147483647;
    return semilla / 2147483647;
  };
}

const pts = (lista) => lista.map((p) => p.map((n) => Math.round(n)).join(',')).join(' ');
const mezcla = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];

// Línea quebrada entre dos puntos.
function quebrada(a, b, pasos, amplitud, r) {
  const salida = [a];
  for (let i = 1; i < pasos; i++) {
    const p = mezcla(a, b, i / pasos);
    salida.push([p[0] + (r() - 0.5) * amplitud, p[1] + (r() - 0.5) * amplitud * 0.7]);
  }
  salida.push(b);
  return salida;
}

// Una montaña con luz por la izquierda: cara clara, cara en sombra y nieve.
function pico({ x, y, izq, der, base = 820, luz, sombra, nieve, nieveSombra, corte = 0.42 }, r) {
  const cima = [x, y];
  const pieI = [x - izq, base];
  const pieD = [x + der, base];
  const alto = base - y;
  const crestaI = quebrada(cima, pieI, 7, alto * 0.075, r);
  const crestaD = quebrada(cima, pieD, 7, alto * 0.075, r);
  const espina = quebrada(cima, [x + der * 0.12, base], 7, alto * 0.13, r);
  let s = `<polygon points="${pts([...crestaI, ...[...espina].reverse()])}" fill="${luz}"/>`;
  s += `<polygon points="${pts([...crestaD, ...[...espina].reverse()])}" fill="${sombra}"/>`;
  if (nieve) {
    const n = 3;
    const bordeI = crestaI.slice(0, n + 1);
    const bordeE = espina.slice(0, n + 1);
    const a = bordeI[n];
    const b = bordeE[n];
    const dientes = [
      [a[0] + (b[0] - a[0]) * 0.2, a[1] - alto * corte * 0.36],
      [a[0] + (b[0] - a[0]) * 0.42, a[1] + alto * 0.03],
      [a[0] + (b[0] - a[0]) * 0.62, a[1] - alto * corte * 0.3],
      [a[0] + (b[0] - a[0]) * 0.84, a[1] + alto * 0.09],
    ];
    s += `<polygon points="${pts([...bordeI, ...dientes, ...bordeE.reverse()])}" fill="${nieve}"/>`;
    const c = crestaD[2];
    const d = espina[2];
    s += `<polygon points="${pts([cima, crestaD[1], c, [c[0] + (d[0] - c[0]) * 0.35, c[1] - alto * 0.09], [c[0] + (d[0] - c[0]) * 0.6, c[1] + alto * 0.02], d, espina[1]])}" fill="${nieveSombra}"/>`;
  }
  return s;
}

export function cordillera(juegos, escapar) {
  const r = azar(77);
  let estrellas = '';
  for (let i = 0; i < 90; i++) {
    const t = 1 + r() * 2.2;
    estrellas += `<circle cx="${Math.round(r() * 2240)}" cy="${Math.round(100 + r() * 300)}" r="${t.toFixed(1)}" opacity="${(0.35 + r() * 0.6).toFixed(2)}"/>`;
  }
  const destello = (x, y, t) =>
    `<path d="M${x} ${y - t}Q${x} ${y} ${x + t * 0.72} ${y}Q${x} ${y} ${x} ${y + t}Q${x} ${y} ${x - t * 0.72} ${y}Q${x} ${y} ${x} ${y - t}Z"/>`;

  const lejos = { luz: '#5fa9d6', sombra: '#3f86b8', nieve: '#cfe9f8', nieveSombra: '#7fbbe0' };
  const medio = { luz: '#2f77ab', sombra: '#134a78', nieve: '#f4faff', nieveSombra: '#6ba6d0' };
  const cerca = { luz: '#1b5284', sombra: '#0a2c52', nieve: '#e3f1fb', nieveSombra: '#4d86b4' };

  const fondo = [
    [120, 640, 330, 300], [440, 610, 330, 320], [790, 500, 260, 260],
    [1470, 440, 300, 280], [1790, 390, 330, 330], [2110, 460, 300, 300],
  ].map(([x, y, izq, der]) => pico({ x, y, izq, der, ...lejos }, r)).join('');
  const centro = [
    [270, 680, 380, 330], [740, 560, 330, 330], [1520, 500, 330, 380], [1960, 555, 360, 360],
  ].map(([x, y, izq, der]) => pico({ x, y, izq, der, ...medio }, r)).join('');
  const principal = pico({ x: 1120, y: 262, izq: 520, der: 540, ...medio, luz: '#2a70a5', sombra: '#0f3f6b' }, r);
  const frente = [
    [60, 690, 330, 380], [560, 665, 380, 400], [1290, 610, 420, 460], [1800, 680, 380, 420], [2200, 670, 330, 300],
  ].map(([x, y, izq, der]) => pico({ x, y, izq, der, ...cerca }, r)).join('');

  // Un mundo por juego, repartidos por la órbita.
  const angulos = [203, 338, 268, 160, 22, 300, 235, 0];
  const giro = (-15 * Math.PI) / 180;
  const mundos = juegos.slice(0, angulos.length).map((j, i) => {
    const a = (angulos[i] * Math.PI) / 180;
    const px = 292 * Math.cos(a);
    const py = 104 * Math.sin(a);
    const x = Math.round(1120 + px * Math.cos(giro) - py * Math.sin(giro));
    const y = Math.round(300 + px * Math.sin(giro) + py * Math.cos(giro));
    return `<a href="${j.enlace}" class="mundo" aria-label="${escapar(j.nombre)}"><circle cx="${x}" cy="${y}" r="66" fill="#f4faff"/><clipPath id="m${i}"><circle cx="${x}" cy="${y}" r="60"/></clipPath><image href="${j.icono}" x="${x - 62}" y="${y - 62}" width="124" height="124" clip-path="url(#m${i})"/></a>`;
  }).join('');

  return `<svg class="andes" viewBox="0 0 2240 800" preserveAspectRatio="xMidYMax slice" role="group" aria-label="Andeon Studios">
<g fill="#fff">${estrellas}${destello(1120, 146, 52)}${destello(700, 150, 22)}${destello(1545, 130, 22)}${destello(1690, 250, 15)}</g>
<path transform="rotate(-15 1120 300)" d="M828 300a292 104 0 1 1 584 0a292 104 0 1 1 -584 0ZM836 303a284 94 0 1 0 568 0a284 94 0 1 0 -568 0Z" fill="#fff" fill-rule="evenodd"/>
${fondo}<rect y="380" width="2240" height="440" fill="url(#bruma)"/>${principal}${centro}<rect y="480" width="2240" height="340" fill="url(#bruma)" opacity=".55"/>${frente}
<defs><linearGradient id="bruma" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8fd0f2" stop-opacity="0"/><stop offset="1" stop-color="#8fd0f2" stop-opacity=".6"/></linearGradient></defs>
${mundos}</svg>`;
}
