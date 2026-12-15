# CasaYourte

Sitio, catálogo en cuatro idiomas (español, francés, inglés y portugués) y panel de administración. Estático: sin build, sin servidor,
sin dependencias que instalar.

| | |
|---|---|
| **Sitio** | https://casayourte.com/ |
| **Álbumes de obra** | https://casayourte.com/album.html |
| **Panel** | https://casayourte.com/admin.html |
| **Editar viendo el sitio** | https://casayourte.com/editar.html |

El panel se instala como app: abrilo, recargá una vez con señal, y en Chrome
menú ⋮ → *Agregar a la pantalla principal*.

---

## Los archivos

**Páginas públicas**

| Archivo | Qué es |
|---|---|
| `index.html` | el catálogo. Lee sus textos de `contenido.json` |
| `album.html` | los álbumes de obra que estén marcados como públicos |
| `yurta-habitable.html`, `planos-yurta-autoconstruccion.html`, `lonas-para-yurtas.html`, `montaje-y-formacion-yurtas.html` | una página por oferta, para el buscador y para que cada anuncio apunte a la suya (`ofertas-1`, 3-dic-2026): texto fijo y genérico, **sin precios**, sin JavaScript, sólo en español; estilo `ofertas.css`; las enlaza el `<nav class="mapa">` de `index.html`, y están en `sitemap.xml` y `robots.txt`. Su banco es `pruebas-ofertas.mjs`. Las versiones en francés, inglés y portugués, pendientes |

**Páginas de administración** — todas piden cuenta

| Archivo | Qué es |
|---|---|
| `admin.html` | los álbumes de obra |
| `editar.html` | el editor: la página real, tocás un texto o una foto y la cambiás |
| `calculo.html` | los cálculos de taller, uno por cliente, con el corte del borde a escala. Dos yurtas (doble techo o **simple**: una percha por cruce del trei, tomada por una escuadra metálica como la del piso —por fuera del trei, del bulón del último agujero, doblada al ángulo del techo, con un tornillo 6×40—, y el borde con un cable de acero o, a elección, el anillo periférico), el piso de doble capa con aislación (del alto del tirante) o simple, sólo la capa de arriba y sin aislación, ventanas además de las aberturas de piso (que se compran hechas: cada una recibe un **chasis recto** de eucalipto, `chasis()` de `calculo-geo.js`: el suelo recto adentro y en arco afuera, con el tope de atrás y los laterales tallados, las cajas de los montantes, la caída y el goterón; dos montantes paralelos —el vano es un rectángulo— con los cantos de adentro y de afuera al ángulo de la curva, atan((vano/2 + montante/2)/radio del trei); en la simple sin anillo, el cabezal cepillado a 30° donde apoyan las perchas, con la arista en curva; la tapa interior en el canto de adentro, al ras del vano, y la exterior de 6 × 2 con la ranura que abraza la nariz y tensa la lona; geo-14 / 3d-17, 18-nov-2026), y dos remates del toono (cuarto de domo o **sobrealto con ventanas**). La pestaña «Para el cliente» arma el link de la propuesta; «Capas», las capas del muro y del techo con sus criterios (`capas.js`); la tapa aislante del toono sólo va con el domo (con el sobrealto se apaga), y «Lona del techo» elige entre la pieza en cono acordonada en zigzag o los paños sin costura (calculo-40, 3d-20); el 3D arranca con todas las capas prendidas (calculo-41); y la lista muestra, con el permiso `presupuestos`, los **presupuestos de obra** con su costo de materiales |
| `propuesta.html` | **pública, por link** (`?p=<token>`): la propuesta para un cliente: el 3D de su yurta con cada componente para prender y apagar, un resumen de lo que lleva (madera en m³, placas, lona y tela, de `resumen()`), la descripción, el precio si se puso y, debajo, la lista de materiales del modelo sin precios (`materiales()`, también en la pestaña «Piezas»); vence. Sin SDK ni sesión (REST), `noindex`, fuera del SHELL. El token es la llave (`entregas/` en `REGLAS.txt`) |
| `usuarios.html` | quién entra y qué puede hacer |
| `diagnostico.html` | las pruebas de conexión |

**Código común**

| Archivo | Qué es |
|---|---|
| `calculo-geo.js` | la geometría de Cálculos, sin navegador; su banco es `pruebas-calculo.mjs` |
| `capas.js` | las capas del muro y del techo, de adentro hacia afuera, y los criterios que las deciden, con su fecha: la pestaña «Capas» de Cálculos los pinta tal cual. Sin precios ni proveedores |
| `presupuestos.html` | presupuestos y proveedores: los materiales de una obra con su **costo de materiales** por sección (lo cotizado o, si no hay, su precio de referencia; lo que no tiene ninguno, resaltado; los opcionales aparte, con el total de cada opción y sin sumar), un pedido de precio por proveedor con su hilo y sus precios, y la comparación por moneda (UYU, USD, BRL, nunca sumadas). Privado (permiso `presupuestos`) |
| `proyecto-export.js` | el **respaldo de un proyecto** (.zip con guía) y la lectura de la **intervención** que devuelve otro chat, sin Firebase ni DOM; lo usa Cálculos; su banco es `pruebas-exportar.mjs` |
| `carpeta.js` | la **carpeta del cliente** de un proyecto, sin Firebase ni DOM: acuerdos, documentos compartidos y pagos (formas que validan lo escrito a mano, totales por moneda sin sumar monedas) y **el documento del acuerdo**, que se arma solo con eso; lo usan la pestaña «Carpeta» de Cálculos y `cliente.html`; su banco es `pruebas-carpeta.mjs` |
| `cliente.html` | **privada, con clave** (`?c=<id del cálculo>`): la carpeta del cliente. Entra con SU mail y una clave que crea él (Firebase Authentication) y confirma el mail; la regla de `carpetas/` le deja leer ESA carpeta y nada más. Sólo lee. `noindex`, fuera del SHELL |
| `octogono.html` · `octogono-cliente.html` · `octogono.js` | la **yurta octogonal** (8 lados, 24 perchas, toono Ø 2, cuarto de domo, piso de doble capa): la hoja técnica (3D, perchas, módulos, cerramiento, tornillería, domo, piso, madera) y lo que ve el cliente (3D, qué incluye, planos). Las medidas llegan por el hash (`#d={…}`); Cálculos y `propuesta.html` las muestran en un iframe. **Sin precios, proveedores ni nombres** (este repo es público: eso vive en Presupuestos). Fuera del SHELL |
| `presupuestos.js` | la lógica de presupuestos, sin Firebase ni DOM: leer un precio, comparar, totales por moneda, el costo de materiales por sección (`costoDeMateriales`), el mail del pedido; su banco es `pruebas-presupuestos.mjs` |
| `consultas-ia.js` | leer con IA (Gemini, por `claude-proxy`) la captura de una conversación y sumarla a la consulta sin repetir; su banco es `pruebas-consultas.mjs` |
| `calculo-3d.js` | el modelo 3D de Cálculos, arriba de la pestaña «Medidas», con cada parte por separado y la que se mide resaltada: las piezas salen sin navegador (`piezas3d`) y three.js baja del CDN recién al abrir la pestaña |
| `firebase-init.js` | único archivo que toca el SDK de Firebase. La versión vive acá, y **desde el sello `init-2` el SDK se baja diferido**: ver «El SDK no viene puesto» |
| `estilos.css` | una sola hoja para todas las pantallas del panel |
| `nucleo.js` | navegación, permisos, Atrás de Android, avisos, imágenes, Cloudinary |
| `sw.js` | service worker: el panel abre sin señal |
| `manifest.json` | hace la app instalable |

**Contenido y datos**

| Archivo | Qué es |
|---|---|
| `contenido.json` | el respaldo del sitio publicado: 180 textos por idioma en los cuatro idiomas, el orden, las secciones y los reemplazos de imagen (regenerado del taller el 19-oct-2026) |
| `assets/` | las imágenes, el video y las dos láminas del cálculo |
| `icono-192.png` · `icono-512.png` · `apple-touch-icon.png` | iconos de la app |
| `CNAME` | declara el dominio propio. Una línea |
| `REGLAS.txt` | las reglas de seguridad de Firestore, para copiar y pegar |

**Documentación**

| Archivo | Qué es |
|---|---|
| `README.md` | este archivo |
| `GUIA-ANDROID.md` | configuración paso a paso desde el celular |
| `CONTEXTO.md` | **para una sesión nueva sin conocimiento del ecosistema**: qué es, cómo funciona, mapa de archivos, flujos, datos, reglas con su porqué, cómo se verifica y despliega, estado y glosario |
| `CAMBIOS.md` | qué se cambió en la última entrega y qué había que subir |

---

## Nada que instalar

Todo se hace desde el navegador del celular: subir archivos por GitHub, cargar fotos por
el panel, configurar en las consolas de Firebase y Cloudinary. **No hay herramientas de
escritorio en este proyecto**, ni terminal, ni npm.

Una sola carpeta a propósito: subir carpetas anidadas desde el celular es
innecesariamente molesto.

---

## Cómo se cambia el contenido

**El sitio lee Firestore.** Se edita en `editar.html` —la página real— y se toca
**Publicar**. Eso es todo: el sitio cambia en el acto.

```
sitio/publicado   en Firestore   ← LA AUTORIDAD, lo que ve el público
contenido.json    en el repo     ← respaldo, si Firestore no responde
los textos del index.html        ← último respaldo
```

Hasta agosto de 2026 era al revés: la autoridad era `contenido.json`, Firestore guardaba un
borrador, y había que exportar el JSON y subirlo a mano. Esa costura entre los dos estados
produjo más errores que ninguna otra parte del sistema. **Con un solo estado, esa clase de
errores deja de existir.**

**No hay paso de revisión.** Quien tenga el permiso de contenido publica directo. Es a
propósito: dos estados fue lo que se acaba de retirar.

### El taller · el sitio piloto

Desde el 2026-09-14 hay un segundo documento, `sitio/taller`, y un modo en el editor para
escribirlo. **No es la vuelta del borrador.** La diferencia es concreta y es la que importa:

|  | El borrador de agosto | El taller |
|---|---|---|
| Quién manda | ambiguo: dos estados del mismo sitio | `sitio/publicado`, siempre |
| Cómo se pasa uno al otro | exportar un JSON, subirlo a mano, **mezclar** | copia entera de un documento, un botón |
| Cuándo se usa | todo el tiempo | mientras dure un rediseño, y después se apaga |
| Qué pasa si nadie lo mira | el sitio publicado se queda viejo | nada: el sitio no depende de él |

Lo que hacía fallar al borrador era la **mezcla** — exportaciones que perdían reemplazos de
imagen, un borrador viejo que borraba claves nuevas. Llevar el taller al sitio no mezcla
nada: copia el documento completo, campo por campo. Es la única operación entre los dos.

```
casayourte.com/?taller=1        el sitio piloto, para mirarlo · sin cuenta
casayourte.com/editar.html      el editor · chip «Taller» arriba
```

**Y el taller deja mover y apagar secciones enteras**, cosa que en vivo no se puede: mover
una sección de la página publicada sin poder mirarla antes es exactamente el accidente que
el taller viene a evitar. Cada hijo de `<body>` que forma parte del relato lleva
`data-seccion`; el orden y las apagadas viajan en dos campos del documento, `secciones` y
`ocultas`. **Apagar no es borrar:** la sección sigue en el HTML con sus textos y se enciende
con el mismo botón.

**El permiso `taller`** existe para dar acceso a alguien de afuera —un diseñador— que pueda
tocar el piloto y **no** lo publicado. Quien tiene `contenido` ya puede entrar al taller;
`taller` es para quien sólo puede entrar ahí. La garantía está en `REGLAS.txt`, no en la
pantalla: `sitio/taller` tiene su propio `match` que acepta los dos permisos, y
`sitio/publicado` sólo matchea el bloque general, que pide `contenido`.

### Cambiar una imagen · dos caminos distintos

- **Desde el editor:** elegís una foto de un álbum. Queda como *reemplazo* en
  `contenido.json`, y si Cloudinary falla el sitio vuelve sola a la de `assets/`.
- **Desde GitHub:** subís un archivo con el mismo nombre sobre `assets/`. Cambia el
  respaldo para todos.

### Los nombres de `assets/`

| Archivo | Dónde aparece |
|---|---|
| `hero.jpg` | foto grande de apertura |
| `traj1.jpg` … `traj5.jpg` | las cinco generaciones de yurta |
| `dif1.jpg` … `dif8.jpg` | los ocho diferenciales técnicos |
| `int1.jpg` `int2.jpg` `int3.jpg` | sección del interior |
| `co.jpg` | co-construcción |
| `ws.jpg` | taller y showroom |
| `p01.jpg` … `p12.jpg` | los doce fotogramas del proceso |
| `banner.mp4` `banner.jpg` | video de portada y su imagen de respaldo |
| `logo.png` | el logo |

