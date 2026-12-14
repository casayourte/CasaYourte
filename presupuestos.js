// ─────────────────────────────────────────────────────────────────────────────
// presupuestos.js — Pedir precio de materiales a proveedores y compararlos.
// Sello: presupuestos-js-14 (14-dic-2026: el APORTE SUMA al total de lo que se cobra en materiales: `conAporte` en
//   `costoDeMateriales`, y `resumenObra` da ese total (con `compra` y `aporte` por separado) para Cálculos y el link del
//   cliente. Mauro, por la lona de Ogaraití: «voy a cobrar dinero que tiene que estar sumado en el presupuesto como material usado»)
// presupuestos-js-13 (13-dic-2026: el APORTE —un material con `aporte: true`, lo que pone CasaYourte de lo suyo,
//   usado, y le cobra al cliente— va aparte con su total; la carga A MANO de un material (`materialDeForm`) y de los
//   enlaces de la obra (`leerEnlaces`); el mail del pedido con la presentación de la obra (`introMail`). Mauro: «el costo
//   de los materiales que yo aportaría… mi venta de materiales usados» y «la interfaz para modificar y cargar estas
//   informaciones en el caso de que yo lo quiera hacer manualmente»)
// presupuestos-js-5 (25-nov-2026: los OPCIONALES —un material con `opcional: "<la opción>"`— se muestran
//   aparte, con su subtotal por opción, y NO suman al costo de materiales; Mauro: «parquet flotante o de madera, como opcionales»)
// presupuestos-js-4 (25-nov-2026: entra el REAL (BRL) y el COSTO DE MATERIALES por sección:
//   lo cotizado por un proveedor, y si no hay, un precio de referencia; lo que no tiene ninguno, a la vista)
// presupuestos-js-3 (17-nov-2026: entra el rubro «vidrios», para la vidriería del sobrealto)
//
// 3-nov-2026, Mauro: «hacer un envío de mails consultando precios para los
// materiales… busquemos un presupuesto para una yurta de 5 m de diámetro… haz en
// el sitio una lista que sea presupuestos y proveedores contando el estado del
// pedido, lo que fue solicitado y esperando, seguir ahí la línea de la respuesta
// para establecer un precio de cada material por proveedor».
//
// Tres colecciones, las tres PRIVADAS (permiso `presupuestos`): llevan precios y
// proveedores, que el CLAUDE.md del proyecto prohíbe subir al repositorio.
//   presupuestos/{id}         una obra a cotizar: sus MATERIALES (mapa por id)
//   proveedores/{id}          quién vende qué: nombre, rubros, mail, teléfono
//   presupuesto_pedidos/{id}  UN pedido de precio a UN proveedor: qué materiales
//                             se le pidieron, el estado, el HILO (lo que se le
//                             mandó y lo que contestó) y los PRECIOS por material
//
// Cada moneda es un sistema aparte (como en remate y Tiempos): UYU y USD no se
// suman nunca y no se comparan entre sí. Un precio en otra unidad que la del
// material se muestra pero no entra en el total: sería comparar metros con
// tirantes.
//
// Sin Firebase y sin DOM: lo prueba `node pruebas-presupuestos.mjs`.
// ─────────────────────────────────────────────────────────────────────────────

export const VERSION_PRESUPUESTOS = "presupuestos-js-14";

export const ESTADOS = [
  ["por_pedir", "Por pedir: el mail está listo y sin mandar"],
  ["pedido", "Pedido: esperamos la respuesta"],
  ["respondido", "Respondió: falta anotar los precios"],
  ["cotizado", "Cotizado: precios anotados"],
  ["sin_respuesta", "No contestó"],
  ["descartado", "Descartado"],
];
export const ESTADO_IDS = ESTADOS.map((e) => e[0]);
// BRL desde presupuestos-js-4 (25-nov-2026, la primera obra en Brasil). Es un sistema aparte, como las otras dos.
export const MONEDAS = ["UYU", "USD", "BRL"];
export const IVA = ["incluido", "mas_iva", "no_dice"];

export const RUBROS = [
  ["madera", "Madera estructural"],
  ["tableros", "Tableros (OSB)"],
  ["aislacion", "Aislación"],
  ["membranas", "Membranas y freno de vapor"],
  ["lonas", "Lonas y telas exteriores"],
  ["telas", "Telas interiores"],
  ["policarbonato", "Policarbonato y domo"],
  ["vidrios", "Vidrios (vidriería)"],
  ["aberturas", "Aberturas (puertas y ventanas)"],   // presupuestos-js-13
  ["fijaciones", "Bulones, tornillos y herrajes"],
  ["otros", "Otros"],
];
export const RUBRO_IDS = RUBROS.map((r) => r[0]);

const txt = (x, n = 300) => (typeof x === "string" ? x.trim().slice(0, n) : "");

/** Un precio leído con desconfianza: número positivo y moneda conocida, o null. */
export function leerPrecio(p) {
  if (!p || typeof p !== "object") return null;
  const precio = typeof p.precio === "number" ? p.precio : Number(String(p.precio ?? "").replace(/\./g, "").replace(",", "."));
  if (!(precio > 0) || !isFinite(precio)) return null;
  const moneda = String(p.moneda || "").toUpperCase();
  if (!MONEDAS.includes(moneda)) return null;
  return {
    precio, moneda,
    unidad: txt(p.unidad, 30),
    iva: IVA.includes(p.iva) ? p.iva : "no_dice",
    nota: txt(p.nota),
    en: txt(p.en, 40),
  };
}

