// carpeta.js — la CARPETA DEL CLIENTE de un proyecto de Cálculos (13-dic-2026).
//
// Mauro, 13-dic-2026: «en la sección de cálculos tiene que estar también un acceso a las
// conversaciones con el cliente donde se sistematicen los acuerdos y avances … eso tiene que
// generar automáticamente un documento donde se vaya estableciendo el proyecto … lo que se le
// transmitió y se compartió al cliente … y un control de pagos … visibles para el cliente en una
// sesión que está protegida bajo clave para que quede guardada en la base de datos y no pública».
//
// Vive en `carpetas/{id del cálculo}` (REGLAS.txt v15). La escribe quien tiene 'calculo' (en
// calculo.html, pestaña «Carpeta») y la abre el CLIENTE en cliente.html con su cuenta: mail
// confirmado y anotado en `mails`. TODO lo de la carpeta lo ve el cliente; lo interno va en el
// cálculo (notas) o en Presupuestos. UYU y USD nunca se suman.
//
// Sin navegador y sin Firebase: lo usan calculo.html, cliente.html y el banco pruebas-carpeta.mjs.
export const VERSION = "carpeta-1";

export const ESTADOS_ACUERDO = [["acordado", "Acordado"], ["en_discusion", "En discusión"], ["pendiente", "Por definir"]];
export const ESTADOS_PAGO = [["previsto", "Previsto"], ["pagado", "Pagado"]];
export const MONEDAS = ["USD", "UYU", "EUR", "BRL"];
const SIMBOLO = { USD: "US$ ", UYU: "$ ", EUR: "€ ", BRL: "R$ " };
const MAX = { mails: 5, acuerdos: 200, documentos: 60, pagos: 60 };

export const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const txt = (s, n) => String(s ?? "").trim().slice(0, n);
const fechaOk = (f) => /^\d{4}-\d{2}-\d{2}$/.test(String(f || "")) && !isNaN(new Date(f + "T12:00:00"));
const hoyISO = () => new Date().toISOString().slice(0, 10);
const estado = (v, lista, def) => (lista.some(([k]) => k === v) ? v : def);

export function idNuevo(prefijo = "x") {
  return prefijo + "-" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
}

// Los mails que abren la carpeta: en minúsculas, válidos, sin repetir, hasta cinco.
export function leerMails(texto) {
  const v = String(texto || "").split(/[\s,;]+/).map((x) => x.trim().toLowerCase()).filter((x) => /^[^\s@/]+@[^\s@/]+\.[^\s@/]+$/.test(x));
  return [...new Set(v)].slice(0, MAX.mails);
}

// Un importe escrito a mano: «1.250,50» o «1250.5» → 1250.5. Coma decimal, punto de miles.
export function leerImporte(s) {
  let t = String(s ?? "").trim().replace(/\s/g, "");
  if (!t) return null;
  if (t.includes(",")) t = t.replace(/\./g, "").replace(",", ".");
  else if (/^\d{1,3}(\.\d{3})+$/.test(t)) t = t.replace(/\./g, "");
  const n = Number(t);
  return isFinite(n) && n > 0 ? Math.round(n * 100) / 100 : null;
}

export const plata = (n, mon) => (SIMBOLO[mon] || mon + " ") + Number(n).toLocaleString("es-UY", { minimumFractionDigits: 0, maximumFractionDigits: 2 });
export const fechaLarga = (f) => fechaOk(f) ? new Date(f + "T12:00:00").toLocaleDateString("es-UY", { day: "numeric", month: "long", year: "numeric" }) : "—";

// Cada forma devuelve {ok, valor} o {ok:false, error}; lo que no se toca de `antes` queda.
export function acuerdoDeForm(f, antes = {}) {
  const tema = txt(f.tema, 120), texto = txt(f.texto, 3000);
  if (!tema && !texto) return { ok: false, error: "Escribí el tema o el texto." };
  const fecha = fechaOk(f.fecha) ? f.fecha : hoyISO();
  return { ok: true, valor: { ...antes, id: antes.id || idNuevo("ac"), fecha, tema, texto, estado: estado(f.estado, ESTADOS_ACUERDO, "acordado") } };
}