Son 32 lugares editables: esos, menos el video y el logo.

---

---

## Pendientes

### El sitio en inglés, además de español y francés

Hoy el sitio es bilingüe español/francés. Falta el **inglés**.

**Decisión cerrada con Mauro el 2026-09-08: se generaliza a N idiomas, no se copia
`fr` para hacer `en`.** Lo que sigue es el plan.

**Por qué la decisión, en una línea:** hoy `fr` no es un valor, es **un nombre de campo
escrito a mano** —`p.fr`, `SITIO.fr`, `BASE.textos.fr`, `x.fr`— repartido en
`index.html`, `album.html`, `traducir.html` y `editar.html`, más los `hreflang`, el
`knowsLanguage` del JSON-LD, el conmutador y la detección por zona horaria. Copiar cada
uno de esos pares para `en` duplica el trabajo y deja al cuarto idioma costando el doble
otra vez.

### Lo que hace que esto sea más barato de lo que parece

1. **Los datos ya están listos.** La forma es `textos: { es: {clave: texto}, fr: {clave:
   texto} }`, tanto en `contenido.json` como en `sitio/publicado` de Firestore. **Sumar
   un idioma es sumar una clave: no hay ninguna migración de datos que hacer.**
2. **El catálogo ya existe y nadie lo lee.** `contenido.json` declara
   `"idiomas": ["es", "fr"]` desde siempre, y ningún archivo lo consulta: el código tiene
   `fr` escrito al lado. **Hacer que ese campo sea la fuente única es, básicamente, todo
   el trabajo.**

O sea: no es un rediseño, es **sacar un dato que ya está declarado y hacer que mande**.

### Las cuatro tandas

| | Qué | Cómo se verifica |
|---|---|---|
| ~~**1**~~ | ~~El catálogo manda~~ **· HECHO el 2026-09-08.** Nace `idiomas.js`, script clásico sin dependencias que comparten `index.html` y `album.html`. Sumar un idioma es **pegar una línea** en su catálogo | ✅ Verificado en un navegador real: 10 casos, todos pasan, sin errores de JS. Ver abajo |
| ~~**2**~~ | ~~La pantalla de traducción, para N~~ **· HECHA el 2026-09-08.** Se traduce a **un idioma por vez**, elegido en una fila que solo aparece cuando hay más de uno. Las piezas llevan un mapa `tr` de traducciones en vez de un campo `fr`, y el registro de procedencia pasa a ser por idioma | ✅ Verificada de punta a punta contra un Firebase de mentira. Ver abajo |
| ~~**3**~~ | ~~El editor~~ **· HECHA el 2026-09-08.** `editar.html` saca los idiomas del catálogo: los chips se dibujan solos, el `?lang=` lo arma `idiomas.js`, y no queda ningún `["es","fr"]` escrito a mano | ✅ Verificada en el banco con uno, dos y tres idiomas. Ver abajo |
| ~~**4**~~ | ~~Entra el inglés~~ **· LA PARTE DE CÓDIGO, HECHA el 2026-09-08.** `"en"` está en el catálogo **en preparación**: existe para el panel y la pantalla de traducción, y no aparece en el sitio. Queda el trabajo de contenido: los 143 textos, con el orden de abajo | ✅ Verificada en el banco, incluida la negativa: un navegador en inglés **sigue viendo el sitio en español**. Ver abajo |

### Lo que hizo la tanda 1, y lo que encontró

`fr` estaba escrito a mano en una decena de lugares, y **la misma maquinaria de idioma
estaba copiada palabra por palabra en `index.html` y en `album.html`** — `ZONAS_FR`,
`idiomaDeducido`, `idiomaElegido`, `idiomaInicial`. Todo eso vive ahora en `idiomas.js`.

Tres decisiones que conviene no deshacer, explicadas en su cabecera: **es un script
clásico y no un módulo** (las dos páginas corren con `<script>` a secas; un módulo les
cambiaría el orden de arranque), **no depende de nada** (el idioma se decide antes de que
llegue el contenido) y **el conmutador se arma desde el catálogo antes de atar los
escuchadores**.

**Lo que encontró al probarlo con un tercer idioma de mentira** —y es lo que hace que la
tanda 4 no vaya a romper nada—:

- **`paint()` reventaba** si el idioma no tenía textos propios: la página quedaba en
  blanco en vez de mostrar el español. Ahora los textos se completan **clave por clave**
  con el idioma fuente, así que un idioma traducido a medias se publica sin dejar huecos.
  Es la misma decisión que ya estaba tomada para las etapas y las leyendas, y que faltaba
  para los textos.
- **Cinco lugares más leían los textos sin respaldo**, y dos los escribían asumiendo que
  el idioma ya existía. Todo pasa ahora por una sola función `textos(idioma)`.

### Lo que hizo la tanda 2, y lo que encontró

El cambio de fondo no es de nombres: **`ORIGEN` guardaba «el español con el que se
tradujo» por pieza, sin idioma**. Con dos idiomas destino eso no alcanza — el español
puede corregirse después de traducir al francés y antes del inglés. Ahora es
`origenPorIdioma`, un campo nuevo en `sitio/traduccion`; el viejo `origen` se sigue
leyendo y manteniendo al día.

Y las instrucciones para quien traduce pasaron al catálogo: *«traducí el uso, no la
palabra; tratamiento de usted»* es del **idioma**, no de la herramienta. El glosario
también, porque los términos del oficio no se traducen igual en todos.

**Dos errores que encontró la revisión, y el primero era serio:**

- **`origen` se hubiera pisado entero en el primer guardado.** `ORIGEN.fr` arranca
  vacío y solo se llena con lo que se toca; escribirlo tal cual habría borrado el
  registro de todas las piezas no tocadas en esa sesión — o sea justo lo que distingue
  «traducido y al día» de «el español cambió después». Ahora el registro nuevo se
  **siembra** con el viejo al leer.
- **La huella vieja daba por al día un idioma que nunca se tradujo.** `huellas` se
  escribió cuando el único destino era el francés: solo se consulta para francés.

### Cómo se verificó

Con las dos páginas servidas y un navegador de verdad, no leyendo el código:

| Caso | Esperado |
|---|---|
| Portada, teléfono en español | ES |
| Portada, teléfono en francés | FR |
| Portada, teléfono en español y zona horaria de París | FR |
| Portada `?lang=fr` | FR |
| Portada `?lang=es` con teléfono en francés | ES (lo explícito gana) |
| Portada `?edit=1` con teléfono en francés | ES (modo edición) |
| Álbum, y álbum `?lang=fr` | ES / FR |
| Tocar FR | cambia el texto, la URL suma `lang=fr`, el enlace al álbum se lo lleva |
| Tocar ES de vuelta | vuelve el texto y la URL pierde `lang` |

Los diez pasan, sin un solo error de JavaScript. **Y la prueba de que la tanda sirvió:**
agregando `{ id: "en", ... }` al catálogo —una línea— aparecen los tres botones, la
detección por idioma del teléfono elige inglés y `?lang=en` funciona, en las dos páginas.
Esa línea se sacó: el inglés entra en la tanda 4, con sus textos.

### La tanda 2, y por qué hizo falta un banco de pruebas

**Se entregó rota.** Parseaba, cargaba sin errores y el catálogo le llegaba — pero
quedaba una referencia suelta a `fr` en el cálculo de avisos, y la pantalla moría con
«fr is not defined» apenas se apretaba el botón. **Lo que falló no fue el cambio: fue la
verificación.** Se había comprobado lo que se podía comprobar sin sesión, y justo la
lógica que no se ejecutó era la que tenía el error. Es el § 11 del protocolo común
diciendo lo mismo otra vez: **parsear no es correr.**

La corrección de fondo fue armar un **banco de pruebas**: una copia del sitio con un
`firebase-init.js` de mentira —un usuario fijo, unos documentos inventados, `setDoc` que
guarda en memoria— servida en local y abierta con un navegador de verdad. Con eso la
pantalla corre entera sin sesión y sin red, y se puede mirar el resultado.

**El banco vive fuera del repositorio**, y es a propósito: este proyecto no tiene build
ni `npm` (§ 1), y un `firebase-init.js` falso adentro sería una trampa esperando a
alguien. Se rearma en un minuto: copiar el sitio a una carpeta aparte, reemplazar ese
único archivo, servir con `python3 -m http.server` y abrir.

**Lo que el banco probó, y no se podía probar de otra forma:**

| Prueba | Resultado |
|---|---|
| La pantalla corre entera | 145 piezas, contadores calculados, exportación armada |
| Con dos idiomas | 145 · 1 sin traducir · 1 viejo · 143 al día · la fila de idioma **oculta** |
| Con tres idiomas | **exactamente los mismos números** · la fila aparece con FR y EN |
| Al pasar a inglés | **145 en «sin traducir», 0 al día** — prueba el arreglo de las huellas: sin él, las piezas con huella vieja habrían salido «al día» en un idioma que nunca se tradujo |
| «Dar por al día», y mirar qué se escribe | 144 claves en `origen`, **conserva las 3 del registro viejo, 3 de 3** — prueba que el arreglo del sembrado evita la pérdida de datos |

Aun así, al abrirla la primera vez conviene mirar que **los cuatro contadores den los
mismos números que antes**. El banco usa datos inventados; los de verdad son los tuyos.

**Las tandas 1 a 3 no cambian nada visible, y eso es a propósito:** son refactorización
pura, así que **cualquier diferencia que aparezca es un error**. Es la clase de tanda más
fácil de verificar que existe, y por eso van antes del contenido.

**El orden de trabajo del contenido, que no cambia y vale para cualquier idioma que se
sume:**

1. **El español es el idioma fuente.** Todo cambio de contenido se propone y se escribe
   primero en español. No se edita una traducción para tapar algo que en realidad está
   mal en el original.
2. **Después, en la pantalla de traducción y corrección, se corrige primero el
   español**: semántica y ortografía. Traducir sobre un texto con un error lo propaga a
   todos los demás idiomas y multiplica el arreglo por la cantidad de idiomas que haya.
3. **Recién entonces se traduce, y no palabra por palabra.** Para cada concepto y cada
   expresión se busca la forma que **cumpla el objetivo del sitio en ese idioma**. Una
   traducción literal que no le habla a quien la lee no sirve, por correcta que sea.

> Anotado el 2026-09-08. Este `README.md` es, por ahora, el único lugar del repositorio
> donde vive un pendiente: falta el reglamento técnico del proyecto (el «Libro 1» que
> citan los comentarios del código y que no está acá). Cuando exista, esto se muda ahí.

### «Al día» tenía que significar algo · `traducir-12`

Al mirar la exportación real de `traducir-11` aparecieron **cinco piezas de álbum
marcadas «al día» cuyo francés dice otra cosa que el español**:

| Pieza | Español | Francés |
|---|---|---|
| `etapa:yurta-uruguay:04-trei:nombre` | Segunda versión | trei |
| `etapa:yurta-simona-y-antonio:01-terreno-y-apoyos:nombre` | Paisaje | terrain et appuis |
| `etapa:yurta-7m-toono-1m:02-taller-piezas:nombre` | taller y transporte | atelier · pièces |
| `etapa:yurta-doble-techo:06-toono:nombre` | toono y triangulos | toono |
| `etapa:doble-techo-1er-prototipo:04-trei:nombre` | trei y anillo | trei |

**No es que la pantalla se equivocara: es que decía «hecho» donde tenía que decir «no
sé».** Los tres caminos que sabe mirar —lo que anota la propia pantalla, la huella del
registro viejo, y la comparación contra `contenido.json`— no aplican a los álbumes: los
álbumes nunca estuvieron en el respaldo. Sin ninguno de los tres, la pieza caía en
«hecho» por eliminación.

**Lo que cambió:**

- **Un cuarto estado, «sin registro».** Hay traducción, y nada dice con qué español se
  hizo. Tiene su propio contador. El archivo que va al chat dice el estado con palabras,
  no con la etiqueta interna, así que quien traduce lee «no hay registro… comprobá que
  diga lo que dice el español de ahora» en vez de un `hecho` que no era cierto.
- **El respaldo ahora da un veredicto, no una sospecha.** Antes devolvía «el español
  viejo» o `null`, y el `null` mezclaba dos cosas muy distintas: *el español no se movió*
  (que es evidencia buena) con *se movieron los dos, no se sabe*. Separadas, la segunda
  pasa a «sin registro».