const ordenMat = (a, b) => (RUBRO_IDS.indexOf(a.rubro) - RUBRO_IDS.indexOf(b.rubro)) || ((a.orden || 0) - (b.orden || 0)) || String(a.nombre).localeCompare(String(b.nombre));

/** Los materiales de un presupuesto, como lista ordenada por rubro. */
export function materialesDe(pres) {
  // presupuestos-js-12: lo que el cálculo sacó (`fuera`) no cuenta; queda guardado por si vuelve
  return Object.entries((pres && pres.materiales) || {}).filter(([, m]) => m && !m.fuera)
    .map(([id, m]) => ({ id, ...m, cantidad: Number(m.cantidad) || 0 }))
    .sort(ordenMat);
}

const mismaUnidad = (a, b) => !a || !b || String(a).trim().toLowerCase() === String(b).trim().toLowerCase();

/**
 * Para cada material, las ofertas de cada proveedor y la mejor POR MONEDA.
 * Sólo entran pedidos de este presupuesto que no estén descartados.
 */
export function comparativa(pres, pedidos, proveedores) {
  const nombre = Object.fromEntries((proveedores || []).map((p) => [p.id, p.nombre || p.id]));
  const mios = (pedidos || []).filter((x) => x.presupuesto === pres.id && x.estado !== "descartado");
  return materialesDe(pres).map((m) => {
    const ofertas = [];
    for (const ped of mios) {
      const p = leerPrecio((ped.precios || {})[m.id]);
      if (!p) continue;
      const comparable = mismaUnidad(p.unidad, m.unidad);
      ofertas.push({ pedido: ped.id, proveedor: ped.proveedor, nombre: nombre[ped.proveedor] || ped.proveedor,
        ...p, comparable, total: comparable ? p.precio * m.cantidad : null });
    }
    const mejor = {};
    for (const o of ofertas) if (o.comparable && (!mejor[o.moneda] || o.precio < mejor[o.moneda].precio)) mejor[o.moneda] = o;
    return { material: m, ofertas, mejor };
  });
}

/** Cuánto saldría lo cotizado a cada proveedor, por moneda (nunca sumadas). */
export function totalesPorProveedor(pres, pedidos, proveedores) {
  const t = {};
  for (const fila of comparativa(pres, pedidos, proveedores)) {
    for (const o of fila.ofertas) {
      if (o.total == null) continue;
      const x = (t[o.proveedor] ||= { nombre: o.nombre, porMoneda: {}, materiales: 0 });
      x.porMoneda[o.moneda] = (x.porMoneda[o.moneda] || 0) + o.total;
      x.materiales++;
    }
  }
  return t;
}

/** Lo que falta cotizar: materiales sin ningún precio comparable. */
export function sinCotizar(pres, pedidos, proveedores) {
  return comparativa(pres, pedidos, proveedores).filter((f) => !Object.keys(f.mejor).length).map((f) => f.material);
}

/** Qué estado sigue al sumar un renglón al hilo (no retrocede nunca). */
export function estadoTrasHilo(estado, quien) {
  if (quien === "nosotros" && (!estado || estado === "por_pedir")) return "pedido";
  if (quien === "proveedor" && ["por_pedir", "pedido", "sin_respuesta"].includes(estado)) return "respondido";
  return estado || "por_pedir";
}

/** El estado al anotar precios: con alguno válido pasa a cotizado. */
export function estadoTrasPrecios(estado, precios) {
  const alguno = Object.values(precios || {}).some((p) => leerPrecio(p));
  return alguno && estado !== "descartado" ? "cotizado" : (estado || "por_pedir");
}

const fmtCant = (n) => (Math.round(n * 100) / 100).toLocaleString("es-UY");

/** El mail de pedido de precio, en castellano rioplatense, para UN proveedor. */
export function mailDePedido(pres, proveedor, ids, { firma = "Mauro Gastaldello · CasaYourte" } = {}) {
  const mats = materialesDe(pres).filter((m) => ids.includes(m.id));
  const renglones = mats.map((m) =>
    `- ${m.nombre}${m.especificacion ? ` (${m.especificacion})` : ""}: ${fmtCant(m.cantidad)} ${m.unidad || ""}`.trimEnd());
  const asunto = `Pedido de precio · ${pres.titulo || "materiales"}`;
  const cuerpo = [
    `Hola${proveedor && proveedor.nombre ? `, ${proveedor.nombre}` : ""}:`,
    "",
    // presupuestos-js-13: la obra dice de qué se trata (`introMail`); sin eso, el texto de siempre
    txt(pres && pres.introMail, 600) || "Les escribo de CasaYourte: construimos yurtas (casas circulares de madera y lona) y estamos armando el presupuesto de una de 5 m de diámetro en Uruguay.",
    "",
    "¿Nos podrían pasar precio y disponibilidad de lo siguiente?",
    "",
    ...renglones,
    "",
    "Si alguna medida no la tienen, nos sirve que nos digan la más parecida. Nos ayuda saber también si el precio incluye IVA, el plazo de entrega y si hacen envío (y a qué costo).",
    "",
    "Muchas gracias.",
    firma,
  ].join("\n");
  return { asunto, cuerpo };
}

/* ── Respuestas nuevas (presupuestos-js-2, 4-nov-2026) ───────────────────────
   Mauro: «cuando se agregan respuestas tienen que marcarse en la vista al
   inicio para poder ir a leer y ordenar las últimas respuestas». La respuesta
   es el último renglón del hilo que escribió el PROVEEDOR (lo que mandamos
   nosotros o una nota no es novedad). Visto es de CADA persona:
   `vistoPor.<uid>` = cuándo abrió el pedido por última vez, y lo escribe la
   página al abrirlo. Nuevo = hay una respuesta posterior a ese momento. */