export function documentoDeForm(f, antes = {}) {
  const titulo = txt(f.titulo, 120);
  if (!titulo) return { ok: false, error: "El documento necesita un título." };
  const tipo = f.tipo === "texto" ? "texto" : "link";
  const v = { ...antes, id: antes.id || idNuevo("dc"), fecha: fechaOk(f.fecha) ? f.fecha : hoyISO(), titulo, tipo, nota: txt(f.nota, 400) };
  if (tipo === "link") {
    const url = txt(f.url, 600);
    if (!/^https:\/\/[^\s]+$/.test(url)) return { ok: false, error: "El enlace tiene que empezar con https://" };
    v.url = url; delete v.texto;
  } else {
    const t = txt(f.texto, 20000);
    if (!t) return { ok: false, error: "Escribí el texto del documento." };
    v.texto = t; delete v.url;
  }
  return { ok: true, valor: v };
}

export function pagoDeForm(f, antes = {}) {
  const concepto = txt(f.concepto, 160);
  if (!concepto) return { ok: false, error: "¿Qué se paga? Escribí el concepto." };
  const importe = leerImporte(f.importe);
  if (importe === null) return { ok: false, error: "El importe: un número mayor que cero (coma para los decimales)." };
  const moneda = MONEDAS.includes(f.moneda) ? f.moneda : "USD";
  return { ok: true, valor: { ...antes, id: antes.id || idNuevo("pg"), fecha: fechaOk(f.fecha) ? f.fecha : hoyISO(), concepto, importe, moneda,
    estado: estado(f.estado, ESTADOS_PAGO, "previsto"), nota: txt(f.nota, 300) } };
}

// La carpeta tal como se guarda: sólo lo que se conoce, con sus límites.
export function normalizar(c = {}) {
  const lista = (x, n) => (Array.isArray(x) ? x.filter((y) => y && typeof y === "object").slice(0, n) : []);
  return {
    titulo: txt(c.titulo, 120), cliente: txt(c.cliente, 80),
    mails: leerMails((c.mails || []).join(" ")),
    consulta: txt(c.consulta, 60), propuesta: txt(c.propuesta, 60), calculo: txt(c.calculo, 60),
    presentacion: txt(c.presentacion, 1500),
    acuerdos: lista(c.acuerdos, MAX.acuerdos), documentos: lista(c.documentos, MAX.documentos), pagos: lista(c.pagos, MAX.pagos),
  };
}

const porFecha = (a, b) => String(a.fecha || "").localeCompare(String(b.fecha || "")) || 0;

// Pagado y previsto, por moneda. Nunca se suman monedas distintas.
export function totalesPagos(pagos = []) {
  const t = { pagado: {}, previsto: {} };
  for (const p of pagos) {
    if (!p || !(p.importe > 0)) continue;
    const k = p.estado === "pagado" ? "pagado" : "previsto";
    t[k][p.moneda] = Math.round(((t[k][p.moneda] || 0) + p.importe) * 100) / 100;
  }
  return t;
}
export const totalesEnTexto = (o) => Object.entries(o).map(([m, n]) => plata(n, m)).join(" · ") || "—";