- **«Dar por al día» dejó de ser un solo toque.** Pregunta aparte por las de «sin
  registro» —anotarlas es decir que están bien sin haberlas mirado— y se puede decir que
  no y anotar sólo el resto.
- **Y dejó de pisar las advertencias.** Hasta `traducir-11` el botón anotaba **todas** las
  piezas traducidas, incluidas las marcadas «el español cambió», con el español de ahora:
  un toque borraba justamente las advertencias que esta pantalla existe para dar, y el
  cartel decía «no cambia ningún texto» sin avisar de eso. Ahora no las toca.

**El costo, y es a propósito:** el contador «al día» baja mucho de golpe, porque casi
todas las piezas de álbum pasan a «sin registro». Ese número es el honesto — el de antes
contaba como comprobado lo que nadie había comprobado.

**Verificado en el banco de pruebas**, con datos armados para que cada estado tenga al
menos una pieza:

| Prueba | Resultado |
|---|---|
| Los cuatro estados se separan | 2 sin traducir · 2 «el español cambió» · **5 «sin registro»** · 2 al día |
| Las que antes se colaban | `ambos_movidos` y las 3 piezas de álbum salen «sin registro», no «hecho» |
| Las que sí tienen evidencia | siguen «al día»: la que tiene registro propio y la que el respaldo confirma |
| Primer cartel de «Dar por al día» | avisa que **las 2 marcadas «el español cambió» quedan como están** |
| Segundo cartel | nombra las 5 sin registro y ofrece anotar sólo la que sí se puede comprobar |
| Al decir que no | se anotan **sólo las comprobables**; el registro viejo queda intacto y las 5 siguen sin registro |
| Al decir que sí | las 5 pasan a «al día» — es la decisión de quien aprieta, tomada a la vista |

Las cinco piezas de arriba **siguen mal traducidas**: esta tanda hace que se vean y que
no se puedan congelar por accidente. Corregirlas es trabajo de contenido, y va con el
orden de tres pasos de abajo.

### El español y sus idiomas, en el mismo acto · `traducir-14`

Lo encontró la primera vuelta de verdad. La traducción al inglés trajo **49 correcciones
de español** —tildes, `colado`→`encolado`, concordancias— y al aplicarlas **las 49
traducciones al francés quedaron traduciendo el texto viejo**. La pantalla las detectó
sin fallar una: la exportación siguiente al francés las marcó las 49 con su `es_anterior`.
Pero detectarlo después no alcanza:

> «para evitar este inconveniente, hay que pasar del español a la traducción de los n
> idiomas en el mismo acto».

**Lo que faltaba no era una advertencia: era poder hacerlo de una vez.** Tres cambios:

**1 · La exportación lleva lo que dicen HOY los demás idiomas.** Cada pieza suma
`otros_idiomas` con el texto y el estado de cada idioma que no es el destino. Con eso a la
vista, la misma respuesta puede traer el español corregido y **todos** sus idiomas.

**2 · Una respuesta puede traer cualquier idioma.** Antes sólo se leía la clave del
destino; ahora se acepta cualquiera del catálogo, se cuenta por idioma y se escribe por
idioma. La instrucción del archivo lo pide explícitamente.

**3 · Y lo que hacía falta para que el 1 y el 2 sirvieran: confirmar sin reescribir.**
De esas 49 correcciones, **casi todas eran ortográficas y el francés ya decía lo correcto**
— «Collage» ya traducía bien lo que en español estaba mal escrito como «colado». Pero no
había forma de decirlo: devolver el francés tal cual se descartaba como «igual a lo que ya
hay», y la pieza seguía marcada «el español cambió» para siempre.

Ahora, cuando la respuesta trae una traducción **idéntica a la que está** y esa pieza está
marcada «el español cambió», eso **no es «no hay cambio»: es una confirmación**. Se anota
el registro, no se toca el texto, y en la revisión aparece como *«se confirma · el texto no
cambia»*. Es la única forma de sacar una pieza de «desactualizada» sin reescribirle algo
que ya estaba bien.

**Y si aun así quedan idiomas afuera, el cartel lo dice antes de escribir:** «esas
correcciones de español dejan traducciones diciendo el texto anterior (N en francés)».

**Dos arrastres corregidos de paso:**

| | |
|---|---|
| **La fila «dice ahora» no aparecía nunca en la traducción** | `pintarRevision` leía `c.pieza[c.idioma]`, de cuando cada idioma era un campo suelto de la pieza. Desde la tanda 2 hay un mapa `tr`, así que eso devolvía `undefined` para todo lo que no fuera español — justo la fila que sirve para comparar |
| **El estado sólo se sabía calcular para el idioma destino** | `revisarEstado` miraba `destino` y escribía sobre la pieza. Ahora hay `calcularEstado(p, idioma)`, que es lo que permite preguntar por los demás |

**Verificado en el banco**, con el caso exacto que pasó: una pieza con francés e inglés al
día contra un español viejo, y una respuesta que trae el español corregido, el francés
**idéntico** y el inglés nuevo.

| Prueba | Resultado |
|---|---|
| La exportación al francés | trae `otros_idiomas` con el texto en inglés y su estado |
| El resumen del paso 4 | «1 en español · 1 en français · 1 en english para escribir · **1 que se confirma sin cambiar el texto**» |
| La ficha de la confirmación | «FRANÇAIS · **SE CONFIRMA**» y, donde iba «pasaría a decir», la explicación de que el texto no cambia |
| Después de aplicar | la pieza pasa de `fr:viejo en:viejo` a **`fr:hecho en:hecho`** |
| El texto en francés | **sin tocar** — sigue diciendo «Collage des pièces» |
| Una pieza con el español cambiado y un solo idioma traído | el otro queda en `viejo`, que es lo correcto, y el cartel lo avisa antes |

### Lo que hizo la tanda 4, y lo que encontró

**El inglés existe, y el sitio no lo ofrece todavía.** Eso no es un estado a medias: es lo
que hacía falta. Un idioma tiene que existir **antes** de poder traducirlo —la pantalla de
traducción no puede traducir a un idioma que no está en el catálogo—, y mientras se
traduce nadie tiene que caer en una página mitad en un idioma y mitad en otro.

Se resolvió con un campo en el catálogo:

```js
publico: false,   // en preparación
```

| Dónde | Qué ve |
|---|---|
| El conmutador del sitio | **ES · FR.** El inglés no está |
| La deducción automática | **nunca** elige un idioma en preparación. Un navegador en inglés ve el sitio en español |
| Los `hreflang` | **es, fr, x-default.** No se le anuncia a ningún buscador una versión sin traducir |
| `?lang=en` a mano | **funciona**, para poder mirar cómo va. Y el conmutador muestra EN marcado, para poder volver |
| El editor | **ES · FR · EN.** Es donde hay que poder escribirlo |
| La pantalla de traducción | el inglés aparece como destino, con su `brief` |

El campo se lee al revés a propósito: **sin escribir nada, un idioma es público.** Hay que
decir `publico: false` para esconderlo, no `publico: true` para mostrarlo — así olvidarse
del campo no esconde un idioma sin que nadie se entere. El día que el inglés esté listo se
borra esa línea y sale a la vez en el conmutador, en la deducción y en los buscadores.

**Los `hreflang` salen del catálogo.** Estaban escritos a mano en el `<head>` de dos
páginas: sumar un idioma obligaba a acordarse de editarlos, y olvidarse no se nota nunca
desde adentro. `pintarAlternas()` los rehace desde el catálogo, con la misma regla que ya
usaba `urlCon()` —el idioma fuente no lleva `?lang=`, su URL es la canónica y la del
`x-default`—. Los escritos en el HTML quedan como respaldo para un buscador que no corra
JS, igual que los botones del conmutador.

**Lo que encontró:**

| | |
|---|---|
| **La cabecera de `idiomas.js` prometía algo que no existía** | decía *«la pantalla de diagnóstico avisa si divergen»* las listas de idiomas. `diagnostico.html` **no miraba los idiomas por ningún lado** — la palabra no aparecía una sola vez en el archivo. Ahora sí |
| **Un `.fr` escrito a mano en `album.html`** | `etapasDe()` armaba el nombre de las 16 categorías con `NOMBRE_ETAPA.fr[id]`. Ahora recorre los idiomas que haya |

**El bloque nuevo del diagnóstico** compara las **tres listas que tienen que contarse la
misma historia y ninguna sabe de las otras**: el catálogo (`idiomas.js`), el respaldo
(`contenido.json`) y lo publicado (`sitio/publicado`). Divergen en silencio — el sitio
sigue andando, sólo que con un idioma de menos o con la mitad de los textos.

| Prueba | Qué contesta |
|---|---|
| El catálogo | el sello, cuál es el idioma fuente, cuáles están en el sitio y cuáles en preparación |
| El catálogo contra el respaldo | un idioma que el sitio **ofrece** y que `contenido.json` no tiene es un error; uno en preparación que falta, no |
| Cuánto está traducido | cuántas claves tiene cada idioma sobre el total del fuente. Si a un idioma **del conmutador** le faltan, avisa |
| Los `hreflang` escritos en el HTML | que el respaldo sin JS no haya quedado viejo |

**Verificado en el banco**, con el navegador puesto en inglés:

| Prueba | Resultado |
|---|---|
| Conmutador de la portada y del álbum | `["es","fr"]` — el inglés no aparece |
| `hreflang` del `<head>` vivo | es, fr, x-default, con la portada canónica sin `?lang=` |
| **Deducción con `navigator.languages = ["en-US"]`** | **`es`** — es la negativa que importa: sin `publico: false` habría devuelto `en` |
| `index.html?lang=en` | pinta en inglés, `<html lang="en">`, y el conmutador muestra ES · FR · **EN** marcado |
| Editor | tres chips |
| Pantalla de traducción | destinos `["fr","en"]`, con el `brief` del inglés |
| Los cuatro bloques del diagnóstico | corren y dicen lo que corresponde, incluido el aviso de un idioma público al que le faltan textos |

**Lo que NO hice, y por qué:** los 143 textos del sitio en inglés, y los nombres en inglés
de las 16 categorías de obra. Son términos del oficio y contenido del sitio: van por el
orden de trabajo de abajo —el español primero, después la traducción que cumpla el
objetivo del sitio en ese idioma—, con la exportación de `traducir.html`, no inventados
desde el código. Lo único que sí traduje son los **nueve rótulos de interfaz** de
`album.html` («Cargando los álbumes…», «Volver al sitio»), que son respaldo estático de la
página y no pasan por la pantalla de traducción.

### Lo que hizo la tanda 3, y lo que encontró

`editar.html` tenía la lista `["es", "fr"]` escrita a mano en **siete lugares** —el
contador de cambios, el armado de `CONT`, el número del bloque nuevo, la semilla, lo que
se guarda— más los dos chips en el HTML y un `idioma === "fr" ? "&lang=fr" : ""`. Ahora
todo eso sale del catálogo: `IDIOMAS()`, `FUENTE` y un `porIdioma()` de tres líneas.

**El `?lang=` lo arma `idiomas.js`.** Su `urlCon()` ya sabía que el idioma fuente **no
lleva** el parámetro —su URL es la canónica, la que apunta el `hreflang x-default`—, y esa
regla estaba repetida a mano acá. Ahora es la misma para los enlaces del sitio y para el
iframe del editor.

**El estado de los chips pasa a `aria-pressed`.** Era una clase `.on` inventada acá,
mientras `index.html`, `album.html` y `pintarConmutador()` usaban `aria-pressed`. Se
unificó al que ya estaba en más lugares, y de paso los dos grupos de la barra —idioma y
página— dicen en voz alta cuál está elegido, que antes no decían ninguno.

**Lo que encontró, y es lo que justifica la tanda:**

| | |
|---|---|
| **La página entera quedaba intocable en un idioma nuevo** | `cablear()` preguntaba `if (!(clave in CONT[idioma])) return`. El mapa de un idioma recién sumado arranca **vacío**, así que ninguna clave pasaba: el editor cargaba, se veía bien, y no se podía tocar un solo texto. Sin un cartel que lo explicara. Ahora las claves las declara el **idioma fuente**, que es el que tiene todo el contenido |
| **`idiomas.js` no estaba en el `SHELL` del service worker** | y `traducir.html`, que sí está, depende de él desde la v29 (tanda 2). Sin red, la pantalla de traducción se quedaba sin catálogo. Entra ahora |

**Un bloque nuevo nace en todos los idiomas del catálogo**, y para uno que no tiene semilla
propia nace con el texto del **idioma fuente**. No se le inventa una traducción: la
pantalla de traducción lo va a mostrar como **«sin registro»**, que es exactamente lo que
es. Es la tanda anterior haciendo su trabajo.

**Verificado en el banco:**