export function ultimaRespuesta(pedido) {
  let u = null;
  for (const x of (pedido && pedido.hilo) || []) {
    if (x && x.quien === "proveedor" && x.en && (!u || String(x.en) > String(u.en))) u = x;
  }
  return u;
}
export function esNueva(pedido, uid) {
  const u = ultimaRespuesta(pedido);
  if (!u) return false;
  const visto = ((pedido && pedido.vistoPor) || {})[uid];
  return !visto || String(u.en) > String(visto);
}
/** Los pedidos con alguna respuesta, la más nueva primero; las sin leer arriba. */
export function respuestasRecientes(pedidos, uid) {
  return (pedidos || [])
    .map((p) => ({ pedido: p, respuesta: ultimaRespuesta(p), nueva: esNueva(p, uid) }))
    .filter((x) => x.respuesta)
    .sort((a, b) => (b.nueva - a.nueva) || String(b.respuesta.en).localeCompare(String(a.respuesta.en)));
}

/* ── El COSTO DE MATERIALES (presupuestos-js-4, 25-nov-2026) ─────────────────
   Mauro: «visibles todos los materiales por los cuales se tiene y se pide
   presupuesto… con un resalte en los que falta conseguir presupuesto; un total
   por sección o por partes, y aclarar que es costo de materiales».
   Cada material cuesta, en este orden:
     1. lo COTIZADO: el mejor precio comparable de un pedido (en la moneda de la
        referencia si la hay; si no, la primera que aparezca);
     2. si no hay cotización, su REFERENCIA (`material.ref` = {total, moneda,
        fuente}: un precio de lista o de tabla, no una oferta);
     3. si no tiene ninguno, FALTA: no entra en ningún total y se marca.
   Los totales son por sección (rubro) y por moneda: nunca se suman monedas. */
export function leerRef(r) {
  if (!r || typeof r !== "object") return null;
  const total = typeof r.total === "number" ? r.total : Number(String(r.total ?? "").replace(/\./g, "").replace(",", "."));
  if (!(total > 0) || !isFinite(total)) return null;
  const moneda = String(r.moneda || "").toUpperCase();
  if (!MONEDAS.includes(moneda)) return null;
  return { total, moneda, fuente: txt(r.fuente) };
}

export function costoDe(fila) {
  const m = fila.material, ref = leerRef(m.ref);
  // presupuestos-js-8 (Mauro, 28-nov: «al momento de hacer un presupuesto elegir con qué proveedor se está haciendo»):
  // si el material tiene su proveedor ELEGIDO y ése cotizó en la misma unidad, el costo es el suyo, aunque haya uno
  // más barato. Si el elegido todavía no tiene precio, sigue la cuenta de siempre y lo dice (`elegidoSinPrecio`).
  const pv = typeof m.proveedor === "string" ? m.proveedor : "";
  if (pv) {
    const o = (fila.ofertas || []).filter((x) => x.proveedor === pv && x.comparable).sort((a, b) => a.precio - b.precio)[0];
    if (o) return { tipo: "cotizado", moneda: o.moneda, total: o.total, fuente: o.nombre, proveedor: pv, elegido: true };
  }
  const c = costoAuto(fila, ref);
  return pv ? { ...c, elegidoSinPrecio: pv } : c;
}
function costoAuto(fila, ref) {
  const monedas = Object.keys(fila.mejor || {});
  if (monedas.length) {
    const mo = ref && monedas.includes(ref.moneda) ? ref.moneda : monedas[0];
    const o = fila.mejor[mo];
    return { tipo: "cotizado", moneda: mo, total: o.total, fuente: o.nombre, proveedor: o.proveedor };
  }
  if (ref) return { tipo: "referencia", moneda: ref.moneda, total: ref.total, fuente: ref.fuente };
  return { tipo: "falta" };
}

export function costoDeMateriales(pres, pedidos, proveedores) {
  const secciones = [], opcionales = [], aporte = { filas: [], total: {}, faltan: 0 };
  const total = {}, cuenta = { cotizado: 0, referencia: 0, falta: 0 };
  for (const fila of comparativa(pres, pedidos, proveedores)) {
    const costo = costoDe(fila);
    // Un OPCIONAL va a su opción, con su subtotal, y no toca el total ni la cuenta de lo que falta.
    // presupuestos-js-13: el APORTE (lo que pone CasaYourte, usado) va aparte; su precio es la referencia (lo que se cobra).
    if (fila.material.aporte === true) {
      aporte.filas.push({ material: fila.material, costo });
      if (costo.tipo === "falta") aporte.faltan++;
      else aporte.total[costo.moneda] = (aporte.total[costo.moneda] || 0) + costo.total;
      continue;
    }
    const op = txt(fila.material.opcional, 80);
    if (op) {
      let o = opcionales.find((x) => x.opcion === op);
      if (!o) opcionales.push(o = { opcion: op, filas: [], total: {}, faltan: 0 });
      o.filas.push({ material: fila.material, costo });
      if (costo.tipo === "falta") o.faltan++;
      else o.total[costo.moneda] = (o.total[costo.moneda] || 0) + costo.total;
      continue;
    }
    cuenta[costo.tipo]++;
    let sec = secciones[secciones.length - 1];
    if (!sec || sec.rubro !== fila.material.rubro) {
      sec = { rubro: fila.material.rubro, filas: [], total: {}, faltan: 0 };
      secciones.push(sec);
    }
    sec.filas.push({ material: fila.material, costo });
    if (costo.tipo === "falta") { sec.faltan++; continue; }
    sec.total[costo.moneda] = (sec.total[costo.moneda] || 0) + costo.total;
    total[costo.moneda] = (total[costo.moneda] || 0) + costo.total;
  }
  opcionales.sort((a, b) => a.opcion.localeCompare(b.opcion));
  // presupuestos-js-14: lo que se cobra en materiales = el costo de la obra + el aporte (por moneda, sin mezclar monedas)
  const conAporte = { ...total };
  for (const [m, v] of Object.entries(aporte.total)) conAporte[m] = (conAporte[m] || 0) + v;
  return { secciones, opcionales, aporte, total, conAporte, cuenta, faltan: secciones.flatMap((x) => x.filas.filter((f) => f.costo.tipo === "falta").map((f) => f.material)) };
}