// Texto con un formato mínimo: «## » título, «- » lista, renglón en blanco = párrafo. Escapado.
export function textoAHtml(t) {
  const bloques = String(t || "").replace(/\r/g, "").split(/\n{2,}/);
  return bloques.map((b) => {
    const r = b.split("\n").map((x) => x.trimEnd()).filter((x) => x.trim());
    if (!r.length) return "";
    if (r.every((x) => /^\s*[-•]\s+/.test(x))) return "<ul>" + r.map((x) => "<li>" + esc(x.replace(/^\s*[-•]\s+/, "")) + "</li>").join("") + "</ul>";
    if (r.length === 1 && /^#{1,3}\s+/.test(r[0])) return "<h4>" + esc(r[0].replace(/^#+\s+/, "")) + "</h4>";
    return r.map((x) => /^#{1,3}\s+/.test(x) ? "<h4>" + esc(x.replace(/^#+\s+/, "")) + "</h4>" : "<p>" + esc(x) + "</p>").join("");
  }).join("");
}

// EL DOCUMENTO DEL ACUERDO: se arma solo con lo que hay en la carpeta. Mismo texto en Cálculos y para el cliente.
export function documentoAcuerdo(carpeta, { hoy = hoyISO(), propuestaUrl = "" } = {}) {
  const c = normalizar(carpeta);
  const ac = [...c.acuerdos].sort(porFecha), docs = [...c.documentos].sort(porFecha), pg = [...c.pagos].sort(porFecha);
  const grupo = (k) => ac.filter((a) => (a.estado || "acordado") === k);
  const fila = (a) => `<li><span class="f">${esc(fechaLarga(a.fecha))}</span>${a.tema ? ` · <b>${esc(a.tema)}</b>` : ""}${a.texto ? `<div class="t">${textoAHtml(a.texto)}</div>` : ""}</li>`;
  const T = totalesPagos(pg);
  let n = 0, h = "";
  h += `<header class="doc-cab"><p class="doc-marca">CASAYOURTE · ACUERDO DEL PROYECTO</p><h2>${esc(c.titulo || "Proyecto")}</h2>`
    + `${c.cliente ? `<p>Para ${esc(c.cliente)}</p>` : ""}<p class="doc-fecha">Al ${esc(fechaLarga(hoy))}. Se va escribiendo con cada conversación: es el registro de lo hablado y lo decidido.</p></header>`;
  if (c.presentacion) h += `<section><h3>${++n}. El proyecto</h3>${textoAHtml(c.presentacion)}</section>`;
  h += `<section><h3>${++n}. Lo acordado</h3>${grupo("acordado").length ? `<ol class="doc-lista">${grupo("acordado").map(fila).join("")}</ol>` : "<p>Todavía nada acordado.</p>"}</section>`;
  const abiertos = [...grupo("en_discusion"), ...grupo("pendiente")].sort(porFecha);
  if (abiertos.length) h += `<section><h3>${++n}. En discusión y por definir</h3><ol class="doc-lista">${abiertos.map((a) => fila(a).replace("<li>", `<li><span class="doc-est">${esc((ESTADOS_ACUERDO.find(([k]) => k === a.estado) || [, ""])[1])}</span> `)).join("")}</ol></section>`;
  h += `<section><h3>${++n}. Lo que se compartió</h3>`;
  const comp = [...docs.map((d) => `<li><span class="f">${esc(fechaLarga(d.fecha))}</span> · ${esc(d.titulo)}${d.nota ? ` <span class="gris">— ${esc(d.nota)}</span>` : ""}</li>`)];
  if (propuestaUrl) comp.push(`<li>La propuesta con el precio: <a href="${esc(propuestaUrl)}">${esc(propuestaUrl)}</a></li>`);
  h += comp.length ? `<ul class="doc-lista">${comp.join("")}</ul>` : "<p>Todavía nada.</p>";
  h += `</section>`;
  h += `<section><h3>${++n}. Pagos</h3>`;
  h += pg.length ? `<table class="doc-tabla"><thead><tr><th>Fecha</th><th>Concepto</th><th>Estado</th><th class="n">Importe</th></tr></thead><tbody>`
    + pg.map((p) => `<tr><td>${esc(fechaLarga(p.fecha))}</td><td>${esc(p.concepto)}${p.nota ? `<div class="gris">${esc(p.nota)}</div>` : ""}</td><td>${p.estado === "pagado" ? "Pagado" : "Previsto"}</td><td class="n">${esc(plata(p.importe, p.moneda))}</td></tr>`).join("")
    + `</tbody></table><p><b>Pagado:</b> ${esc(totalesEnTexto(T.pagado))} · <b>Previsto:</b> ${esc(totalesEnTexto(T.previsto))}</p>`
    : "<p>Todavía no hay pagos registrados.</p>";
  h += `</section>`;
  return h;
}

// Estilos del documento: los mismos en Cálculos y para el cliente (se inyectan una vez).
export const CSS_DOC = `.doc{line-height:1.5}.doc h2{margin:.1rem 0 .3rem}.doc h3{margin:1.2rem 0 .4rem;font-size:1.02rem}.doc h4{margin:.8rem 0 .2rem;font-size:.95rem}
.doc .doc-marca{font-size:.7rem;letter-spacing:.08em;font-weight:700;opacity:.7;margin:0}.doc .doc-fecha{font-size:.85rem;opacity:.75}
.doc .doc-lista{padding-left:1.2rem}.doc .doc-lista li{margin:.35rem 0}.doc .f{font-size:.82rem;opacity:.75}.doc .t p{margin:.2rem 0}
.doc .doc-est{font-size:.72rem;font-weight:700;text-transform:uppercase;letter-spacing:.04em;opacity:.8}
.doc .doc-tabla{width:100%;border-collapse:collapse;font-size:.88rem}.doc .doc-tabla th,.doc .doc-tabla td{text-align:left;padding:.35rem .3rem;border-bottom:1px solid #8884;vertical-align:top}
.doc .doc-tabla .n{text-align:right;white-space:nowrap}.doc .gris{opacity:.7;font-size:.85em}
@media print{.no-imprimir{display:none!important}.doc{color:#000}}`;
