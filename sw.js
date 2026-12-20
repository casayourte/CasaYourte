// ═══════════════════════════════════════════════════════════
//  CASAYOURTE — service worker
//
//  Estrategia: RED PRIMERO para todo el mismo origen, con la caché
//  como respaldo sin señal.
//
//  Por qué red primero y no caché primero para los archivos: con HTML
//  red-primero y JS caché-primero, un despliegue mezcla página nueva
//  con módulos viejos y rompe en silencio. Este sitio publica directo
//  desde la raíz de main, sin etapa intermedia, así que el desfase es
//  cuestión de minutos. Red primero en todo el mismo origen lo elimina;
//  sin señal la caché responde igual.
//
//  Los DATOS no pasan por acá: van por la caché persistente de
//  Firestore. Cloudinary y gstatic siguen su camino normal.
//
//  Al cambiar cualquier archivo del SHELL: subir la VERSION. No es un
//  trámite — al activarse, 'activate' borra todas las cachés que no
//  sean esta, y es la única forma segura de que un teléfono deje de
//  servir una mezcla de archivos viejos y nuevos.
// ═══════════════════════════════════════════════════════════

// v1 (10-ago-2026) — nace el panel instalable.
// v2 (10-ago-2026) — el video del sitio dejó de reproducirse. Causa: los
//   reproductores piden el archivo por trozos (cabecera 'Range') y el
//   servidor contesta 206 Partial Content. Guardar eso en la caché rompe
//   la reproducción, y 'cache.put' con un 206 además lanza excepción.
//   Ahora: las peticiones con Range y el video NO pasan por el service
//   worker, y sólo se guarda una respuesta si su estado es 200.
// v3 (10-ago-2026) — cambió admin.html (recargar y comparar, álbum público).
// v4 (11-ago-2026) — dominio propio casayourte.com, y cambió admin.html.
// v5 (11-ago-2026) — editar.html, el editor sobre la página real.
// v6 (11-ago-2026) — el borrador se MEZCLA con el archivo, no lo reemplaza.
// v7 (11-ago-2026) — sellos de versión visibles y firma en el JSON exportado.
// v8 (14-ago-2026) — estilos.css, usuarios.html y calculo.html; navegación común.
// v9 (16-ago-2026) — contenido.html y diagnostico.html salen de admin.html.
// v10 (16-ago-2026) — estilos.css recupera las clases que se habían perdido.
// v11 (16-ago-2026) — cálculos por cliente, láminas de referencia, y la edición
//   del sitio queda sólo en editar.html: contenido.html se retira.
// v12 (16-ago-2026) — las dos capas del techo se calculan separadas.
// v13 (16-ago-2026) — la apertura de la base sale de la condición de paralelismo.
// v14 (16-ago-2026) — el ancho del montante se deriva del espesor del trei.
// v19 (18-ago-2026) — el sitio lee Firestore: se retira el borrador y la exportación.
// v20 (18-ago-2026) — el álbum público respeta el tilde de cada foto.
// v21 (18-ago-2026) — las categorías de cada álbum se editan desde el panel.
// v22 (18-ago-2026) — en la grilla, el tacho reemplaza al lápiz.
// v23 (18-ago-2026) — la lista de categorías se dibuja: 'div div' se comía las filas.
// v24 (19-ago-2026) — selección múltiple en la grilla: mostrar, mover y quitar.
// v35 (8-sep-2026) — traducir.html: el español y sus idiomas, en el mismo
//   acto. La exportación lleva lo que dicen HOY los demás idiomas y una
//   sola respuesta puede traer el español y todas sus traducciones. Y una
//   traducción que no cambia se puede CONFIRMAR contra el español nuevo
//   sin reescribirla. Antes, corregir el español en la vuelta de un idioma
//   dejaba los otros diciendo el texto viejo sin que nada avisara.
// v34 (8-sep-2026) — entra el inglés al catálogo, en preparación: existe
//   para el panel y para traducir, y no aparece en el sitio hasta que
//   tenga textos. Los hreflang salen del catálogo. Y el diagnóstico suma
//   el bloque de idiomas que la cabecera de idiomas.js prometía y no
//   existía: compara catálogo, respaldo y lo publicado.
// v33 (8-sep-2026) — editar.html saca los idiomas del catálogo: los chips
//   se dibujan solos, el ?lang= lo arma idiomas.js, y no queda ningún
//   ['es','fr'] escrito a mano. Y entra idiomas.js al SHELL: traducir.html
//   depende de él desde la v29 y no estaba en esta lista.
// v32 (8-sep-2026) — traducir.html: los nombres de las categorías de álbum
//   van en minúscula, y la pantalla avisa sola cuál se salió de la regla,
//   en los dos idiomas. Y el resumen del paso 4 decía «francés» escrito a
//   mano: con otro idioma destino mentía.
// v31 (8-sep-2026) — traducir.html: «al día» pasa a significar «hay con qué
//   comprobarlo». Nace el estado «sin registro» —hay traducción y nada dice
//   con qué español se hizo, que es el caso de casi todos los álbumes— y
//   «Dar por al día» pregunta por esas aparte y ya no pisa las advertencias
//   de «el español cambió». Ver README, ««Al día» tenía que significar algo».
// v30 (8-sep-2026) — traducir.html: quedaba una referencia suelta a `fr` que
//   rompía la pantalla al calcular los avisos. Ver README, «Cómo se verificó».
// v29 (8-sep-2026) — traducir.html pasa a N idiomas: se traduce a uno por
//   vez, elegido en una fila que solo aparece cuando hay más de uno. Con
//   español y francés la pantalla se ve y se comporta igual que antes.
// v28 (8-sep-2026) — cambió diagnostico.html: el informe copiable pasa al
//   final (como el de Rematetaller), y suma la prueba que compara la VERSION
//   que declara este archivo contra la caché que se está sirviendo. Si no
//   coinciden, el teléfono está mezclando archivos viejos y nuevos.
// v27 (8-sep-2026) — diagnostico.html deja de depender de lo que
//   diagnostica: carga firebase-init y nucleo con import() aparte, no usa
//   CY.arrancar (que redirigía a admin.html en los cuatro casos que uno
//   viene a averiguar), lleva estilos propios y aísla cada prueba. Corrige
//   además un ReferenceError en la prueba 1 que, sin aislamiento, dejaba sin
//   correr TODAS las siguientes desde que la página existe.
// v26 (8-sep-2026) — cambió diagnostico.html: suma las pruebas de
//   negativas (que lo prohibido esté prohibido). Ver PROTOCOLO-DESARROLLO.md
//   §11.3 en el repositorio `datos`.
// v25 (21-ago-2026) — entra traducir.html; editar.html mueve, agrega y quita
//   bloques del sitio; nucleo.js suma la pantalla al menú; usuarios.html deja
//   de prometer que desactivar impide entrar; traducir.html avisa cuando el
//   español cambió después de traducirse; el núcleo, admin.html, album.html e
//   index.html reconocen secuencias GIF y videos cortos, con límites;
//   traducir.html se vuelve una revisión editorial: baja el sitio entero con
//   su estructura, corrige español y francés a la vez, y recibe un informe;
//   la tabla de referencias pierde la columna de precios; la confirmación de
//   escritura deja de depender del confirm() del navegador; el botón de
//   aplicar se duplica arriba y se escucha por delegación; el sitio elige
//   solo el idioma y recuerda lo que la persona elija; entran robots.txt y
//   sitemap.xml, y las imágenes del index dejan de tener alt vacío; el
//   registro de traducción se guarda codificado (Firestore rechaza arrays
//   dentro de arrays, y la tabla de referencias es exactamente eso); la
//   portada ordena las fotos del álbum igual que el panel.
// v72 (1-nov-2026) — calculo-12: la percha radial es de la madera de los triángulos.
// v73 (1-nov-2026) — calculo-13 + calculo-3d.js (3d-1): la estructura en 3D.
// v74 (1-nov-2026) — calculo-14 + 3d-2: el 3D en la pestaña de las medidas, por partes.
// v75 (1-nov-2026) — calculo-15 + 3d-3: los triángulos sin travesaños.
// v76 (1-nov-2026) — calculo-16 + 3d-4: cuatro Λ equidistantes en cada triángulo.
// v77 (2-nov-2026) — calculo-17 + 3d-5 + geo-3: las capas, los montantes, las aberturas.
// v78 (2-nov-2026) — calculo-18 + 3d-6 + geo-4: el toono por anillos y el domo; la lona entera.
// v79 (2-nov-2026) — calculo-19 + 3d-7: el domo, un tercio y hasta el borde del anillo tapa; la ranura.
// v80 (2-nov-2026) — calculo-20 + 3d-8: la tapa aislante del toono, con bisagra y manivela.
// v81 (2-nov-2026) — calculo-21 + 3d-9: las sogas por las aristas del triángulo; la cara vista adentro.
// v82 (2-nov-2026) — calculo-22 + 3d-10: las sogas escondidas detrás de la tela, un orificio por enganche.
// v101 (18-nov-2026) — calculo-34 + geo-14 + 3d-17: el chasis del vano (suelo tallado en arco, montantes
//   con los cantos al ángulo, cabezal, tapas interiores y exteriores con ranura), en el cálculo y el 3D.
// v100 (17-nov-2026) — calculo-33: el trei de 40 × 20 como mínimo, cepillado (los casos traían 16).
// v99 (17-nov-2026) — geo-13 + 3d-16 + presupuestos-js-3: el sobrealto pieza por pieza en la lista
//   de materiales (estructura, marcos, vidrios, capas del techito, herrajes) y el rubro «vidrios».
// v98 (17-nov-2026) — calculo-32: «Links para clientes» en la lista de Cálculos (copiar, ver,
//   +30 días, desactivar, pasar a un cálculo).
// v97 (17-nov-2026) — calculo-31 + geo-12: el desborde de la simple (10 cm), el cable en la punta
//   de la percha y la lista de materiales sin precios (también en propuesta-4, fuera del SHELL).
// v96 (17-nov-2026) — calculo-30 + 3d-15 + geo-11: «piso» en vez de «plancher»; el OSB opaco;
//   del sobrealto se abren sólo dos ventanas opuestas; lo que no corresponde queda deshabilitado.
// v95 (17-nov-2026) — calculo-29: el lugar de abajo es el alto medido de la barra de guardar
//   (tapaba «Crear el link» en el teléfono).
// v94 (17-nov-2026) — calculo-28 + 3d-14 + geo-10: los vanos (puertas y ventanas se compran
//   hechas): piso que drena, dos montantes de 40 mm parados en él y sus tapas interior y exterior.
// v93 (17-nov-2026) — calculo-27 + 3d-13 + geo-9: ventanas en el muro (n_vt) y el resumen de
//   materiales; propuesta-2 (fuera del SHELL) muestra el resumen y cada componente del 3D.
// v92 (17-nov-2026) — calculo-26 + geo-8: el piso en dos opciones (doble con la aislación del
//   alto del tirante, o simple sin aislación); sale la doble sin aislación de la v91.
// v91 (17-nov-2026) — calculo-25 + geo-7: el piso en tres opciones (doble con aislación, doble
//   sin aislación, simple de una capa).
// v90 (17-nov-2026) — calculo-24 + 3d-12 + geo-6: en la simple, la escuadra es metálica (por
//   fuera del trei, del bulón del último agujero, doblada al ángulo del techo, tornillo 6×40);
//   el borde lo toma un cable de acero o, a elección, el anillo; el piso de una o dos capas.
// v89 (17-nov-2026) — calculo-23 + 3d-11 + geo-5: la yurta simple (una percha por cruce del
//   trei, con su escuadra) y el toono en sobrealto con ventanas; las cintas y las perchas
//   radiales color madera; sin las sogas de la tapa; la pestaña «Para el cliente» arma el
//   link `propuesta.html?p=<token>` (entregas/). propuesta.html NO entra al SHELL: se lee fresca.
// v86 (4-nov-2026) — presupuestos-3 / presupuestos-js-2: las últimas respuestas de los
//   proveedores arriba de la página, marcadas «nuevo» por persona (vistoPor), y la
//   ficha del proveedor con lo que sabemos (catálogo, contacto, horario).
// v85 (3-nov-2026) — presupuestos-2: catálogos, fotos y capturas de cada pedido
//   (presupuesto_pedidos/<id>/adjuntos/) y el canal de cada renglón del hilo.
// v84 (3-nov-2026) — presupuestos-1: entran presupuestos.html y presupuestos.js
//   (presupuestos y proveedores, permiso 'presupuestos').
// v83 (2-nov-2026) — consultas-4: «Desde una captura», la IA (Gemini, por claude-proxy)
//   transcribe la conversación de WhatsApp; entra consultas-ia.js al SHELL.
//
// Dos cosas de este registro, para que no confundan a quien lo lea:
//   · faltan v15 a v18. Esas versiones se publicaron y no se anotaron acá.
//     No se inventan: quedan como hueco a la vista.
//   · había una segunda entrada 'v3' al final de la lista, fuera de orden,
//     que repetía y contradecía a la de arriba. Se retiró en la v25.
// v102 (18-nov-2026) — calculo-35 + geo-15 + 3d-18: la ventana llega al tope del muro (Mauro): sus montantes
//   y tapas exteriores, de piso a tope como los de la puerta; el suelo suspendido a la altura del antepecho
//   (alféizar con sus dos cajas) y el cabezal arriba, igual al de la puerta. Sin dintel ni «alto de la ventana».
// v103 (18-nov-2026) — calculo-36 + geo-16 + 3d-19 + propuesta-7: el anillo del piso de listones curvados (Mauro):
//   tres vueltas de 40 × 10 colados, de canto, en una ranura de los tirantes; el trei se fija a ellas después del OSB.
// v104 (25-nov-2026) — calculo-37 + capas-1 + presupuestos-4 + presupuestos-js-4 (Mauro): la pestaña «Capas» de
//   Cálculos (las capas del muro y del techo y los criterios que las deciden, capas.js) y en Presupuestos el COSTO DE
//   MATERIALES por sección, con lo cotizado o su referencia, lo que falta resaltado, y el real (BRL) como moneda.
// v105 (25-nov-2026) — presupuestos-5 + presupuestos-js-5: los opcionales de una obra, aparte y sin sumar;
//   calculo-38: la lista de Cálculos muestra los presupuestos de obra (costo de materiales, lo que falta, opcionales).
// v106 (26-nov-2026) — calculo-39 + presupuestos-6: si llega un presupuestos.js viejo de la caché, se pide recargar
//   en vez de romper («Cannot read properties of undefined (reading 'map')» en la lista de Cálculos).
// v107 (26-nov-2026) — calculo-40 + 3d-20 + capas-2 (Mauro): con el sobrealto no va la tapa aislante del toono (ni su
//   manivela, que quedaba flotando en una puerta: ahora va en el medio del primer arco libre); «Lona del techo» en
//   paños, sin la banda ni el cordón en zigzag del cierre en cono.
// v108 (26-nov-2026) — calculo-41 + propuesta-8: el 3D arranca con todas las capas prendidas (Mauro).
// v109 (27-nov-2026) — geo-17 + 3d-21 + pieza3d-1 + presupuestos-7 + presupuestos-js-6 (Mauro): la pestaña Materiales junta las
//   ofertas de cada material (sin pestaña Comparar) y un botón 3D abre la pieza con sus medidas; las telas, también desplegadas
//   en el piso para el taller. Entra pieza3d.js.
// v110 (28-nov-2026) — 3d-22 + pieza3d-2 + presupuestos-8 + presupuestos-js-7 (Mauro): cada material, SU dibujo (las piezas
//   llevan su `sub`: tapas interiores y exteriores, montantes de vano y sueltos, el sobrealto pieza por pieza); la pieza sale
//   del nombre sin confundirse con lo de entre paréntesis ni con la tornillería, o se elige a mano; la lista, una fila corta
//   que se despliega; volver del 3D deja el material a la vista; el cálculo de la obra no se cambia desde Presupuestos.
// v111 (28-nov-2026) — presupuestos-9 + presupuestos-js-8 + calculo-42 (Mauro): en Materiales, «Mostrar siempre el proveedor»,
//   el filtro por proveedor y, con más de uno, «Usar en el presupuesto» (el elegido manda en el costo); comentarios en cada
//   material y cada proveedor; lo que se mudó de id (`reemplazadoPor`) no se muestra y su dirección lleva a la nueva.
// v112 (28-nov-2026) — calculo-43 + presupuestos-10 + presupuestos-js-9 (+ propuesta-9, fuera del SHELL) (Mauro): Cálculos es la
//   lista de PROYECTOS (cada uno con su obra y sus pedidos; lo archivado, las pruebas, aparte; lo suelto, en «Para ordenar»); la
//   pestaña «Links»: el del cliente con las partes y el total en materiales y mano de obra, y uno de seguimiento para otro
//   constructor. Hay que publicar REGLAS.txt (entregas suma tipo, partes, desglose y obra).
// v113 (28-nov-2026) — geo-18 + 3d-23 + calculo-44 + pieza3d-3 + presupuestos-js-10 (+ propuesta-10) (Mauro): el anillo periférico
//   EN CINTAS abulonadas al trei (de arranque, simple y doble; reemplaza al cable), con su despiece de taller vuelta por vuelta.
// v114 (28-nov-2026) — calculo-45 + presupuestos-11 + presupuestos-js-11 (Mauro): las VARIANTES de un proyecto (un proyecto: doble techo y
//   simple), cada una con sus medidas, sus links y su propia lista de materiales, armada a partir de la principal.
// v115 (28-nov-2026) — calculo-46 (Mauro): en el teléfono la fila de casos de Medidas ensanchaba la página y la barra de guardar
//   (y el menú de abajo) se salían de la pantalla; las filas de botones bajan de renglón.
// v116 (28-nov-2026) — calculo-47 + presupuestos-12 + presupuestos-js-12 (Mauro): la lista de materiales se actualiza sola al guardar
//   el cálculo, salvo los materiales que están en un pedido ya mandado: ésos quedan avisados en Presupuestos y en Cálculos.
// v117 (28-nov-2026) — calculo-48 (Mauro: «no veo la pestaña»): la pestaña Materiales en el proyecto de Cálculos, con el 3D de cada pieza.
// v118 (28-nov-2026) — calculo-49 (Mauro): el lugar de abajo para la barra de guardar no lo pisa más «body.con-barra» de estilos.css.
// v119 (28-nov-2026) — 3d-24 + pieza3d-4 (Mauro: «las cotas en la madera»): «Una pieza, con cotas», la primera vista del 3D de cada
//   material de madera: una pieza tipo sola en el piso con sus líneas de cota y rótulos del mismo tamaño en la pantalla.
// v120 (28-nov-2026) — pieza3d-5 + calculo-50 + presupuestos-13 (Mauro: «lo más importante son las telas en un plano 2D desplegado
//   para la confección»): cada tela abre en su plano 2D, con cotas de trazado y despiece en paños según la bobina; se descarga.
//   «Partes» del 3D lista sólo lo que tiene el modelo (domo o sobrealto, no los dos).
// v121 (28-nov-2026) — 3d-25 + pieza3d-6 (Mauro: «para piezas que tienen diferentes tamaños, un dibujo con las dimensiones y cotas
//   para cada tamaño»): «Una pieza, con cotas» dibuja una pieza por cada tamaño distinto (vigas y tirantes de distinto largo,
//   montantes, tapas, pisos de abertura), cada una con cuántas hay de cada uno.
// v122 (28-nov-2026) — 3d-26 + pieza3d-7 (Mauro: «dame una lámina 2D por tamaño»): la vista «Láminas 2D por tamaño» de cada material: por
//   cada tamaño distinto, su lámina con el largo y la sección acotados (a escala), para descargar en blanco y negro, una o todas juntas.
// v125 (13-dic-2026) — presupuestos-14 + presupuestos-js-13 (Mauro: «la interfaz para modificar y cargar estas informaciones…
//   manualmente»): materiales, obra (con sus enlaces) y pedidos se cargan y corrigen a mano; el aporte de CasaYourte va aparte.
// v126 (13-dic-2026) — calculo-53 + carpeta.js (carpeta-1) + init-4 (Mauro: «igual que el presupuesto de [otra clienta]» y «la carpeta
//   del cliente… protegida bajo clave»): la yurta octogonal en Cálculos y la pestaña «Carpeta» (acuerdos, documentos, pagos y
//   el documento del acuerdo). Entra carpeta.js al SHELL; octogono*.html, octogono.js y cliente.html quedan afuera (como propuesta).
// v127 (14-dic-2026) — calculo-54 + presupuestos-15 + presupuestos-js-14 (Mauro, por la lona de Ogaraití: «tiene que estar
//   sumado en el presupuesto como material usado»): el aporte de CasaYourte SUMA a lo que se cobra en materiales (por moneda).
//   Fuera del SHELL, octogono.js?v=2: sin el anillo «tieback» (era el Tyvek, del dictado), la tela del muro sube hasta arriba
//   del muro y el Tyvek se cierra encima; la cinta del borde, dos vueltas de listón de eucalipto de 40 × 10.
// v128 (15-dic-2026) — calculo-55: en Materiales, el «Estimativo interno» de la obra (no lo ve el cliente).
// v129 (15-dic-2026) — calculo-56: el estimativo interno admite renglones con el IVA sin aclarar.
// v130 (15-dic-2026) — calculo-57 + proyecto-export-1 (Mauro, por la octoyurta): «Exportar proyecto» (un .zip con el cálculo, las obras, los
//   pedidos, los proveedores, los diseños y una guía para otro chat) y «Cargar la respuesta de otro chat» (una intervención que se revisa,
//   se marca y se aplica con la sesión de quien la aplica). Entra proyecto-export.js al SHELL.
// v134 (20-dic-2026) — calculo-61 + cliente-3: «Ver como el cliente» en la pestaña Carpeta; quien tiene 'calculo' abre la carpeta
//   del cliente con su usuario del panel (Mauro: «déjame el acceso para que yo también pueda verlo con mi usuario»).
// v133 (19-dic-2026) — calculo-60 + carpeta-2 + cliente-2 + octogono-12 (Mauro: «la visión del cliente simple, clara, con un
//   botón para descargar un PDF… una parte en la que vamos ingresando los materiales que pagamos… las modificaciones marcadas»):
//   presupuesto por partes, lo invertido y las modificaciones en la carpeta; la hoja del octógono filtrada por #ver/#pz.
// v132 (19-dic-2026) — calculo-59: en el octógono, cada material de la lista abre su pieza con cotas (octogono.html#pieza=<id>, fuera
//   del SHELL, octogono.js?v=11: tornillería en 5 × 40 / Torx 6 × 120 / Torx 6 × 200, «Piezas con cotas», el toono de sección rectangular).
// v131 (15-dic-2026) — calculo-58 + proyecto-export-2 (Mauro): el .zip lleva todos los precios de los proveedores (tabla aparte, también en csv) y la respuesta
//   del otro chat puede cargar un presupuesto nuevo de un material (`cotizacion.cargar`, con proveedor nuevo si hace falta) y dejar «pendientes» a mano.
// v135 (20-dic-2026) — calculo.html (calculo-62: PIEZAS_OCT con «pue» y «rep_an»). Fuera del SHELL, octogono.js?v=12
//   (los renders al día: anillo de eucalipto + repisa, muro OSB/PET/Tyvek + revestimiento, puertas hacia adentro, vidrios opcionales)
//   y cliente.html (cliente-4: «Nuestra parte» vuelve a mostrar esas secciones).
// v136 (20-dic-2026) — entra codigo.js (codigo-1): Cálculos y Presupuestos traen el código del cálculo de la base
//   (codigo/, REGLAS v16), con el archivo del sitio de respaldo mientras dura la mudanza al repo privado.
//   calculo.html → calculo-62 (mismo sello, ahora con COD), presupuestos.html → presupuestos-16.
// v137 (20-dic-2026) — salen del SHELL (y del repo) calculo-geo.js, calculo-3d.js y pieza3d.js: el código del cálculo
//   vive en el repo privado y la base (codigo/, codigo-2). octogono.js también salió (estaba fuera del SHELL).
// v138 (20-dic-2026) — carpeta.js (carpeta-3: el resumen de una página, resumenHtml) y calculo.html (calculo-63); fuera del SHELL, cliente.html (cliente-5).
// v139 (20-dic-2026) — carpeta.js (carpeta-4: la carátula por partes reemplaza al resumen renglón por renglón) y calculo.html (calculo-64); cliente.html (cliente-6).
// v140 (20-dic-2026) — carpeta.js (carpeta-5: carátula de una A4, detalleParteHtml, listas pegadas a un párrafo); cliente.html (cliente-7, fuera del SHELL).
// v141 (20-dic-2026) — firebase-init.js (init-5: entrarConGoogle); fuera del SHELL, cliente.html (cliente-9: «Entrar con Google»).
// v142 (20-dic-2026) — sólo comentarios: fuera los nombres de clientes (privacidad).
const VERSION = 'cy-shell-v142';