// ── la pieza del 3D que es un material (presupuestos-js-6, 27-nov-2026; rehecho en presupuestos-js-7, 28-nov-2026) ──
// Un material de la obra es texto libre; las piezas del cálculo (las `k` de materiales() en calculo-geo.js) salen de
// `material.pieza` si alguien la eligió (una clave, varias separadas por coma o una lista; "-" = ninguna), y si no,
// de lo que dice el nombre. Mauro, 28-nov: «hay materiales mal referenciados al dibujo, hay dibujos que aparecen en
// más de un material». Por eso las reglas van de lo más preciso a lo más general y cada una CONSUME lo que reconoció
// («Tapas interiores de los montantes» es tapas, no montantes), y lo que no es una pieza del modelo (tornillos,
// bulones, terminaciones, lo que se compra hecho) no tiene dibujo: mejor ninguno que uno equivocado.
const SIN_DIBUJO = /^(tornillo|bulon|tuerca|arandela|clavo|barniz|aceite|pegamento|cola |sellador|manta|piso laminado|tablas? de piso|tela mosquitera|bandeira|bisagra|compas|puerta)|pestana de la ranura|tablas del techito/;
// El sobrealto, pieza por pieza: si el nombre dice «sobrealto», sus palabras valen para SUS piezas (el cabezal es el
// del sobrealto, no el de un vano; las ventanas, las suyas).
const SOBREALTO = [[/solera|cabezal/, "sob_solera"], [/parante/, "sob_parantes"], [/limatesa/, "sob_limatesas"], [/marco/, "sob_marcos"],
  [/vidrio/, "vidrio"], [/estructura/, ["sob_solera", "sob_parantes"]]];
const REGLAS_PIEZA = [
  // el piso
  [/anillo (del|de) piso|anillo laminado/, ["anillo_piso"]], [/suelos? de (los )?vanos|piso de las aberturas/, ["pisos_ab"]],
  [/\bvigas?\b/, ["vigas"]], [/tirantes?/, ["tirantes"]], [/pilar|poste/, ["pilares"]],
  [/(osb|tablero)[^,]*\b12 ?mm/, ["osb_inf"]], [/(osb|tablero)[^,]*\b18 ?mm/, ["osb_sup"]], [/\bosb\b|tablero/, ["osb"]],
  // el muro (las tapas y los zócalos antes que montantes y trei)
  [/tapas? interior/, ["tapas"]], [/tapas? exterior/, ["tapas_ext"]], [/tapas? de (los )?montantes/, ["tapas", "tapas_ext"]],
  [/zocalo|borde del trei/, ["zocalos"]], [/anillo periferico|anillo de arriba|cintas? del anillo/, ["anillo"]],
  [/montantes? sueltos?/, ["montantes_sueltos"]], [/cabezal/, ["cabezales"]], [/montantes?/, ["montantes"]],
  [/trei/, ["trei"]], [/ventana/, ["ventanas"]], [/vidrio/, ["ventanas"]],
  // el techo (las cales y los triángulos antes que las perchas)
  [/\bcales?\b|calce/, ["cal"]], [/triangulo/, ["triangulos"]], [/perchas? radial|\bradial/, ["radiales"]], [/percha/, ["perchas"]],
  [/cinta del alero/, ["cinta_alero"]], [/doble cinta|cinta del muro|\bcinta\b/, ["cinta"]],
  [/toono/, ["toono"]], [/cable/, ["cable"]], [/escuadra/, ["escuadras"]],
  [/policarb/, ["policarbonato"]], [/domo/, ["domo"]],
  // las telas
  [/tyvek|hidrofuga/, ["tyvek"]], [/algodon/, ["algodon"]], [/freno/, ["freno"]],
  [/(tela|lona)[^,]*(muro|pared)|tela nautica|tela acrilica/, ["tela_muro"]],
  [/lona|pvc/, ["lona_techo"]],
];
const norma = (t) => String(t || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
function porNombre(n) {
  if (/sobrealto/.test(n)) {
    const out = [];
    for (const [re, k] of SOBREALTO) if (re.test(n)) for (const x of [].concat(k)) if (!out.includes(x)) out.push(x);
    return out;
  }
  const out = [];
  for (const [re, ks] of REGLAS_PIEZA) {
    if (!re.test(n)) continue;
    for (const k of ks) if (!out.includes(k)) out.push(k);
    // lo reconocido no lo vuelve a leer otra regla: se consume hasta la próxima «y», coma o paréntesis
    n = n.replace(new RegExp("(" + re.source + ")[^,(]*?(?= y |,|\\(|$)", "g"), " ");
  }
  // la aislación: del muro, del techo o de los dos (si el nombre no dice, de los dos)
  if (/aislaci|lana de|lana pet|corcho/.test(n)) {
    const muro = /muro|pared/.test(n), techo = /techo/.test(n);
    if (muro || !techo) out.push("aislacion_muro");
    if (techo || !muro) out.push("aislacion_techo");
  }
  return out;
}
export function piezasDe(m) {
  const elegida = m && m.pieza;
  if (Array.isArray(elegida)) return elegida.filter(Boolean);
  if (typeof elegida === "string" && elegida) return elegida === "-" ? [] : elegida.split(",").map((x) => x.trim()).filter(Boolean);
  const n = norma(m && m.nombre);
  if (SIN_DIBUJO.test(n)) return [];
  // lo de entre paréntesis es para qué va o con qué se junta («Tyvek (protege la lana de … la lona)»): no cuenta
  return porNombre(n.replace(/\([^)]*\)/g, " "));
}
// La primera pieza (o null): la forma de presupuestos-js-6.
export function piezaDe(m) { return piezasDe(m)[0] || null; }