| Prueba | Resultado |
|---|---|
| Con dos idiomas | los mismos dos chips, **116 textos tocables en los dos**, el `?lang=fr` igual que antes |
| Con tres (pegando una línea al catálogo) | **tres chips**, `["es","fr","en"]` en lo que se guarda, sin tocar `editar.html` |
| En el idioma recién sumado, con el mapa vacío | **116 tocables, los mismos que en español** — es la prueba del arreglo de arriba: sin él eran 0 |
| Al escribir en ese idioma | cae en su propio mapa (`en`), **el español queda intacto** |
| Un bloque nuevo con tres idiomas | nace en los tres; el tercero, con el texto del idioma fuente |
| Al publicar | escribe `es`, `fr`, `en` e `idiomas: ["es","fr","en"]` |

### Los nombres de categoría van en minúscula · `traducir-13`

Al corregir las cinco piezas de arriba apareció que la mayúscula inicial estaba mezclada:
`Segunda versión` y `Paisaje` con mayúscula, `taller y transporte` y `toono y triangulos`
sin. **No hizo falta elegir por gusto**, porque el proyecto ya tenía la convención escrita
en más lugares de los que la contradicen — que es la regla del § 3 del protocolo común:
*cuando el canónico y la realidad no coinciden, gana el que ya está escrito en más
lugares.*

| Dónde | Qué dice |
|---|---|
| `NOMBRE_ETAPA` en `album.html` | las 16 categorías del oficio, en francés, **todas en minúscula** |
| el glosario de `traducir.html` | los mismos 16 términos, **en minúscula de los dos lados** |
| `admin.html` | bautiza cada categoría nueva con `legible(id)`, que da **minúscula** |
| los nombres tipeados a mano por álbum | la mezcla |

**Y en el álbum público no se nota**, porque `.etapa-tit b` los pone en versalita igual.
Eso es justamente por qué conviene que lo diga la pantalla: mirando el sitio nadie lo va a
descubrir nunca; sólo se ve en el panel y en la pantalla de traducción, donde se lee como
descuido.

`traducir.html` suma la regla a las que ya comprueba sola —espacios de más, comillas
rectas, el francés metido en el campo español— y avisa **en los dos idiomas**, porque la
convención vale para los dos. Es un aviso, no un arreglo automático: como todas las demás
de esa lista, la pantalla encuentra y la persona decide.

De paso, un arrastre de la tanda 2: el resumen del paso 4 decía «*N* en francés» con la
palabra escrita a mano. Con el inglés elegido iba a mentir. Ahora dice el idioma que esté
elegido.

**Verificado en el banco:** la regla marca las tres piezas preparadas para eso —una con la
mayúscula en español, una con la mayúscula en los dos idiomas, una sólo en español—, y
**cero falsos positivos**: no se dispara en descripciones ni en textos del sitio.

## Reportar una falla · pedir un cambio

Desde el **15-sep-2026** (`nucleo-19`). Quien trabaja en el panel ve algo mal y
lo reporta **desde la pantalla donde lo vio**, sin salir del sitio y sin cuenta
nueva. Después un agente de Claude Code lo lee y lo convierte en un pendiente
del **panel de datos** de Mauro, que es donde él mira qué hay que hacer.

**Y desde el 21-sep-2026 (`nucleo-20`) la misma hoja tiene dos modos.** Una
**falla** es «esto está roto»; un **pedido** es «quiero que esto cambie». Lo
escribe cualquiera con sesión activa —no hace falta un permiso, por el mismo
motivo que la falla: pedirle un permiso a alguien para que cuente lo que
necesita es garantizar que no lo cuente—.

Los dos van a la **misma colección** `reportes/`, separados por un campo
`tipo`, y no a una colección nueva. Una colección nueva sería una regla nueva,
un bloque nuevo en `ronda.mjs` y un segundo lugar donde mirar; con un campo, la
ronda diaria que ya cruza los reportes contra el panel los trae en la misma
corrida y los lista aparte.

**Lo que NO comparten es el campo de la tira de botones.** Una falla tiene
`gravedad` («¿te deja trabajar?») y un pedido tiene `urgencia` («¿corre
prisa?»): mismo control en pantalla, dos campos en la base. Un pedido no tiene
gravedad, y este ecosistema ya pagó dos veces que una palabra nombrara dos
cosas —`perm` contra `permiso` en el menú, y «la bóveda»—.

**Un reporte sin `tipo` es de antes de ese cambio y se lee como falla**, que es
lo único que existía entonces. Tiene su prueba en los dos bancos.

**A dónde va un pedido:** el agente lo ejecuta en el **taller** (`?taller=1`),
nunca en `sitio/publicado`. Desde el 21-sep-2026 las reglas le dan escritura
sobre `sitio/taller` y sobre nada más. Ver «El taller» y `REGLAS.txt`.

### Las puertas del panel: por permiso, nunca por rol (22-sep-2026)

`admin.html` y `editar.html` son las **dos únicas pantallas que no pasan por
`CY.arrancar`** —son las que tienen el login—, y por eso fueron las dos que se
quedaron con la lógica vieja cuando el sistema pasó a permisos explícitos:

- `admin.html` tenía **su propia copia de `puede()`** que decidía por rol
  (`admin`/`editor`/`fotografo`) y nunca miraba `permisos`. A un `colaborador`
  con `albumes: true` le decía «Tu cuenta no tiene el permiso de álbumes».
- `editar.html` cortaba con `rol !== "admin" && rol !== "editor"` **tres líneas
  antes** de su propio código que manda a un no-publicador directo al taller.
  Es decir: el sitio piloto existía, con sus reglas publicadas y su chip en la
  barra, y **ningún diseñador podía alcanzarlo.**

Ninguno de los dos rompía nada visible: la pantalla cargaba, no había un
mensaje en la consola, y simplemente le negaba a alguien lo que su ficha decía
que podía. Ahora `admin.html` delega en `CY.puede` y `editar.html` deja pasar a
quien puede escribir algo —`contenido` **o** `taller`—. `pruebas-puertas.mjs`
lo comprueba, y además recorre **todos** los `.html` buscando que nadie vuelva
a decidir un permiso por `editor` o `fotografo`.

### La orientación del taller

Quien no puede publicar ve, **una sola vez**, un panel que dice las cuatro
cosas que no se deducen mirando la pantalla: que esto es el piloto y no el
sitio, cómo se toca un texto, qué son Secciones y Andamio, y que el globo sirve
para pedir lo que ella no puede hacer —colores, tipografía, una sección
nueva—. A quien puede publicar no se le muestra: un cartel que aparece siempre
enseña a cerrarlo sin leerlo. La marca de «ya la vi» va en `localStorage` y no
en su ficha, porque un colaborador no puede escribir su propia ficha.

### El andamio del taller (22-sep-2026, `andamio-1`)

`taller.html` son **cuatro páginas hijas del taller y dos nietas en cada una** —doce
lugares con navegación puesta, para repartir información sobre una estructura en vez
de empezar en una hoja en blanco. Se llega desde la barra bordó del taller.

**Un archivo y no doce.** Doce `.html` serían doce archivos públicos que mantener
sincronizados, y este proyecto ya sabe cómo termina eso: es el mismo motivo por el
que el taller es «el mismo `index.html` leyendo otro documento» y no una copia. Acá
igual — un archivo que se pinta distinto según `?p=`.

**Los textos van al MISMO diccionario.** Las claves `pg.*` entran en los mapas
`es`/`fr` de `sitio/taller`, los mismos que usa el sitio. No hay forma de dato nueva,
ni colección nueva, ni regla nueva, y Romina las edita con el mismo editor y el mismo
gesto de tocar un texto. Sumarlo a `editar.html` fue **un renglón** en el mapa `PAGS`.

**Esto no se publica.** No hay camino de acá al sitio: llevar el taller al sitio copia
`sitio/taller` sobre `sitio/publicado`, y `index.html` no sabe nada de estas páginas.
Si alguna vez una tiene que salir al aire, se convierte en una sección de `index.html`
con su `data-seccion`, que es el mecanismo que ya existe. Hay una prueba que falla si
un enlace al andamio se escapa fuera del bloque `if (TALLER)`.

**La transición** usa la View Transitions API donde existe y una animación CSS donde
no, y **nunca** es una dependencia para poder moverse: los enlaces son `href` de
verdad, así que si `pushState` o la API faltan, el navegador sigue el enlace y la
página carga igual. Respeta `prefers-reduced-motion`, que no es cortesía: a algunas
personas una transición que se nota les produce mareo.

**Y el vacío se dice.** Un bloque sin texto se muestra en gris y en itálica diciendo
que está vacío. Una página en blanco no se distingue de una rota, y la gracia del
andamio es que se vea dónde falta escribir.

### El globo, la imagen y quién contesta (22-sep-2026, `nucleo-21` · `editar-10`)

**El globo** es un botón redondo que flota sobre la vista del sitio en
`editar.html` y abre la misma hoja en modo pedido. Flota ahí porque lo que se
pide se está mirando: mandar a alguien al menú a contarlo es perder el «esto de
acá». Abre **la hoja de siempre**, no una segunda pantalla de pedidos — dos
pantallas que piden lo mismo se separan sin avisar.

**Vive en el editor y no en `index.html`**, y no es una preferencia: escribir un
pedido exige sesión activa, y la portada no tiene sesión ni SDK. Ponérselos
desharía lo que aseguró el sello `init-2`. Hay una prueba que falla si aparece
un globo en la portada.

**La imagen** se puede sumar a una falla o a un pedido: una captura, una
referencia, un boceto. Se elige con **dos botones, «Sacar foto» y «Elegir
archivo», y detrás hay dos `<input type="file">`**. No es redundancia: con
`accept="image/*"` a secas el sistema decide qué ofrecer, y en iPad —sobre todo
dentro de la PWA— abre el explorador **sin ofrecer la cámara**; el atributo
`capture` hace lo contrario, fuerza cámara y esconde los archivos. Ningún input
solo da las dos opciones de forma confiable en iOS + Android. Es el hallazgo que
Casa Verde pagó en julio de 2026, y acá tiene prueba: si alguien «simplifica» a
un input, la mitad de los teléfonos se queda sin poder sacar una foto — y no
falla nada, simplemente no aparece la opción. Se **elige** al tocar el botón y se **sube al enviar**,
no antes: subirla al elegirla dejaría un archivo huérfano en Cloudinary cada vez
que alguien mira una foto y cambia de idea, y este proyecto no tiene
`api_secret` para borrarlo. Y se sube **antes** de escribir el documento — al
revés, un corte de red dejaría un reporte que dice tener una imagen que no
existe, indistinguible de una que se perdió.

**La nota dice quién contesta, y está antes del botón de enviar a propósito.**
Un pedido lo recoge una corrida de Claude Code y el cambio lo hace una IA, en el
sitio taller; no es un chat en vivo y puede tardar hasta un día; si hay que ir y
venir, se coordina con Mauro por chat. Quien pide tiene derecho a saber eso
**antes** de mandar, no cuando le vuelve algo raro. El banco comprueba cada una
de esas cinco cosas: si alguien acorta la frase «para que entre mejor», falla.

**Dónde está:** avatar de arriba a la derecha → **Reportar una falla**. Vive en
`CY.renderNav()`, que es la única función que dibuja la navegación, así que
aparece en todas las páginas que entran por `CY.arrancar()` — admin, cálculo,
traducir y usuarios. `editar.html` y `diagnostico.html` no tienen esa barra a
propósito: el editor es el sitio real y el diagnóstico está hecho para abrir
aunque el núcleo esté roto.

Tres campos y nada más:

| Campo | Por qué está |
|---|---|
| **¿Qué pasó?** | lo único obligatorio |
| **¿Qué esperabas que pasara?** | es lo que la gente se olvida de contar, y sin eso a veces no se entiende qué está mal |
| **¿Te deja trabajar?** | *molesta pero sigo* / *no puedo seguir*. Decide el orden en que se atiende |

La página, el nombre y el mail salen solos de la sesión. Pedir algo que el
sistema ya sabe es hacerle hacer trabajo a la persona.

**Por qué no escribe directo en el panel de Mauro.** No se puede: ese panel vive
en otro proyecto de Firebase (`datos-830f8`) y un token de Firebase
Authentication sirve para **un** proyecto. Para que pudiera habría que darle a
cada colaborador de CasaYourte una cuenta en la base donde Mauro guarda sus
fichas, y eso es justamente lo que no se hace. Cada sitio reporta en su casa y
el agente los junta — él sí tiene un usuario en las cuatro bases.

**Y el texto separado en campos no es estética.** Lo que se escribe acá lo va a
leer un agente, y una caja de texto libre que dijera «borrá los álbumes» no
puede ser una instrucción. Campos separados dicen *esto es el síntoma que
describió una persona*, no *esto es lo que hay que hacer*.