// v69 · 29-oct-2026 · `nucleo.js` (nucleo-32, general:C7): CY.explicar usa la tabla
//   común de `errores.js` del panel (datos) y le suma sus dos causas propias.

// v68 · 29-oct-2026 · `nucleo.js` (nucleo-31, general:C7): leer la respuesta de
//   CallMeBot deja de ser una copia: pide `callmebot.js` del panel (datos).

// v67 · 29-oct-2026 · `nucleo.js` (nucleo-30, general:C7): el ojo 👁 deja de ser una
//   copia: lo pide de `ojos.js` del panel (datos), la única copia de los cinco sitios.

// v64 · 27-oct-2026 · entra `consultas.html` (las consultas de clientes y su
//   conversación) y `nucleo.js` (nucleo-29) suma su permiso y su lugar en «Más».

// v39 (14-sep-2026) — entra el TALLER: index.html lee sitio/taller con
//   ?taller=1 y sabe mover y apagar secciones (contrato CY_SITIO v2);
//   editar.html (editar-9) suma el chip «En vivo | Taller». Va encima de la
//   v38, de la misma fecha: dos tandas seguidas tocando el SHELL.
//
//   v63 · 19-oct-2026 · `idiomas.js` (idiomas-5): para los buscadores. Un
//     robot ve el idioma de la dirección (no el deducido: Google rastrea en
//     inglés y veía `/` en inglés), cada idioma pone su título, descripción y
//     canonical (pintarCabeza), y hreflang por país (es-UY, es-AR, fr-FR,
//     fr-BE, pt-BR). Los `?v=3` que lo piden.
//   v62 · 19-oct-2026 · `idiomas.js` (idiomas-4): cuatro idiomas públicos —
//     es, fr, en y pt—, y los `?v=2` que lo piden en editar, traducir y
//     diagnóstico. `index.html` y `album.html` cambian también (aplican todos
//     los idiomas de la base, rótulos en en/pt), pero no están en el SHELL.
//   v61 · 11-oct-2026 · `nucleo.js` (nucleo-28): el ojo 👁 en cada contraseña,
//     para verla mientras se tipea (ojosEnClaves, igual en los cinco sitios).
//   v60 · 9-oct-2026 · `nucleo.js` (nucleo-27): «Mis avisos» lleva a la guía
//     de la Pizarra, la app de los avisos (tiempos:V10).
//   v58 · 30-sep-2026 · `nucleo.js` (nucleo-25): «Mis avisos por WhatsApp» en
//     el menú de la cuenta, para que Claude le escriba a quien lo pida.
//   v57 · 27-sep-2026 · `editar.html` (editar-23): «Secciones → Cómo se
//     muestra» cambia las vistas del sitio limpio con un toque; el contador
//     cuenta por fin las secciones (sin eso, mover o apagar una dejaba
//     Guardar apagado); y el manual se revisó entero contra el editor.
//   v56 · 27-sep-2026 · `editar.html` (editar-22): el sitio limpio. Deja
//     escribir la descripción de cada obra en la página de álbumes, rehace la
//     tira cuando se mueve un paso de la evolución en pestañas, y el manual
//     suma los dos temas. `index.html` y `album.html` cambian también, pero
//     no están en el SHELL.
//   v55 · 27-sep-2026 · `editar.html`: quitar un bloque dura — la unión con
//   el archivo ya no vuelve a sumar los que se quitaron a propósito.
//
//   v54 · 27-sep-2026 · `editar.html`: Guardar avisa si alguien más cambió el
//   documento mientras el editor estaba abierto.
//
//   v53 · 27-sep-2026 · `editar.html`: el manual del editor, con el «?» arriba.
//
//   v52 · 27-sep-2026 · `editar.html`: el botón «Vista previa», que abre el
//   taller como lo vería el público.
//
//   v51 · 27-sep-2026 · `editar.html`: la semilla de la comparación entre
//   modelos, y las claves `pg.*` se pueden escribir desde cualquier página,
//   porque el cuadro de líneas del sitio muestra las mismas.
//
//   v50 · 26-sep-2026 · `editar.html`: el cuadro de modelos no aparecía en el
//   editor (se decidía con la página vacía) y mudar un bloque podía pisar uno
//   recién escrito (el hueco se contaba con la vista y no con lo editado).
//
//   v49 · 24-sep-2026 · el andamio del taller se puede nombrar, ordenar,
//   repartir y enlazar. `editar.html` suma la hoja de páginas, la mudanza de
//   un bloque de una página a otra y los botones de enlace — y la excepción
//   que deja nacer una clave `pg.*` al escribirla: sin ella el andamio
//   estaba entero y no se podía tocar ni un nombre.
//
//   v48 · 24-sep-2026 · nace el cuadro de modelos con pestañas, y con él el
//   grupo `mod` en `index.html`. `editar.html` cambia para traer su semilla:
//   sin ella un modelo nuevo nacería con todos los campos vacíos, y un
//   elemento vacío mide cero y no hay forma de tocarlo con el pulgar.
//
//   v47 · 24-sep-2026 · `editar.html` era la única de las tres puertas que no
//   le ponía el `uid` a `CY.usuario`, así que el globo mandaba un pedido con
//   `uid: ''` y la regla lo rechazaba. Romina no podía pedir nada.
//
//   v46 · 22-sep-2026 · las puertas del panel pasan de ROL a PERMISO.
//   `admin.html` tenía su propia copia de `puede()` que decidía por rol y no
//   miraba `permisos`, y `editar.html` echaba a todo el que no fuera admin o
//   editor. Con las dos, un colaborador con `albumes` y `taller` en su ficha no
//   podía ni ver los álbumes ni entrar al taller. Los dos están en el SHELL.
//
//   v45 · 22-sep-2026 · ARREGLO URGENTE. La v43 salió con un acento grave
//   adentro de un template literal de `nucleo.js`: cerraba la cadena antes de
//   tiempo, el módulo no parseaba, y `CY` quedaba sin definir. Con eso el panel
//   ENTERO —admin, editar, usuarios, cálculo, traducir— no enganchaba un solo
//   botón. Se veía la pantalla de login y Entrar no hacía nada.
//
//   v44 · 22-sep-2026 · el andamio del taller. `index.html` suma el enlace en su
//   barra bordó y `editar.html` (editar-11) suma la página al mapa PAGS — los
//   dos están en el SHELL. `taller.html` NO entra al SHELL a propósito: es del
//   taller y no del panel, el panel tiene que abrir sin señal y el andamio no.
//
//   v43 · 22-sep-2026 · `nucleo.js` (nucleo-22) parte el elegir imagen en DOS
//   inputs, cámara y archivos. Ningún input solo ofrece las dos cosas de forma
//   confiable en iOS + Android, y la v42 había salido con uno — el comentario
//   decía «dos» y el código tenía uno. Sube con `estilos.css`, que acomoda el
//   tercer botón.
//
//   v42 · 22-sep-2026 · el globo de pedidos. Toca TRES archivos del SHELL a la
//   vez —`nucleo.js` (nucleo-21) suma la imagen y la nota de quién contesta,
//   `editar.html` (editar-10) suma el globo, y `estilos.css` sus clases—, así
//   que sin este número un teléfono serviría el globo nuevo con el CSS viejo
//   y el botón quedaría invisible, o el CSS nuevo con el nucleo viejo y no
//   haría nada al tocarlo. Es exactamente el caso para el que existe.
//
//   v41 · 21-sep-2026 · `nucleo.js` (nucleo-20) suma el cuadro de pedidos: la
//   misma hoja con dos modos, falla y pedido. Sube porque nucleo.js está en el
//   SHELL de acá abajo — si no subiera, los teléfonos seguirían sirviendo el
//   nucleo-19 cacheado y la entrada «Pedir un cambio» no aparecería nunca.
//
// v38 (14-sep-2026) — el SDK de Firebase pasa a bajarse DIFERIDO
//   (`firebase-init.js` sello init-2, `nucleo.js` nucleo-17 con
//   `CY.conFirebase`, y las cinco pantallas del panel esperándolo). Cambian
//   siete archivos del SHELL de una vez, así que este número importa más que
//   nunca: una mezcla de páginas nuevas con un `firebase-init.js` viejo
//   llamaría a `cargarFirebase()`, que ahí no existe.