// ── los proveedores de un material y los comentarios (presupuestos-js-8, 28-nov-2026, Mauro) ──
// Los proveedores de un material en esta obra: los que le cotizaron precio y los que tienen un pedido abierto que
// lo incluye (todavía sin precio). Cada uno una vez, con su mejor oferta comparable si la hay; ordenados por precio.
export function proveedoresDeMaterial(fila, pedidos, presId) {
  const m = fila.material, out = new Map();
  for (const o of fila.ofertas || []) {
    const x = out.get(o.proveedor);
    if (!x || (o.comparable && (!x.oferta || !x.oferta.comparable || o.precio < x.oferta.precio))) out.set(o.proveedor, { proveedor: o.proveedor, nombre: o.nombre, oferta: o, pedido: o.pedido });
  }
  for (const q of pedidos || []) {
    if (q.presupuesto !== presId || q.estado === "descartado" || !(q.items || []).includes(m.id) || out.has(q.proveedor)) continue;
    out.set(q.proveedor, { proveedor: q.proveedor, nombre: null, oferta: null, pedido: q.id, estado: q.estado || "por_pedir" });
  }
  return [...out.values()].sort((a, b) => (a.oferta ? 0 : 1) - (b.oferta ? 0 : 1) || ((a.oferta && a.oferta.precio) || 0) - ((b.oferta && b.oferta.precio) || 0));
}
// Un comentario sobre un material o un proveedor: texto (hasta 2000), quién y cuándo. null si está vacío.
export function nuevoComentario(texto, por, en = new Date().toISOString()) {
  const t = String(texto || "").trim().slice(0, 2000);
  return t ? { texto: t, por: String(por || "").slice(0, 120), en } : null;
}
// Los comentarios guardados, el más nuevo arriba (los que no tienen forma, afuera).
export function comentariosDe(x) {
  return (Array.isArray(x && x.comentarios) ? x.comentarios : []).filter((c) => c && typeof c.texto === "string" && c.texto.trim())
    .slice().sort((a, b) => String(b.en || "").localeCompare(String(a.en || "")));
}
// Lo que se mudó a otro id (una obra o un pedido renombrado) no se muestra: `reemplazadoPor` dice adónde fue.
// presupuestos-js-9 (Mauro, 28-nov: «los proyectos viejos fueron pruebas… los podemos dejar desvinculados y
// limpiarlos»): lo `archivado` tampoco (sigue en la base; se borra a mano si se quiere).
export const vigente = (x) => !(x && ((typeof x.reemplazadoPor === "string" && x.reemplazadoPor) || x.archivado === true));

// ── presupuestos-js-9: lo que Cálculos y los links necesitan de una obra ──
// El nombre corto de un material: sin los paréntesis largos (para qué va) ni las colas de terminación o envase
// («, cepillado», «, rollo de …»); los paréntesis cortos quedan («(zócalos)», «(con ranura)»).
export function nombreCorto(n) {
  const c = String(n || "").replace(/\s*\(([^)]*)\)/g, (t, x) => x.length > 18 ? "" : t)
    .split(/,\s/).filter((x, i) => !i || !/^(cepillad|zincad|galvaniz|rollo|bobina|secad|sin tratar|de \d|\d)/i.test(x)).join(", ")
    .replace(/\s+/g, " ").trim();
  return c || String(n || "");
}
// Los pedidos, en tres grupos: los que esperan algo, los que ya tienen precio y los que se cerraron sin él.
export const GRUPO_PEDIDO = { por_pedir: "pendientes", pedido: "pendientes", respondido: "pendientes", cotizado: "realizados", sin_respuesta: "cerrados", descartado: "cerrados" };
// El resumen de una obra para la tarjeta de su proyecto: el costo de materiales, cuántos sin precio y los pedidos por grupo.
export function resumenObra(pres, pedidos, proveedores) {
  const cm = costoDeMateriales(pres, pedidos, proveedores);
  const peds = { pendientes: 0, realizados: 0, cerrados: 0 };
  for (const q of pedidos || []) if (q.presupuesto === pres.id && vigente(q)) peds[GRUPO_PEDIDO[q.estado || "por_pedir"] || "pendientes"]++;
  // presupuestos-js-14: `total` es lo que se cobra en materiales (con el aporte); `compra`, lo que se compra; `aporte`, lo usado de CasaYourte
  return { total: cm.conAporte, compra: cm.total, aporte: cm.aporte.total, faltan: cm.faltan.length + cm.aporte.faltan, materiales: materialesDe(pres).length, pedidos: peds };
}
// La lista que ve el constructor en su link de seguimiento: nombre corto, cantidad y en qué está cada material.
// SIN precios ni proveedores (el link se lee sin cuenta). e: "falta" | "referencia" | "cotizado"; elegido: ya tiene proveedor.
export function seguimientoDe(pres, pedidos, proveedores) {
  const cm = costoDeMateriales(pres, pedidos, proveedores);
  return cm.secciones.flatMap((x) => x.filas).map(({ material: m, costo }) => ({
    n: nombreCorto(m.nombre).slice(0, 120), c: `${m.cantidad} ${m.unidad || ""}`.trim().slice(0, 40), e: costo.tipo, r: String(m.rubro || "").slice(0, 40),
  })).slice(0, 150);
}