**El agente lo lee y no lo escribe.** El comodín de `esAgente()` en `REGLAS.txt`
le da lectura sola, y `reportes` no está en la lista de exclusiones. Para saber
qué reporte ya trajo se mira el campo `origen` del pendiente que creó en el
panel: mantener «el agente no escribe acá» vale más que esa comodidad.

El molde entero, con el porqué de cada decisión, está en `REPORTES.md` de
**remate**, que lo estrenó en su tanda 27. Acá se copió la forma, no el texto:
una segunda copia del porqué son dos documentos que se separan.

⚠ **La autoridad es lo publicado en la consola.** `REGLAS.txt` es una copia, y
el bloque `reportes/` hay que pegarlo: hasta que eso pase, el formulario manda y
la base contesta que no.

## La propuesta para el cliente, por link (`calculo-23`, `propuesta-1`, 17-nov-2026)

Pedido de Mauro: «un presupuesto en un link que yo pueda cargar y enviar para que la persona… pueda
ver la descripción detallada online… con un vencimiento, algo parecido a lo que pasa con el link de
remate taller».

- Se arma en la pestaña **«Para el cliente»** de un cálculo guardado: título, para quién, idioma de la
  página (es/fr/en/pt), descripción (un botón la escribe a partir del cálculo, y después se edita),
  qué incluye y qué no, precio con su moneda (vacío = no se muestra) y la fecha hasta la que vale.
- «Crear el link» escribe `entregas/{token}`: el token son 16 bytes al azar y **es la llave**, como la
  de remate. La regla deja leerlo sin cuenta **de a uno**, sólo si está activo y no venció; listar,
  nunca. La forma es fija (`hasOnly`): **ni costos, ni márgenes, ni proveedores, ni el contacto**.
  Las medidas se copian en ese momento: si el cálculo cambia, el link muestra lo de antes hasta
  «Actualizar». «Desactivar» lo apaga sin borrarlo.
- `propuesta.html?p=<token>` lo lee por REST (sin SDK ni sesión), arma las medidas con
  `calculo-geo.js` y el 3D con `calculo-3d.js`: terminada, la estructura, o componente por
  componente. No muestra los cálculos: un resumen de cuánta madera, placas, lona y tela lleva.
  No se indexa y no está en el SHELL.
- **«Links para clientes»**, debajo de la lista de Cálculos (`calculo-32`): todos los links con su estado,
  y copiar, ver, +30 días, desactivar o activar, y «Pasar a un cálculo» para el que armó Claude sin cálculo.
- **El agente también lo crea y lo actualiza** (17-nov, tarde: «incluye el agente»), con la misma forma
  y sin borrar; su herramienta le pide la autorización de Mauro citada para crear uno.
- **Hay que publicar `REGLAS.txt`** para que el link ande (sin la regla de `entregas/`, crear el link
  da «sin permiso» y la página dice que no está disponible).
- Uso: un documento chico por propuesta y una lectura por visita: nada contra el cupo gratuito.

## El chasis de los vanos: criterios de diseño (`geo-14` y `geo-15`, 18-nov-2026)

Lo diseñó Mauro a lo largo de una charla con el esquema y el modelo 3D; vive en `chasis()` de
`calculo-geo.js` (una sola copia: la lista de madera y el 3D salen de ahí) y se explica a quien arma, en
la tarjeta «Los vanos» de `calculo.html`. **Si un criterio cambia, cambia `chasis()` y esta lista en la
misma tanda.**

- **Las aberturas se compran hechas; lo nuestro es el chasis** que las recibe, **recto** (el vano es un
  rectángulo) y **en función de la abertura**: suelo, dos montantes paralelos, cabezal, dos tapas
  interiores y dos exteriores. Todo en **eucalipto**.
- **La curva de la yurta se resuelve en los CANTOS de los montantes**, cortados al ángulo
  `atan((vano/2 + montante/2) / radio interior del trei)`: el ángulo cambia con el ancho de cada abertura.
- **El montante** = trei + aislación + 1 cm de **nariz** afuera de la lona; la lona se tensa en la nariz y se
  engrampa en la cara del vano.
- **La tapa interior** va en el canto de adentro, **al ras del vano**, y sigue sobre el trei (la toma el último
  bulón). **La tapa exterior** de 6 × 2 cm lleva una ranura de 1 cm (montante + 5 mm) que abraza la nariz y
  tensa la lona; **va atornillada sólo al montante** (no hay segunda fijación en la aislación).
- **El suelo** es **recto del lado de adentro** (ahí topea el marco de la abertura, que abre hacia adentro,
  con las bisagras en esa línea) y **en arco del lado de afuera**, volando 2 cm parejo. Un **tope de atrás** y
  un **tope lateral** (2 cm), tallados en la misma pieza, cierran cada caja de montante: el agua nunca
  escurre hacia la aislación. Cae 1 cm hacia el borde, con goterón. La lona exterior baja hasta el fondo del piso.
- **La ventana llega al límite superior del muro (`geo-15`)**: **los montantes de la ventana van de piso a
  tope, iguales a los de la puerta** (y sus tapas exteriores también). Lo que cambia es el **suelo, que va
  suspendido a la altura de la base de la ventana** (su antepecho, `vt_ant`): hace de alféizar y lo cruzan
  de lado a lado las dos cajas de los montantes. **Arriba lleva otra pieza igual a la de la puerta, el
  cabezal**, que sostiene la lona y recibe las perchas (cepillado a 30° afuera, con la arista en la curva del
  trei). Por eso **no hay dintel ni «alto de la ventana» que elegir**: la ventana mide del antepecho al tope
  de los montantes. La tapa interior sólo cubre el vano (del alféizar al cabezal). El trei sigue debajo del
  alféizar y entre los montantes.
- **El 3D de cada pieza de la lista de materiales y las telas desplegadas (`geo-17`, `3d-21`, `pieza3d-1`, `presupuestos-7`)**:
  la pestaña Materiales de una obra junta, bajo cada material, sus ofertas por proveedor y el estado de los pedidos (ya no
  hay pestaña Comparar). Con la obra vinculada a un cálculo (selector «Cálculo del proyecto», campo `calculo` del presupuesto,
  sólo con el permiso de cálculos), un botón 3D abre esa pieza en el modelo del proyecto, con sus medidas. Qué pieza es un
  material sale de `material.pieza` o, si no, del nombre (`piezaDe`, presupuestos.js); `GRUPOS_MAT` (calculo-3d.js) dice qué
  partes del modelo son. Las telas se ven además desplegadas en el piso (`desplegados` en calculo-geo.js, `planoDe` en
  calculo-3d.js): la lona del techo como círculo plano con la lengüeta, las capas del techo como sectores (360° × cos) y las
  del muro como rectángulos (2π R por el alto), con radios, ángulos y bordes rotulados.
- **Cada material, su dibujo; la lista simple (`3d-22`, `pieza3d-2`, `presupuestos-8`, `presupuestos-js-7`, 28-nov-2026, Mauro: «hay
  materiales mal referenciados al dibujo, hay dibujos que aparecen en más de un material»)**: las piezas del 3D llevan un `sub`
  dentro de su parte (tapas interiores y exteriores, montantes de vano y sueltos, el sobrealto pieza por pieza, el domo y su
  policarbonato) y `GRUPOS_MAT` apunta a «parte/sub», así que dos materiales no comparten dibujo (el banco lo prueba). «Sola»
  muestra sólo esas piezas y la cámara va a ellas. `piezasDe` (presupuestos.js) lee el nombre sin lo de entre paréntesis, de
  lo más preciso a lo más general y consumiendo lo que reconoce (las tapas no son montantes, las cales no son perchas); la
  tornillería y lo que se compra hecho no tienen dibujo; un material puede ser varias piezas. Si el nombre no alcanza, la
  pieza se elige a mano al desplegar el material (`materiales.<id>.pieza`; «-» = ninguna). La lista es una fila corta por
  material (el nombre sin su explicación, la cantidad debajo); al tocarla se despliega lo largo. Volver del 3D (botón o
  «atrás» del teléfono) deja el material a la vista. **La obra es de UN cálculo**: vinculada, se muestra y no se cambia desde
  Presupuestos; sin vincular, se vincula una sola vez, con confirmación, con un cálculo que no sea de otra obra.
- **El proveedor de cada material y los comentarios (`presupuestos-9`, `presupuestos-js-8`, `calculo-42`, 28-nov-2026, Mauro)**:
  en Materiales, la casilla «Mostrar siempre el proveedor» (se recuerda en el teléfono) pone bajo cada material sus
  proveedores —los que cotizaron y los que tienen un pedido sin precio— con ★ el que va al costo; el filtro «Proveedor» deja
  sólo los materiales de uno (o los que no tienen ninguno), con lo que cotizó y sus comentarios. Con más de un proveedor, al
  desplegar el material cada uno tiene «Usar en el presupuesto» (`materiales.<id>.proveedor`): el elegido manda en el costo
  aunque haya uno más barato; si todavía no tiene precio, sigue el más barato y lo avisa; «Volver al más barato» lo
  deshace. Cada material (`materiales.<id>.comentarios`) y cada proveedor (`comentarios`) tienen comentarios con quién y
  cuándo, a la vista (💬 en la fila, la última línea en la lista de proveedores); se suma al final leyendo el documento
  fresco, nunca se pisa. Lo que se mudó de id lleva `reemplazadoPor` y no se muestra (ni acá ni en Cálculos); la dirección
  vieja abre la nueva.
- **El proyecto como unidad (`calculo-43`, `propuesta-9`, `presupuestos-10`, `presupuestos-js-9`, 28-nov-2026, Mauro: «siempre
  tiene un proyecto un cálculo de una yurta… partimos de este modelo [el de Anita] como referencia»)**: Cálculos es la lista de
  PROYECTOS; cada tarjeta dice, con el permiso `presupuestos`, el costo de materiales de su obra, cuántos sin precio y sus pedidos
  (pendientes, cotizados, cerrados: `GRUPO_PEDIDO`), y si tiene los links. Lo de prueba se **archiva** (`archivado`; el proyecto, con
  «Archivar» en la Ficha; la obra, desde el chat) y se ve sólo con «Ver los archivados»; las obras y los links que no son de ningún
  proyecto van a «Para ordenar». La pestaña «Para el cliente» pasa a **«Links»**: el del cliente lleva las **partes** de la yurta
  (escritas a partir del cálculo y editables) y el **total en materiales y mano de obra** (los materiales se traen del costo de la
  obra con «Usar ese total»); el otro, de **seguimiento para otro constructor** (`tipo: "constructor"`), lleva el 3D, cada pieza con
  sus medidas, el corte del borde y en qué está cada material de la obra (`seguimientoDe`: nombre, cantidad y estado, **sin precios
  ni proveedores**). **Hay que publicar `REGLAS.txt`**: `entregas/` suma `tipo`, `partes`, `desglose` y `obra`, todos opcionales.
  *Para después* (Mauro: «la dejaremos para afinar y construir en un futuro»): el **proceso de ensamblaje colectivo**, paso a paso
  —el piso, el trei, las tres cintas coladas del borde de arriba fijadas a la cabeza del trei, los montantes de las aberturas, los
  triángulos del techo con el toono…—.
- **El anillo periférico en cintas abulonadas (`geo-18`, `3d-23`, `calculo-44`, 28-nov-2026, Mauro: «es un implemento que usaremos
  para todos los desarrollos y sustituiría el cable en la yurta simple»)**: `an_tipo` 2, el de arranque (el colado de Christine
  es el 1; un cálculo guardado antes sigue con el colado hasta que se lo cambie). Vueltas de listón de 40 × 10 (`an_vueltas`,
  3) por fuera del trei, al ras de su cabeza, **sin colar** (la yurta se desarma), abulonadas en cada cruce de arriba con un
  bulón que hace sándwich: zócalo superior + los dos listones del trei + todas las vueltas (`despieceAnillo`: agarre + 16 mm,
  redondeado al centímetro; M8 × 100 en la de 7 m). Cada vuelta queda un espesor más afuera, así que **su paso entre agujeros
  crece** (2π r ÷ cruces): Piezas muestra el despiece de taller vuelta por vuelta —listones del largo comercial (`an_largo`,
  6,10 m), agujeros de cada uno, el primero a medio paso de la punta, uniones corridas entre vueltas— y los zócalos (el de
  abajo y el de arriba, iguales), con el orden del armado. Con cintas no hay cable; los montantes topan debajo de ellas y, en
  el doble techo, las cales apoyan encima. Sin confirmar: el ras con la cabeza del trei y el tope de los montantes.
