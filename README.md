# Sitio web de Andeon Studios

Páginas estáticas en español e inglés, sin cookies ni analítica. No hay que instalar nada aparte de Node.

- `contenido/`: lo que se edita (datos del estudio, juegos y políticas de privacidad).
- `tema/`: diseño, logo y fuentes.
- `docs/`: el sitio ya generado, lo que se publica. **No lo edites a mano:** se rehace entero.

## Ver el sitio y generarlo

```powershell
node generar.mjs --ver
```

Se abre en http://localhost:4173. Sin `--ver` solo genera `docs/`.

## Añadir un juego

1. Copia la carpeta `contenido/juegos/nucleoris` con otro nombre: minúsculas, números y guiones. Ese nombre será su dirección.
2. Cambia las imágenes:
   - `portada.webp`, apaisada, de unos 1600 px de ancho.
   - `icono.webp`, cuadrado, 256 × 256.
   - `capturas/es/` y `capturas/en/`, en 16:9. Salen por orden de nombre. Sin carpeta `en`, el inglés usa las de `es`.
3. Edita `juego.json`: nombre, orden, colores y textos. Hace falta un texto en `capturas` por cada imagen.
   - `composicion`: `fondo` pone el texto sobre la portada; `cartel` lo pone debajo, para portadas que ya llevan el título.
   - `pixelArt: true` mantiene los píxeles nítidos.
   - `publicado: false` lo oculta mientras lo preparas.
4. Escribe `privacidad.es.md` y `privacidad.en.md` con lo que hace **ese** juego y cambia `privacidadActualizada`.
5. Genera el sitio y publica `docs/`.

Cuando el juego salga en la tienda, pon su enlace en `googlePlay`: «Próximamente» pasa a ser un botón de descarga.

## Datos del estudio (`contenido/sitio.json`)

| Campo | Para qué sirve |
|---|---|
| `url` | Dirección final, por ejemplo `https://andeonstudios.github.io`. Activa el mapa del sitio y las vistas previas al compartir |
| `responsable` | Quién figura en las políticas de privacidad |
| `perfilGooglePlay` | Enlace a tu página de desarrollador, cuando exista |
| `verificacionGoogle` | Código de la etiqueta HTML de Google Search Console, si Google te pide demostrar que el sitio es tuyo |

## Qué poner en Play Console

| Dónde | Dirección |
|---|---|
| Sitio web del desarrollador y de cada ficha | `https://andeonstudios.github.io/` |
| Política de Nucleoris | `https://andeonstudios.github.io/juegos/nucleoris/privacidad/` |
| Política de Colosseum Origins | `https://andeonstudios.github.io/juegos/colosseum-origins/privacidad/` |

En inglés: `https://andeonstudios.github.io/en/games/<juego>/privacy/`.

Si un juego empieza a usar anuncios, analítica o cuentas, cambia antes su política. Con anuncios hará falta además un archivo `app-ads.txt` en la raíz del sitio, con los datos de tu cuenta de anuncios.