// ── LA LISTA DE MATERIALES DE UNA VARIANTE (presupuestos-js-11, 28-nov-2026, Mauro: «haz la opción para Anita de
// yurta simple como otra pestaña para tener un segundo presupuesto»). Parte de la lista de la variante principal
// (`base`) y de las piezas de los dos cálculos (`Lbase`, `Lvar`: los renglones de materiales() de calculo-geo.js):
//   · SALE el material cuyas piezas la variante no lleva (en la simple: triángulos, radiales, cales, doble cinta…);
//   · se AJUSTA en proporción el que cambia de cantidad (las perchas: 36 de 3,46 → 63 de 3,00 m), y su referencia
//     de precio con él; si cubría varias piezas y una no va, baja en esa proporción;
//   · ENTRA, sin precio y con su pieza, lo que la variante suma y nadie cubría (las cintas del anillo, sus bulones);
//   · lo que no es una pieza (tornillos, terminaciones) se copia igual: hay que revisarlo, y la nota lo dice.
// Una pieza que cambia de forma (el anillo colado → en cintas) no se ajusta: sale una y entra la otra. Los pedidos
// no se copian (son de la otra lista); el proveedor elegido tampoco. Sin Firebase y sin DOM.
const MISMA_PIEZA = { anillo_piso: "anillo_piso_lis", anillo_piso_lis: "anillo_piso", osb_inf: "osb", osb_sup: "osb" };
const RUBRO_DE_PIEZA = { osb: "tableros", lona_techo: "lonas", tela_muro: "lonas", tyvek: "membranas", freno: "membranas", algodon: "telas",
  aislacion_techo: "aislacion", aislacion_muro: "aislacion", celulosa: "aislacion", policarbonato: "policarbonato", domo: "policarbonato",
  vidrio: "vidrios", puertas: "otros", ventanas: "otros", techito_capas: "lonas" };
const RUBRO_DE_GRUPO = { piso: "madera", muro: "madera", techo: "madera", toono: "madera", telas: "telas", herrajes: "fijaciones" };
export function obraDeVariante(base, Lbase, Lvar, N) {
  const idx = (L) => Object.fromEntries((L || []).map((x) => [x.k, x]));
  const B = idx(Lbase), V = idx(Lvar), en = (M, k) => M[k] || M[MISMA_PIEZA[k]];
  const cant = (x) => (x ? (x.ml ?? (x.largo ? x.n * x.largo : x.n)) : 0);
  const salen = [], ajustadas = [], revisar = [], entran = [], materiales = {}, cubiertas = new Set();
  for (const m of materialesDe(base)) {
    const ps = piezasDe(m);
    const { id, proveedor, ...resto } = m;
    if (ps.length && ps.every((k) => !en(V, k)) && ps.some((k) => en(B, k))) { salen.push(nombreCorto(m.nombre)); continue; }
    ps.forEach((k) => { cubiertas.add(k); if (MISMA_PIEZA[k]) cubiertas.add(MISMA_PIEZA[k]); });
    const nuevo = { ...resto };
    const enB = ps.filter((k) => en(B, k));
    const qb = enB.reduce((a, k) => a + cant(en(B, k)), 0), qv = enB.reduce((a, k) => a + cant(en(V, k)), 0);
    const f = qb > 0 ? qv / qb : 1;
    if (Math.abs(f - 1) > 0.02) {
      const continua = /lineal|m²|m2|m³|m3|\bm\b|kg|\bl\b|litro/i.test(String(m.unidad || ""));
      nuevo.cantidad = continua ? Math.round(m.cantidad * f * 10) / 10 : Math.ceil(m.cantidad * f - 1e-9);
      const r = leerRef(m.ref); if (r) nuevo.ref = { ...m.ref, total: Math.round(r.total * f) };
      nuevo.especificacion = [m.especificacion, `Cantidad ajustada a esta variante: × ${f.toFixed(2).replace(".", ",")} (en la principal: ${m.cantidad} ${m.unidad || ""}).`.replace(" )", ")")].filter(Boolean).join(" ");
      ajustadas.push(nombreCorto(m.nombre));
    }
    if (enB.some((k) => en(V, k) && JSON.stringify(en(B, k).esp || null) !== JSON.stringify(en(V, k).esp || null))) {
      nuevo.especificacion = [nuevo.especificacion, "Revisar: en esta variante cambia el espesor."].filter(Boolean).join(" ");
      revisar.push(nombreCorto(m.nombre));
    }
    materiales[id] = nuevo;
  }
  for (const x of Lvar || []) {
    if (en(B, x.k) || cubiertas.has(x.k) || ["puertas", "ventanas"].includes(x.k)) continue;
    if (x.k === "anillo_cintas" && V.anillo_listones) continue;            // se compran los listones, no «vueltas»
    const nombre = (N[x.k] || x.k) + (x.sec ? ` ${x.sec[0]} × ${x.sec[1]} mm` : "") + (x.txt ? ` · ${x.txt}` : "");
    const lis = x.k === "anillo_listones", largo = lis ? null : (x.ml ?? (x.largo ? x.n * x.largo : null));
    materiales["v_" + x.k] = { nombre, pieza: x.k, rubro: RUBRO_DE_PIEZA[x.k] || RUBRO_DE_GRUPO[x.g] || "otros",
      cantidad: lis ? Math.ceil(x.n) : largo ? Math.round(largo * 1.1 * 10) / 10 : Math.ceil(x.n),
      unidad: lis ? `piezas de ${String(x.largo).replace(".", ",")} m` : largo ? "m lineales" : ((N.u || {})[x.u] || x.u),
      especificacion: "Nueva en esta variante: sin precio todavía" + (largo ? " (con 10 % de desperdicio)." : ".") };
    entran.push(N[x.k] || x.k);
  }
  return { materiales, salen, entran, ajustadas, revisar };
}