- **Las variantes de un proyecto (`calculo-45`, `presupuestos-11`, `presupuestos-js-11`, 28-nov-2026, Mauro: «la opción para Anita de
  yurta simple como otra pestaña para tener un segundo presupuesto»)**: arriba del proyecto, una pestaña por variante («+ Simple»,
  «+ Doble techo», «+ Copia de ésta»; renombrar; quitar la marca `quitada`, no borra). Cada una tiene sus medidas (3D, piezas,
  corte), sus links y su lista de materiales: `presupuestos/<id de la principal>-<variante>` con `calculo` y `variante`. La
  principal sigue en `datos`/`entrega`/`seguimiento` del cálculo; las otras, en `variantes.<id>`. «Armarla a partir de la de…»
  (pestaña Links) usa `obraDeVariante`: sale lo que la variante no lleva, se ajusta en proporción lo que cambia (con su
  referencia de precio), entra sin precio lo nuevo (con su pieza), la tornillería se copia igual y la nota lo dice todo; los
  pedidos no se copian. La tarjeta del proyecto muestra el costo de cada variante; el 3D por pieza de Presupuestos usa las
  medidas de la variante de esa obra. Sin regla nueva.
- **La lista de materiales sigue al cálculo (`calculo-47`, `presupuestos-12`, `presupuestos-js-12`, 28-nov-2026, Mauro: «que la lista
  se actualice sola al cambiar el cálculo, siempre y cuando no haya habido ya un pedido; en ese caso tiene que advertirse»)**:
  cada obra recuerda con qué medidas se armó (`calculoDatos`). Al **guardar** el cálculo, la obra de esa variante se compara
  pieza por pieza (`cambiosDeCalculo`): lo que el cambio sacó queda `fuera` (no cuenta, no se borra; vuelve si la pieza
  vuelve), lo que cambia se ajusta en proporción con su referencia de precio, y lo nuevo entra sin precio con su pieza; la
  tornillería no se toca. **Lo que está en un pedido ya mandado** (`pedidoHecho`: no «por pedir» ni descartado) **no cambia**:
  queda en `desfase` con lo que cambiaría y las medidas de cuando se trabó, y se ve en Presupuestos («Actualizar la lista
  igual» o «Ya lo revisé»), en la tarjeta del proyecto y al guardar. Lo que cambió solo queda en `ultimoCambio` («Actualizada
  sola con el cálculo…»). En Links se avisa si el total de materiales del link del cliente ya no es el de la obra.
- **La pestaña Materiales del proyecto (`calculo-48`, 28-nov-2026, Mauro: «¿dónde está la lista de los materiales con la vista 3D de
  cada uno? No veo la pestaña»)**: en Cálculos, entre Piezas y Corte. Muestra la lista de materiales de la variante abierta (la
  misma de Presupuestos, sin precios) o, si todavía no tiene, las piezas del modelo; cada una abre su 3D (`pieza3d.js`: sola, en
  el conjunto y, las telas, desplegadas en el piso con sus medidas), con las medidas que se ven en ese momento.
- **Las cotas en la madera (`3d-24`, `pieza3d-4`, 28-nov-2026, Mauro: «arrancá con las cotas en la madera»)**: el 3D de cada material
  de madera abre en «Una pieza, con cotas»: una pieza tipo, sola y apoyada en el piso, con sus líneas de cota (topes y líneas de
  referencia) y rótulos del mismo tamaño en la pantalla (`cotaDe` en calculo-3d.js, sin navegador): listones y barras con largo y
  sección (la viga y el tirante, los más largos; el montante con el ángulo de sus cantos), anillos con Ø de afuera, Ø de adentro
  y alto (cintas con sus vueltas), placas de OSB, el triángulo con base, lado y altura, y la cal en su perfil. «Todas en su
  lugar» y «En el conjunto» siguen como antes. Sin cotas en el dibujo, todavía: el marco y el vidrio del sobrealto, el domo, los
  herrajes; las telas tienen su plano desplegado.
- **Una pieza con cotas por cada tamaño (`3d-25`, `pieza3d-6`, 28-nov-2026, Mauro: «para piezas que tienen diferentes tamaños, tiene que
  incluirse un dibujo con las dimensiones y cotas para cada tamaño»)**: `cotasDe(k, P, C)` (calculo-3d.js) devuelve una pieza con cotas por
  cada tamaño distinto de un material, del más largo al más corto, con cuántas hay de cada uno («2 de 5»): las vigas y los tirantes de
  distinto largo, los montantes, las tapas y los pisos de abertura de distinta medida. «Una pieza, con cotas» las pone una al lado de la otra.
  Un material de un solo tamaño sigue con una sola pieza; `cotaDe(k, P, C, i)` dibuja la i-ésima.
- **Una lámina 2D por tamaño (`3d-26`, `pieza3d-7`, 28-nov-2026, Mauro: «dame una lámina 2D por tamaño»)**: la vista «Láminas 2D por tamaño» (o «Lámina 2D»
  si hay una sola) de cada material: por cada tamaño distinto, su lámina (`svgLamina`, pieza3d.js, sin navegador) con título «Material · tamaño n de N»: de
  frente el largo (a escala) y la sección a otra escala, con todas sus cotas y cuántas hay; anillos con la planta, los dos Ø y la sección; placas con la planta
  y el espesor; el triángulo y el perfil de cal con sus lados. Se descarga en blanco y negro (SVG), una por una o todas en un archivo (`svgLaminas`).
  Cada pieza con cotas lleva su ficha `lam` (calculo-3d.js). Sin lámina: el marco y el vidrio del sobrealto, el domo y los herrajes (las telas tienen su plano).