//   v71 · 1-nov-2026 · calculo-11 / geo-2: la percha radial entre triángulos.
//   v70 · 1-nov-2026 · calculo-10: el plancher y los muros de la versión
//   Christine, el corte a escala, y la geometría sale a calculo-geo.js (SHELL).

const SHELL = [
  './admin.html',
  './editar.html',
  './traducir.html',
  './usuarios.html',
  './calculo.html',
  './capas.js',
  './consultas.html',
  './consultas-ia.js',
  './presupuestos.html',
  './presupuestos.js',
  './carpeta.js',
  './codigo.js',
  './proyecto-export.js',
  './diagnostico.html',
  './assets/lamina-muro.jpg',
  './assets/lamina-triangulo.jpg',
  './estilos.css',
  './nucleo.js',
  './idiomas.js',
  './firebase-init.js',
  './manifest.json',
  './icono-192.png',
  './icono-512.png',
  './apple-touch-icon.png',
  './assets/logo.png'
];

// OJO: 'addAll' es todo o nada. Si UN archivo de la lista falta o da 404,
// la instalación entera falla, el service worker nuevo nunca se activa, la
// app queda servida por el viejo y parece que el despliegue "no hizo nada".
// Se guarda de a uno tolerando faltantes: lo que no esté se buscará por
// red igual, porque la estrategia es red-primero.
self.addEventListener('install', (ev) => {
  ev.waitUntil(
    caches.open(VERSION)
      .then((c) => Promise.all(SHELL.map((u) =>
        c.add(u).catch((e) => console.warn('SW: no se pudo precachear', u, e))
      )))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (ev) => {
  ev.waitUntil(
    caches.keys()
      .then((claves) => Promise.all(
        claves.filter((k) => k !== VERSION).map((k) => caches.delete(k))
      ))
      .then(() => self.clients.claim())
  );
});

// Sólo se guarda una respuesta completa y correcta. Un 206 (trozo de
// video), un 30x o un error no se cachean nunca.
function guardable(r) {
  return r && r.status === 200 && (r.type === 'basic' || r.type === 'default');
}

self.addEventListener('fetch', (ev) => {
  if (ev.request.method !== 'GET') return;

  // Peticiones por trozos: se dejan pasar sin tocar. Es lo que usa el
  // reproductor de video y lo que rompía el fondo de la portada.
  if (ev.request.headers.has('range')) return;

  const url = new URL(ev.request.url);

  // El video tampoco pasa por acá: pesa 730 KB, no hace falta sin señal,
  // y es el archivo más propenso a pedirse por trozos.
  if (/\.(mp4|webm|mov|m4v)$/i.test(url.pathname)) return;

  // Navegación: red primero, caché si no hay señal, y si tampoco está,
  // el panel (que es la única pantalla que tiene sentido sin conexión).
  if (ev.request.mode === 'navigate') {
    ev.respondWith(
      fetch(ev.request)
        .then((r) => {
          if (guardable(r)) {
            const copia = r.clone();
            caches.open(VERSION).then((c) => c.put(ev.request, copia)).catch(() => {});
          }
          return r;
        })
        .catch(() => caches.match(ev.request)
          .then((r) => r || caches.match('./admin.html')))
    );
    return;
  }

  // Estáticos del mismo origen: red primero con respaldo en caché.
  if (url.origin === location.origin) {
    ev.respondWith(
      fetch(ev.request)
        .then((r) => {
          if (guardable(r)) {
            const copia = r.clone();
            caches.open(VERSION).then((c) => c.put(ev.request, copia)).catch(() => {});
          }
          return r;
        })
        .catch(() => caches.match(ev.request))
    );
  }
  // Todo lo demás (gstatic, Cloudinary, Firestore) sigue su camino.
});