// ── LA LISTA SE ACTUALIZA CON EL CÁLCULO (presupuestos-js-12, 28-nov-2026, Mauro: «que la lista de materiales se
// actualice sola al cambiar el cálculo, siempre y cuando no haya habido ya un pedido; en ese caso tiene que
// advertirse que el pedido fue realizado y que ya no coinciden los materiales»).
// La obra recuerda con qué medidas se armó (`calculoDatos`). Al guardar el cálculo se comparan las piezas de antes
// con las de ahora (renglones de materiales() de calculo-geo.js) y sale un cambio por material:
//   · «sale»: sus piezas ya no van → queda con `fuera` (no se borra: si la pieza vuelve, el material vuelve);
//   · «ajusta»: su cantidad cambia en la proporción de sus piezas (y su referencia de precio con ella);
//   · «vuelve»: estaba fuera y su pieza volvió;
//   · «entra»: una pieza nueva que ningún material cubría, sin precio y con su pieza.
// Lo que no es pieza (tornillos, terminaciones) no se toca. Quién aplica qué lo decide la página: lo que está en un
// pedido ya mandado (`pedidoHecho`) NO se cambia y queda en `desfase`, a la vista, hasta que alguien lo resuelva.
export const pedidoHecho = (q) => !!q && !["por_pedir", "descartado"].includes(q.estado || "por_pedir");
const MARCA_AJUSTE = /\s*Cantidad ajustada al cálculo del [^(]*\([^)]*\)\./g;
export function cambiosDeCalculo(pres, Lantes, Lahora, N, fecha) {
  const idx = (L) => Object.fromEntries((L || []).map((x) => [x.k, x]));
  const B = idx(Lantes), V = idx(Lahora), en = (M, k) => M[k] || M[MISMA_PIEZA[k]];
  const cant = (x) => (x ? (x.ml ?? (x.largo ? x.n * x.largo : x.n)) : 0);
  const cambios = [], cubiertas = new Set(), mats = (pres && pres.materiales) || {};
  for (const [id, m] of Object.entries(mats)) {
    if (!m) continue;
    const ps = piezasDe(m); if (!ps.length) continue;
    const nombre = nombreCorto(m.nombre);
    // sale sólo si el CAMBIO la sacó: estaba en las medidas de antes y ya no está (si no estaba en ninguna de las
    // dos, la lista y el cálculo ya no coincidían de antes y esto no lo resuelve)
    if (!ps.some((k) => en(V, k))) {
      if (!m.fuera && ps.some((k) => en(B, k))) cambios.push({ id, tipo: "sale", nombre, antes: m.cantidad, nuevo: { ...m, fuera: `No va en el cálculo desde el ${fecha}.` } });
      continue;
    }
    ps.forEach((k) => { cubiertas.add(k); if (MISMA_PIEZA[k]) cubiertas.add(MISMA_PIEZA[k]); });
    const nuevo = { ...m }, vuelve = !!m.fuera; delete nuevo.fuera;
    const enB = ps.filter((k) => en(B, k));
    const qb = enB.reduce((a, k) => a + cant(en(B, k)), 0), qv = enB.reduce((a, k) => a + cant(en(V, k)), 0);
    const f = qb > 0 ? qv / qb : 1, ajusta = Math.abs(f - 1) > 0.02;
    if (ajusta) {
      const continua = /lineal|m²|m2|m³|m3|\bm\b|kg|\bl\b|litro/i.test(String(m.unidad || ""));
      nuevo.cantidad = continua ? Math.round(m.cantidad * f * 10) / 10 : Math.ceil(m.cantidad * f - 1e-9);
      const r = leerRef(m.ref); if (r) nuevo.ref = { ...m.ref, total: Math.round(r.total * f) };
      nuevo.especificacion = [String(m.especificacion || "").replace(MARCA_AJUSTE, "").trim(),
        `Cantidad ajustada al cálculo del ${fecha}: × ${f.toFixed(2).replace(".", ",")} (antes ${m.cantidad} ${m.unidad || ""}).`.replace(" )", ")")].filter(Boolean).join(" ");
    }
    if (vuelve || ajusta) cambios.push({ id, tipo: vuelve ? "vuelve" : "ajusta", nombre, antes: m.cantidad, nuevo });
  }
  for (const x of Lahora || []) {
    if (en(B, x.k) || cubiertas.has(x.k) || ["puertas", "ventanas"].includes(x.k)) continue;
    if (x.k === "anillo_cintas" && V.anillo_listones) continue;
    if (mats["v_" + x.k]) continue;                                   // ya está (fuera: lo trae «vuelve» arriba)
    const lis = x.k === "anillo_listones", largo = lis ? null : (x.ml ?? (x.largo ? x.n * x.largo : null));
    const nuevo = { nombre: (N[x.k] || x.k) + (x.sec ? ` ${x.sec[0]} × ${x.sec[1]} mm` : "") + (x.txt ? ` · ${x.txt}` : ""), pieza: x.k,
      rubro: RUBRO_DE_PIEZA[x.k] || RUBRO_DE_GRUPO[x.g] || "otros",
      cantidad: lis ? Math.ceil(x.n) : largo ? Math.round(largo * 1.1 * 10) / 10 : Math.ceil(x.n),
      unidad: lis ? `piezas de ${String(x.largo).replace(".", ",")} m` : largo ? "m lineales" : ((N.u || {})[x.u] || x.u),
      especificacion: `Entró con el cálculo del ${fecha}: sin precio todavía` + (largo ? " (con 10 % de desperdicio)." : ".") };
    cambios.push({ id: "v_" + x.k, tipo: "entra", nombre: N[x.k] || x.k, antes: null, nuevo });
  }
  return cambios;
}
// Un cambio, contado para leer: «Perchas: 137 → 209 m lineales».
export function cambioEnTexto(c) {
  const u = (c.nuevo && c.nuevo.unidad) || "";
  return c.tipo === "sale" ? `${c.nombre}: ya no va` : c.tipo === "entra" ? `${c.nombre}: entra (${c.nuevo.cantidad} ${u}, sin precio)`
    : c.tipo === "vuelve" ? `${c.nombre}: vuelve (${c.nuevo.cantidad} ${u})` : `${c.nombre}: ${c.antes} → ${c.nuevo.cantidad} ${u}`;
}