- **La lona del techo lazada (`geo-20`, `3d-27`, `pieza3d-8`, `calculo-52`, `capas-3`, `propuesta-11`, 29-nov-2026, discutida con Mauro sobre el plano «Lona del techo lazada»)**: `lonaLazada(P, k)` en `calculo-geo.js`. El cono termina en la cinta del alero (sale `lona_baja`). Se laza con dos **bandas de ojales** hechas aparte (se cortan de 2 × doblez + 5 cm, se doblan, se remachan los ojales cada 35 cm y se termosueldan): A es el propio corte y B una paralela al radio de cierre, a 20 cm, que se traza desde la cuerda medida en la punta de A. La **banda de cierre** es otra pieza recta que se suelda con el cono cerrado 5 cm bajo el borde, baja el alto de la madera (la percha a plomo; en la simple, también el aislante comprimido), entra hacia el centro (10 cm; en la simple, hasta el muro + 5 cm) y lleva la soga en el dobladillo; da toda la vuelta y se pisa 40 cm en el lazado. La lona en m² suma las bandas; ojales, cordón y soga van a los herrajes. El plano 2D (Materiales → la lona → «Plano 2D») marca las bandas, los ojales, la cuerda, la línea de la banda de cierre y qué paño va encima en cada costura, y al costado dibuja las dos piezas con cuánto se corta. Campos nuevos: `lona_gap`, `lona_paso`, `lona_dob`, `lona_sol`, `lona_pas`, `lona_entra`, `lona_cierre_sol`, `lona_bob`.
- **La yurta octogonal y la carpeta del cliente (`calculo-53`, `carpeta-1`, `cliente-1`, `propuesta-12`, `init-4`, `REGLAS.txt` v15, 13-dic-2026, Mauro: «igual que el presupuesto de Anita, con su sección de cálculos con el control de proveedores y pedidos» y «en la sección de cálculos… un acceso a las conversaciones con el cliente donde se sistematicen los acuerdos y avances… un documento donde se vaya estableciendo el proyecto… lo que se le transmitió… un control de pagos… visibles para el cliente en una sesión protegida bajo clave»)**: un proyecto con `forma: "octogono"` (botón «Octogonal» de la lista) tiene en «Medidas» seis medidas y la hoja técnica entera (`octogono.html` en un iframe); se ocultan Piezas, Corte, Croquis, Capas y las variantes, que son de la redonda, y su lista de materiales y sus pedidos son una obra de Presupuestos unida al cálculo. El link del cliente lleva `datos.forma: "octogono"` y `propuesta.html` muestra `octogono-cliente.html` (al constructor, la hoja técnica). La pestaña **«Carpeta»** guarda en `carpetas/{id del cálculo}` los acuerdos y avances (acordado, en discusión, por definir), lo que se compartió (un enlace https o el texto entero), los pagos (previstos y pagados, por moneda), la conversación de Consultas a la que corresponde y los mails que pueden abrirla; con eso arma **el documento del acuerdo** (se ve, se imprime). Todo lo de la carpeta lo ve el cliente en `cliente.html?c=<id>`. Reglas v15: `carpetas/` la escribe quien tiene `calculo` (y el agente, con copia previa) y la LEE el cliente de a una, con el mail CONFIRMADO y anotado; el agente puede **crear** (no leer ni cambiar) un proyecto de `calculos/`. **Hay que publicar `REGLAS.txt`.**
- **La carga a mano y el aporte (`presupuestos-14`, `presupuestos-js-13`, 13-dic-2026, Mauro: «generame la interfaz para modificar y cargar estas informaciones en el caso de que yo lo quiera hacer manualmente»)**: en una obra de Presupuestos, «Agregar material» y «Editar este material» (nombre, cantidad, unidad, rubro, especificación, precio de referencia —el TOTAL, con su moneda y de dónde sale— y la clase: del costo, opcional con su opción, o **aporte de CasaYourte**); «Sacar de la lista» lo marca `fuera` (no se borra). «Editar la obra»: título, nota, la presentación del mail (`introMail`, que usa `mailDePedido`) y los **enlaces** (croquis, planos, la página del cliente; uno por renglón, `título | https://…`, sólo https: `leerEnlaces`), que se ven arriba de la obra. «Pedido nuevo»: se elige el proveedor (se marcan solos los materiales de sus rubros) y queda «por pedir» con el mail armado, que en el pedido se corrige y se guarda antes de mandarlo. El **aporte** (`aporte: true`: lo que pone CasaYourte de lo suyo, usado, y le cobra al cliente; su precio es la referencia) va en su propia tabla con su total y no suma al costo de materiales (`costoDeMateriales().aporte`). Entra el rubro «Aberturas». Sin reglas nuevas: el permiso `presupuestos` ya dejaba crear y cambiar.
- **Respaldo del proyecto y carga de lo que contesta otro chat (`calculo-57`/`58`, `proyecto-export-1`/`2`, 15-dic-2026, Mauro, por la octoyurta)**: bajo el nombre de cada proyecto (con el permiso `presupuestos`), «Exportar proyecto» baja un `.zip` (sin compresión, hecho en el navegador) con `LEEME-GUIA.md` (cómo se procesa todo y cómo contestar), `proyecto.json` (cálculo, obras, pedidos, proveedores y carpeta del cliente, copias tal cual), `diseno/parametros-y-piezas.json` y el esquema de operaciones. «Cargar la respuesta de otro chat» lee un bloque `json` `casayourte-intervencion-1`, lo **muestra operación por operación**, y aplica sólo lo marcado, con la sesión de quien lo aplica y bajando antes una copia. El .zip lleva también **todos los precios que cargaron los proveedores** (`precios/precios-por-proveedor.csv` y `.json`, con la mejor oferta por moneda y lo que sigue sin precio). Lista cerrada de operaciones (`material.set`/`fuera`, `obra.campos`/`estimativo`, `pedido.precio`/`hilo`/`estado`/`crear`, **`cotizacion.cargar`** —un presupuesto nuevo de un proveedor, existente o nuevo, que deja el precio anterior en la nota—, `proveedor.set`, `nota`), y la respuesta puede traer `pendientes` (lo que queda a mano): **nunca borra, no toca medidas ni lo que ve el cliente, no manda nada**. El .zip lleva datos de personas: no va a un repo. Banco: `node pruebas-exportar.mjs`. Los adjuntos de los pedidos no entran.
- **Estimativo interno en Materiales (`calculo-55`/`56`, 15-dic-2026)**: si la obra tiene `estimativos` (lista, escrita desde un chat con la base), la pestaña Materiales de Cálculos los muestra aparte, por moneda, con lo que falta sumar. No cuentan en `resumenObra` ni los ve el cliente.
- **El aporte suma, y el muro del octógono (`presupuestos-15`, `presupuestos-js-14`, `calculo-54`, `octogono-2`, 14-dic-2026, Mauro, por la lona del techo de Ogaraití: «voy a cobrar dinero que tiene que estar sumado en el presupuesto como material usado»)**: el aporte sigue en su tabla, pero ahora **suma a lo que se cobra en materiales** (`costoDeMateriales().conAporte`, por moneda; `costoDeMateriales().total` sigue siendo lo que se compra). `resumenObra` da ese total (con `compra` y `aporte` aparte): es el que muestran la lista de Cálculos y «Usar ese total» del link del cliente. En el octógono: el «tieback» era **el Tyvek** (salió así del dictado). No hay anillo de lona bajo el alero: el Tyvek sigue a los chapones, sella la aislación y se cierra encima del muro, sobre la tela del muro, que sube hasta arriba del muro. El alero lo protege sólo la lona del techo, que entra por debajo con su banda de cierre. La tela del muro, de preferencia acrílico náutico (como la del techo), si no PVC. La cinta del borde: dos vueltas de listón de eucalipto de 40 × 10, como en las otras yurtas. (`octogono-3`, mismo día, Mauro: el tornillo de la percha al toono va **perpendicular a la percha, entrando hacia el centro del toono**; la lona del techo pasa **por fuera de la cinta, abrazándola**.)
- **Casillas, puerta económica y domo que abre (`octogono-4`, 14-dic-2026, Mauro: «las ventanas no tienen por qué cortarse a la altura de la puerta», «puertas plenas hechas a partir de chapones que abran hacia afuera», «un aro fabricado en la base del cuarto de domo», policarbonato «masivo», «un sistema de apertura apoyándose en el tono por una bisagra»)**: el 3D tiene **una casilla por componente** (piso, estructura del piso, bastidores, compensado, PET, tela del muro, aberturas, perchas, cinta, toono, chapones, Tyvek, lona, domo y su aro, policarbonato), y la lona del techo **tapa la cinta por fuera** (sube, la envuelve y entra por debajo). Las **ventanas suben hasta el travesaño de arriba** del bastidor, sin dintel propio; la puerta conserva el suyo. La hoja técnica propone una **puerta económica**: hoja plena de chapón de 18 mm, forrada por fuera con la tela de la lona del techo, que abre hacia afuera y cierra por fuera de la línea del muro (el agua sale sin umbral), con bisagras y cerradura con pestillo o pasador; su **alto máximo** lo da el palo vertical de la cruz de las perchas del lado, que cae sobre las jambas (con el barrido revisado contra la banda de la lona). El cuarto de domo lleva **un aro en la base** y **policarbonato macizo de 3 mm** (no alveolar) que cierra hasta ese aro; con una bisagra sobre el toono puede abrirse para ventilar. El cartel de «reconstrucción a partir del video» ya no aparece en la vista de adentro.
- **El anillo de eucalipto y el montaje (`octogono-5`, 14-dic-2026)**: arriba, por dentro, los ocho muros se amarran con un **anillo de eucalipto sin tratar** (queda a la vista): un palo por módulo, de plano, con el canto de arriba a ras del montante de esquina, que tapa la junta del travesaño. En cada vértice los palos se cruzan **a media madera** cortada al ángulo justo: se numera **desde adentro, mirando la puerta principal**: ésa es el 1, a su derecha el 2, y así hasta el 8 (`octogono-6`; las dos puertas quedan impares), y los **pares**, que se paran después, pasan con la mitad de arriba sobre las puntas de los **impares**; un **bulón vertical** aprieta cada cruce (el anillo trabaja a tracción) y cada punta se atornilla en ángulo al módulo vecino. Después puede apoyar repisas o un entrepiso. Tiene su casilla en el 3D, su tabla de piezas en la hoja técnica (`anilloGeo`, `tablaAnillo`) y un **visor del montaje** en las dos páginas (`anilloVisor`): primero se paran los impares —puertas y ventanas, los más pesados por los vidrios y las aberturas— y ponen la mitad de abajo en cada cruce; después los pares, plenos y más livianos, se levantan afuera y llegan unos centímetros más altos, con la mitad de arriba de su palo por encima de las puntas de los impares, y bajan hasta encastrar (`octogono-7`).
- **El cuarto de domo con policarbonato compacto de 4 mm (`octogono-10`, 15-dic-2026, Mauro: «el aro lo fabrico yo… agarre para los vérins que empujarán desde el toono hacia arriba al cuarto de domo completo»)**: la placa de referencia es la de 4 mm de 1,22 × 2,44 (el proveedor la cotizó por WhatsApp). Es plana, sin curvar: 35 triángulos y 10 piezas chicas hasta el aro salen de 2 placas; juntas de silicona neutra y bagueta cubrejuntas por encima. El aro es un toono chico de láminas finas de eucalipto (lo fabrica CasaYourte) y da el agarre de dos vérins telescópicos manuales con manivela. Cambia sólo texto de `octogono.html` y `octogono-cliente.html` (la fuente es `octogono.js`).
- **La yurta de Ogaraití en el link del cliente (`octogono-8`, 14-dic-2026, Mauro: «que vuelva a aparecer en el link que se comparte al cliente, para la presentación visual, no sólo de un render»)**: `octogono-cliente.html` trae «Lo que ya existe: la yurta de Ogaraití»: **el muro, por partes** (los bocetos de SketchUp del lado, el módulo, la placa, la sección y el vértice, y el piso con las paredes en obra) y una **galería de la estructura del octógono** mientras se armaba y terminada. Las fotos del álbum «Yurta Uruguay» se leen de Cloudinary; los bocetos y las fotos subidas en el chat están en `assets/octogono/`. **Las fotos con terceros no van al sitio** (`armar` las saca y lo comprueba); la de la yurta terminada, con Mauro arriba del techo, sí, con su permiso. (`octogono-9`, mismo día: **galería rápida**: tocar cualquier imagen de esa sección la abre grande, con flechas, teclado y deslizar; dentro del link del cliente, que es un iframe del alto de la página, se abre donde está mirando la persona.) La página del cliente lo explica en «Cómo se cierran los muros arriba»; los módulos se pueden fabricar en el taller y llegar armados o armarse en el lugar.
- **El desborde de la simple, 20 cm (`geo-19`, `calculo-51`, 29-nov-2026, Mauro: «sí, pasá el desborde de la simple a 20 cm»)**: `desb_s` arranca en 0,20. Un cálculo ya guardado conserva el suyo hasta que se cambie el campo.
- **Las telas en plano 2D para el taller (`pieza3d-5`, `calculo-50`, `presupuestos-13`, 28-nov-2026, Mauro: «lo más importante en
  este momento son las telas en un plano 2D desplegado en el piso para la confección en el taller»)**: el 3D de cada tela abre en
  «Plano 2D para el taller» (`svgTela`, sin navegador): la forma que se corta —la lona de una pieza, el círculo con el corte y la
  lengüeta; las capas del techo, el sector con la cuerda de su abertura; las del muro, el rectángulo— con el radio de afuera y
  el del agujero, los ángulos, el borde exterior y la caja que ocupa, y el **despiece en paños** (`panosDe`): tiras de la bobina
  de abajo hacia arriba, pisadas por el solape, cada una numerada con su largo y desde dónde arranca. El ancho de la bobina sale
  del nombre del material («bobina de 50 × 1,42 m»: `anchoDeBobina`; si no, 1,40) y el solape es 4 cm; los dos se cambian ahí.
  «Descargar el plano» baja un SVG en blanco y negro para imprimir. El plano anda aunque el 3D no cargue. Y «Partes» del 3D de
  Medidas lista sólo lo que lleva el modelo: el cuarto de domo y el sobrealto son excluyentes.
- **El anillo del piso, de listones curvados (`geo-16`)**: en lugar del sándwich colado de 50 × 80 (`ap_tipo` 1, el
  de Christine, que sigue siendo el valor por defecto), `ap_tipo` 2 pone **tres vueltas de listón de 40 × 10** —los
  mismos de la cinta del alero—, **curvadas y coladas entre sí**: un anillo de 30 mm de grosor y 40 de alto que
  entra **de canto en una ranura que se talla en los tirantes ANTES de colocar el OSB**, al ras de su borde de
  arriba. **El trei se fija a esas vueltas DESPUÉS de colocar el piso.** Es parecido al anillo periférico, pero con
  listones que se curvan. Va debajo del pie del trei (a su radio medio): ese radio y el ancho de la ranura están
  **sin confirmar**.
- Dos cosas **sin confirmar** (marcadas): el espesor del suelo (50 mm por defecto; 45 es lo comercial) y el
  ancho libre de las aberturas.

## Los sellos de versión

Cada archivo con lógica propia lleva su número, visible en el panel abajo del nombre. **Al
subir una versión nueva hay que subir su sello**, o no hay forma de saber si el teléfono está
sirviendo el archivo nuevo o una copia vieja de la caché.

> **Esta tabla es derivada, no autoridad.** El sello que manda es el que está escrito
> adentro del archivo y a la vista en el panel. Si los dos no coinciden, **la tabla está
> vieja** — se copia a mano y se desactualiza en silencio. Ya pasó: hasta el 2026-09-07
> publicaba cinco de estos siete números desactualizados, y quien la usara para
> diagnosticar iba a concluir exactamente lo contrario de lo que pasaba.

| Archivo | Constante | Valor de esta versión |
|---|---|---|
| `nucleo.js` | `CY.VERSION` | `nucleo-34` |
| `firebase-init.js` | (en el comentario) | `init-4` |
| `sw.js` | `VERSION` | `cy-shell-v131` |
| `admin.html` | `PANEL` | `admin-20` |
| `editar.html` | `EDITOR` | `editar-23` |
| `taller.html` | `SELLO` | `andamio-3` |
| `calculo.html` | `CY.PANEL` | `calculo-58` |
| `capas.js` | `SELLO_CAPAS` | `capas-3` |
| `proyecto-export.js` | `VERSION_EXPORT` | `proyecto-export-2` |
| `calculo-geo.js` | `SELLO_GEO` | `geo-20` |
| `calculo-3d.js` | `SELLO_3D` | `3d-27` |
| `pieza3d.js` | `SELLO_PIEZA3D` | `pieza3d-8` |
| `propuesta.html` | (en el comentario) | `propuesta-12` |
| `carpeta.js` | `VERSION` | `carpeta-1` |
| `cliente.html` | `PAGINA` | `cliente-1` |
| `octogono.js` | (en el comentario) | `octogono-10` |
| `consultas.html` | `CY.PANEL` | `consultas-4` |
| `consultas-ia.js` | `VERSION_CONSULTAS_IA` | `consultas-ia-2` |
| `presupuestos.html` | `CY.PANEL` | `presupuestos-15` |
| `presupuestos.js` | `VERSION_PRESUPUESTOS` | `presupuestos-js-14` |
| `usuarios.html` | `CY.PANEL` | `usuarios-4` |
| `diagnostico.html` | `CY.PANEL` | `diagnostico-8` |
| `idiomas.js` | `SELLO` | `idiomas-5` |
| `traducir.html` | `TRADUCTOR` | `traducir-15` |

*Verificados uno por uno contra los archivos el 2026-09-14, en la tanda del SDK
diferido, que tocó ocho de los diez; `nucleo.js`, `sw.js` y `editar.html` subieron otra vez
ese mismo día, con el taller. El 2026-09-21 subieron `nucleo.js` y `sw.js` con el cuadro de
pedidos — y esta tabla se verificó de nuevo contra los archivos ese día.*

## El SDK no viene puesto

Desde el **2026-09-14**, sello `init-2`. Antes, `firebase-init.js` empezaba con
tres `import` estáticos desde `gstatic.com`, y eso tenía una consecuencia que no
se veía hasta que pasaba: **si el CDN no contestaba, la página quedaba en blanco.**
No una parte rota, no un cartel: blanco, sin un solo mensaje. Un `import` estático
es una dependencia dura — si no baja, el módulo no evalúa, y con él no evalúa
nada de lo que lo importa.

Acá pegaba peor que en un sitio común, porque el panel es una app instalable: el
`sw.js` guarda el cascarón, así que sin señal el HTML, el CSS y el JS abren
perfecto… y la pantalla quedaba igual en blanco, porque lo único que faltaba era
justo lo que nunca se cachea. Parecía que la instalación estaba rota.

Ahora el SDK entra por `import()` **dinámico**, adentro de un `try`, cuando la
pantalla lo pide. Si no llega, el panel **abre y lo dice**, con un botón para
reintentar cuando vuelva la señal.

**Lo que hay que saber para no romperlo.** Lo que exporta `firebase-init.js` son
`let`, no `const` — un `export let` es un *enlace vivo*, así que quien escribió
`doc(db, …)` lo sigue escribiendo igual y ve el valor cuando ya llegó. Pero
**antes de que `cargarFirebase()` resuelva, todos valen `undefined`**: nada que
dependa de Firebase puede correr al nivel superior de un módulo. Por eso cada
pantalla empieza con

```js
if (!await CY.conFirebase(cargarFirebase)) throw new Error("sin SDK");
```

y recién después toca `db` o `auth`. `CY.conFirebase` vive en `nucleo.js` y es
quien pinta el cartel, una sola vez para las cinco pantallas.

`diagnostico.html` lo carga él mismo y trae una prueba nueva —«El SDK de Firebase
baja del CDN»— que es, además, la única forma de ver desde el teléfono si
`gstatic.com` contesta hoy en esa red.

Sale del hallazgo **A2** de la primera auditoría de protocolos: la regla
`general:cdn-diferido` existía y no se cumplía en ninguno de los cuatro sitios.
El panel de datos lo resolvió primero; esto es el mismo patrón traído acá.

Si el panel muestra un número **más alto** que el de esta tabla, la que quedó vieja es la
tabla. Si muestra uno **más bajo**, ese teléfono está sirviendo una copia cacheada: el
botón ↻ del avatar borra las cachés.

## Los bancos de pruebas

```
node pruebas-secciones.mjs
node pruebas-reportes.mjs
node pruebas-andamio.mjs
node pruebas-puertas.mjs
node pruebas-modelos.mjs
node pruebas-calculo.mjs
node pruebas-consultas.mjs
node pruebas-presupuestos.mjs
node pruebas-ofertas.mjs
node pruebas-carpeta.mjs
node pruebas-exportar.mjs
```

Sin npm, sin navegador, sin dependencias: `node` a secas. Son 16 casos sobre el orden y el
apagado de secciones, y **no prueban una copia de la lógica** — extraen el `aplicarSecciones`
real de `index.html` y lo corren contra un DOM de juguete. Cubren los bordes, no el camino
feliz: lista vacía, lista parcial (lo que falta no puede desaparecer), un identificador
guardado que ya no existe en el archivo, las bandas decorativas que viajan con su sección, el
pie que nunca se mueve, y basura en los campos.

Es el patrón que presta Harmonía (`PROTOCOLO-DESARROLLO.md`), y es el primero de CasaYourte.

`pruebas-puertas.mjs` suma 19 casos sobre el **manual del editor** (el «?» de arriba a la
izquierda): que exista, que se llegue desde la orientación, y que cada tema que explica
corresponda a un botón que el editor tiene de verdad. Si se saca un botón y el manual lo sigue
nombrando, falla. Y 20 más sobre **su coherencia**: que cada forma de «Cómo se muestra» la sepa
dibujar el sitio (se corre con un DOM de juguete), que el contador cuente las secciones, y que lo
que se dice en dos lugares —el manual, la bienvenida, la nota del pedido— diga lo mismo. Y 10 más sobre **el aviso de Guardar** cuando otro cambió el documento: extraen
las funciones reales (`estable`, `referencia`, `conflicto`) y las corren contra documentos de
juguete — mismo documento, claves en otro orden, otra persona, la misma desde otra pestaña, y
un cambio de Claude que no toca la fecha.

**El sitio limpio** (27-sep-2026, pedido de Mauro) es una propuesta que vive en el taller y
**no cambia una línea del sitio publicado**, porque cada pieza la elige el DATO y no el
archivo. En `sitio/taller`:

| Dato | Qué hace |
|---|---|
| `secciones` / `ocultas` | la portada queda en portada, la idea, los modelos, las formas de trabajo, la evolución técnica, las obras y el contacto; el resto se apaga (no se borra) |
| `orden.dif_vista = "pestanas"` | lo mismo para las decisiones técnicas, con `dN.s` de rótulo |
| `orden.traj_vista = "pestanas"` | la trayectoria se muestra como un cuadro de pestañas —«evolución técnica»—, con el renglón `sN.yr` como rótulo. Son los mismos bloques; sin el dato, vuelve a su forma de siempre |
| `orden.alb_vista = "obras"` | la portada deja de bajar las tiras de álbumes y pasa sólo la **última obra** (la del año más nuevo que no es `producto`), con «Ver las obras» abajo, y `album.html?taller=1` muestra **una sección por obra**: su pase de fotos automático, su descripción (`alb.obra.<id>`) y «Ver las N fotos, por etapa» |

La página de obras corre el pase sólo en pantalla, se frena con el visor abierto o con Pausa,
arranca quieta si el teléfono pide menos movimiento, y no se desliza con el dedo. Los
álbumes de tipo `producto` —la yurta mongol— no son obras y no aparecen. Las descripciones se
escriben tocándolas en el editor, en **Álbumes**; una vacía no se ve. Y el enlace de la
portada a los álbumes **conserva el taller** (y la vista previa): antes llevaba del taller al
álbum publicado.

Las tres vistas se cambian **desde el editor**, en el Taller: **Secciones → Cómo se muestra**,
con un toque, y se guardan con Guardar como todo lo demás. Llevarlo al sitio es el acto de
siempre, «Al sitio»: los datos viajan con el documento.

**El ícono en Google** son `favicon.ico` (16, 32 y 48 px) y `favicon.png` (192 px), en la raíz,
declarados en `index.html` y `album.html`. Salen de `icono-512.png` recortado para que el aro
ocupe casi todo el cuadrado; NO de `assets/logo.png`, que es blanco sobre transparente y en un
resultado con fondo claro no se ve. El nombre «CasaYourte» en los resultados lo da el bloque
`WebSite` de datos estructurados de la portada.

`pruebas-modelos.mjs` son 119 casos sobre el cuadro de modelos, la medida del sitio y el
**sitio limpio** (sección 16, de abajo).
Existe por cuatro errores del 24-sep-2026 que tienen todos la misma forma: **no rompen nada
visible**. Los rombos del fondo se dibujaban estirados —×8 en un monitor— y aparecían igual;
`.hero-body` medía 244 px con un título de 118 px adentro y empujaba el encabezado a 1256 px;
un `aspect-ratio` con `min-height` hacía que la foto de portada recalculara su ANCHO y sacaba
barra horizontal en un teléfono; y un `data-i` puesto en el botón de una pestaña hacía que
`paint()` borrara el `<small>` de adentro. Ninguno tira un error en la consola. El banco se
probó al revés —volviendo a meter cada error, de a uno— y cada uno falla en la prueba que le
corresponde.

`pruebas-reportes.mjs` son 62 casos sobre los dos modos de la hoja de reportes, con el mismo
criterio: extrae el `MODOS_REPORTE` real de `nucleo.js` y lo corre. Lo que de verdad cuida es
que **una falla y un pedido no terminen escribiendo el mismo campo** — un error que no rompe
nada visible y que sólo se descubre meses después, leyendo un pedido que dice tener
«gravedad: molesta». También comprueba que el sello de `nucleo.js` subió y que la `VERSION`
del `sw.js` lo acompañó, que es lo único que hace que un cambio llegue a un teléfono.

**Los dos se corren antes de subir.**

## Al subir código

**Si cambia cualquier archivo de la lista `SHELL` de `sw.js`, hay que subir también la
`VERSION` que está arriba en ese archivo.** Si no, un teléfono que ya instaló la app puede
seguir sirviendo una mezcla de archivos viejos y nuevos.

**Y si cambia `admin.html` o `editar.html`, subir su sello:** la constante `PANEL` en el
primero, `EDITOR` en el segundo. Ese número se muestra en la interfaz y se firma en el JSON
exportado. Es la única forma de saber, mirando, si el archivo que corre es el nuevo o una
copia vieja de la caché.

Si algo se comporta raro sin motivo, **lo primero es el sello**, no la configuración.
El botón ↻ del panel borra las cachés y recarga.

---

## Idiomas

Español, francés, inglés y portugués, los cuatro públicos desde `idiomas-4`
(19-oct-2026, pedido de Mauro: «el pasaje del taller a la página pública, con la
traducción coherente en cuatro idiomas»; el portugués lo eligió él). El botón de idioma
cambia el texto y también la dirección:

```
https://casayourte.com/            español
https://casayourte.com/?lang=fr    francés
https://casayourte.com/?lang=en    inglés
https://casayourte.com/?lang=pt    portugués (de Brasil)
```

Esas direcciones son las que conviene compartir con cada cliente: sin ellas, para un
buscador la versión en otro idioma no existe. El portugués también se deduce solo por la
zona horaria de Brasil, como el francés por la de Francia.

**Tres cosas que se arreglaron al pasar a cuatro, para que no vuelvan:**

- `index.html` aplicaba de la base sólo `["es", "fr"]`, escrito a mano: **el inglés
  publicado nunca se mostró**. Ahora recorre `CY_IDIOMAS.ids()`.
- Los rótulos de la interfaz (`ui.*` de `index.html`, los de `album.html` y los nombres de
  las 16 etapas) no viven en la base: estaban en dos idiomas, y una página en portugués
  decía «Leer más». Ahora están en los cuatro, y `pruebas-puertas.mjs` falla si a un idioma
  del catálogo le falta uno.
- En lo publicado, el botón «Ver el detalle» de las líneas de trabajo **no se muestra**: las
  páginas de detalle (el andamio, `taller.html`) viven sólo en el taller y están vacías, y un
  botón gris que no lleva a ningún lado es una promesa rota. En el taller sigue, con su
  destino. Hacerlas públicas es una decisión pendiente.

**En el editor se edita el idioma que se está viendo.** Para cambiar el francés hay que
pasar a FR primero.

### Para los buscadores (`idiomas-5`, 19-oct-2026)

Pedido de Mauro: «fácil de encontrar para quien busque un proyecto así en Francia,
Bélgica, Brasil, Argentina o Uruguay». Tres arreglos, y dos de ellos eran errores que
sacaban versiones enteras de Google sin que se viera nada:

- **Un buscador ve el idioma de la DIRECCIÓN, nunca uno deducido.** Google rastrea con el
  navegador en inglés: desde que el inglés es público, `/` —la dirección del castellano— le
  salía en inglés, y el castellano no tenía cómo entrar. `CY_IDIOMAS.esRobot()` lo
  reconoce por el agente (Google, Bing, las vistas previas de WhatsApp y Facebook) y
  `inicial()` le da el de `?lang=`, o el castellano. Las personas siguen con la deducción.
- **Cada idioma es canónico de sí mismo.** El `<link rel="canonical">` escrito decía «la de
  verdad es `/`» también desde `?lang=fr`: Google descartaba la francesa como copia. Ahora
  no está escrito en el HTML —un canonical escrito y otro puesto por JS se contradicen— y
  lo pone `CY_IDIOMAS.pintarCabeza()`, con el título, la descripción y la vista previa del
  idioma, desde `CABEZA` de `index.html` y de `album.html`. Cada uno con la palabra que se
  busca en su país: **yurta** (Uruguay, Argentina), **yourte** (Francia, Bélgica),
  **yurt** (Brasil y en inglés). Hasta 60 caracteres el título y 160 la descripción.
- **Los países, declarados.** Además de `es`, `fr`, `en` y `pt`, el `hreflang` lleva
  `es-UY`, `es-AR`, `fr-FR`, `fr-BE` y `pt-BR`, apuntando a la dirección de su idioma —en el
  HTML, en el catálogo (`regiones`) y en `sitemap.xml`—, y los datos estructurados nombran
  los cinco países con su código.

`pruebas-puertas.mjs` lo comprueba con un Googlebot y una persona de mentira.

**Search Console, verificado por archivo** (19-oct-2026): `googledcd58c0da40c5605.html`
en la raíz es la prueba de que el sitio es nuestro, como propiedad «Prefijo de la URL»
`https://casayourte.com/`. **No se borra**: Google lo relee y, sin él, deja de mostrar los
datos del sitio. No es un secreto (Google lo pide público).

**Lo que no se puede hacer desde el código, y es lo que más pesa:** dar de alta el sitio
en **Google Search Console** y en **Bing Webmaster Tools** (Bing lo importa de Search
Console) y mandarles `https://casayourte.com/sitemap.xml`. Lo hace el titular de la
cuenta; sin eso Google llega solo, pero tarde y sin decir qué no pudo leer.

---

## Para trabajar

| Dirección | Qué hace |
|---|---|
| `?dev=1` | botón para borrar cachés y recargar limpio |
| `?borrador=1` | muestra el borrador de la base, sin publicar, con aviso arriba |
| `?lang=fr` | abre en francés |

---

## No subir acá

**Los cálculos, costos, márgenes, tarifas y proveedores no van a este repositorio, que es
público.** Van fuera de git. Ni siquiera sirve borrarlos después: quedan en el
historial. De quién es cada cuenta va a las fichas del panel (`fichas/`).

Lo mismo la documentación interna del proyecto (`CASAYOURTE-DOCUMENTACION.md`).

Los `.md` de este repositorio se sirven en texto plano a cualquiera que sepa la dirección.

---

## Configuración

Ver `GUIA-ANDROID.md`: GitHub Pages, el dominio, Firebase y Cloudinary, paso a paso desde
el celular.