/* ── la carga A MANO (presupuestos-js-13, 13-dic-2026) ───────────────────────
   Mauro: «generame la interfaz para modificar y cargar estas informaciones en
   el caso de que yo lo quiera hacer manualmente». Lo que escribe una persona
   en el formulario de un material se lee con la misma desconfianza que un
   precio: sin nombre no hay material; la cantidad es un número ≥ 0; el rubro,
   uno de los conocidos; la referencia, sólo si tiene total y moneda. Un
   material es de UNA clase: del costo (lo normal), OPCIONAL (con el nombre de
   su opción) o APORTE de CasaYourte. Lo que el formulario no toca (pieza,
   proveedor elegido, comentarios) se conserva de `antes`. */
export const CLASES = [["costo", "Del costo de la obra"], ["opcional", "Opcional (aparte)"], ["aporte", "Aporte de CasaYourte (usado, se cobra)"]];
const num = (x) => typeof x === "number" ? x : Number(String(x ?? "").trim().replace(/\./g, "").replace(",", "."));
export function materialDeForm(f, antes = {}) {
  const nombre = txt(f && f.nombre, 200);
  if (!nombre) return { error: "Falta el nombre del material." };
  const cantidad = String((f && f.cantidad) ?? "").trim() === "" ? 0 : num(f.cantidad);
  if (!isFinite(cantidad) || cantidad < 0) return { error: "La cantidad tiene que ser un número (0 o más)." };
  const rubro = RUBRO_IDS.includes(f.rubro) ? f.rubro : "otros";
  const m = { ...antes, nombre, cantidad, unidad: txt(f.unidad, 30), rubro, especificacion: txt(f.especificacion, 600) };
  const ref = leerRef({ total: f.refTotal, moneda: f.refMoneda, fuente: f.refFuente });
  if (ref) m.ref = ref; else delete m.ref;
  delete m.opcional; delete m.aporte;
  if (f.clase === "opcional") {
    const op = txt(f.opcion, 80);
    if (!op) return { error: "Un opcional lleva el nombre de su opción (p. ej. «policarbonato»)." };
    m.opcional = op;
  } else if (f.clase === "aporte") m.aporte = true;
  return { material: m };
}
/** La clase de un material ya guardado (para llenar el formulario). */
export const claseDe = (m) => (m && m.aporte === true) ? "aporte" : (m && txt(m.opcional, 80)) ? "opcional" : "costo";
/** Un id nuevo para un material: corto, sin acentos, que no pise a otro. */
export function idDeMaterial(nombre, existentes = []) {
  const base = "m-" + (String(nombre || "material").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 24) || "material");
  let id = base, i = 2;
  while (existentes.includes(id)) id = base + "-" + i++;
  return id;
}
/** Los enlaces de una obra (croquis, planos, la página del cliente): uno por renglón, «título | dirección». Sólo https. */
export function leerEnlaces(texto) {
  return String(texto || "").split("\n").map((l) => l.trim()).filter(Boolean).map((l) => {
    const i = l.lastIndexOf("|"), titulo = (i >= 0 ? l.slice(0, i) : "").trim(), url = (i >= 0 ? l.slice(i + 1) : l).trim();
    return /^https:\/\/[^\s]+$/.test(url) ? { titulo: txt(titulo, 120) || url.replace(/^https:\/\//, "").slice(0, 60), url: url.slice(0, 500) } : null;
  }).filter(Boolean).slice(0, 20);
}
export const enlacesEnTexto = (lista) => (Array.isArray(lista) ? lista : []).filter((e) => e && e.url).map((e) => `${e.titulo || ""} | ${e.url}`).join("\n");
