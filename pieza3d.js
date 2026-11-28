// pieza3d.js — el 3D de UNA pieza de la lista de materiales (pieza3d-1, 27-nov-2026, Mauro).
// pieza3d-2 (28-nov-2026, Mauro: «hay materiales mal referenciados al dibujo»): un material puede ser VARIAS piezas
// (una lista de claves: «Doble cinta del muro y cinta del alero»); «Sola» muestra sólo esas piezas (las de su `sub`)
// y la cámara va a ellas, no a la yurta entera.
// El render es el del proyecto (calculo-3d.js): acá sólo se elige qué parte mostrar. Las telas, además, se ven
// DESPLEGADAS en el piso (la forma que se corta en el taller), con sus medidas.
import { calc, materiales, NOMBRES_MAT, renglonMat, desplegados } from "./calculo-geo.js";
import { montar, GRUPOS_MAT, planoDe, cotaDe, cotasDe } from "./calculo-3d.js";

export const SELLO_PIEZA3D = "pieza3d-6";
// pieza3d-6 (28-nov-2026, Mauro: «para piezas que tienen diferentes tamaños, un dibujo con las dimensiones y cotas para cada tamaño»): «Una pieza, con cotas» dibuja una por cada tamaño distinto (cotasDe de calculo-3d.js), con cuántas hay de cada uno.
// pieza3d-5 (28-nov-2026, Mauro: «lo más importante en este momento son las telas en un plano 2D desplegado en el piso para la
// confección en el taller»): cada tela tiene su PLANO 2D (svgTela), no en el 3D: la forma que se corta, con las cotas de
// trazado (radios, ángulos, bordes, la cuerda de la abertura, la caja que ocupa) y el DESPIECE EN PAÑOS según el ancho de
// la bobina y el solape (panosDe), numerados con su largo; se descarga para imprimir, en blanco y negro.
// pieza3d-4 (28-nov-2026, Mauro: «las cotas en la madera»): la vista «Una pieza, con cotas», la primera cuando la hay: una
// pieza tipo de cada material, sola en el piso, con sus líneas de cota (cotaDe de calculo-3d.js).
const f = (n, k = 2) => n.toLocaleString("es-UY", { minimumFractionDigits: k, maximumFractionDigits: k });
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

// Las medidas de una tela desplegada, en líneas para leer en el taller.
export function medidasTela(d) {
  if (d.forma === "rect") return [`Ancho ${f(d.ancho)} m (2π × radio)`, `Alto ${f(d.alto)} m`];
  const l = [`Radio exterior ${f(d.rExt)} m`];
  if (d.rInt > 0.05) l.push(`Radio del agujero ${f(d.rInt)} m`);
  if (d.cono) l.push(`Cono cerrado ${f(d.cono, 1)}° · lengüeta ${f(d.ang - d.cono, 1)}°`);
  else l.push(`Abre ${f(d.ang, 1)}° (360° × cos del ángulo del techo)`);
  l.push(`Borde exterior ${f(d.arcoExt)} m`);
  if (d.panos) l.push("En paños de la bobina: se cuentan en tiras");
  return l;
}

// La ficha de una pieza: qué partes del modelo es, sus medidas y, si es tela, su forma plana. `claves` es una clave de
// materiales() o una lista de ellas (un material que es varias piezas).
// la misma pieza en otra forma: el anillo del piso (sándwich o listones) y cada capa de OSB (en la lista van juntas)
const PAR = { anillo_piso: "anillo_piso_lis", anillo_piso_lis: "anillo_piso", osb_inf: "osb", osb_sup: "osb", anillo: "anillo_cintas", anillo_cintas: "anillo" };   // pieza3d-3: el anillo de arriba, colado o en cintas
export function fichaPieza(datos, claves) {
  const ks = (Array.isArray(claves) ? claves : [claves]).filter((k) => GRUPOS_MAT[k]);
  if (!ks.length) return { ok: false, motivo: "Este material no es una pieza dibujada en el 3D del proyecto." };
  let P, C;
  try { P = { ...datos }; C = calc(P); } catch (e) { return { ok: false, motivo: "No se pudo calcular el cálculo vinculado." }; }
  if (!isFinite(C.R) || !isFinite(C.lona_area)) return { ok: false, motivo: "Al cálculo vinculado le faltan medidas: abrilo en Cálculos y guardalo." };
  const lista = materiales(P, C), desp = desplegados(P, C);
  const grupos = [], medidas = [], nombres = [], telas = [], cotas = [];
  for (const k of ks) {
    const x = lista.find((e) => e.k === k) || lista.find((e) => e.k === PAR[k]);
    if (!x) continue;                                   // esa pieza no va en este cálculo (p. ej. el cable con anillo)
    const gs = x.k === k ? GRUPOS_MAT[k] : (GRUPOS_MAT[k] || GRUPOS_MAT[x.k]);   // osb_sup: sólo su capa
    for (const g of gs) if (!grupos.includes(g)) grupos.push(g);
    const r = renglonMat(x, NOMBRES_MAT, f);
    let cds = cotasDe(k, P, C); if (!cds.length && x.k !== k) cds = cotasDe(x.k, P, C); cotas.push(...cds);   // pieza3d-6: una por cada tamaño distinto
    nombres.push(r.nombre);
    medidas.push([r.nombre, [r.cant, r.detalle].filter(Boolean).join(" · ")]);
  }
  if (!grupos.length) return { ok: false, motivo: "Esta pieza no va en el cálculo vinculado (su configuración no la lleva)." };
  for (const g of grupos) if (desp[g]) { telas.push(desp[g]); medidas.push([desp[g].nombre + " · desplegada", medidasTela(desp[g]).join(" · ")]); }
  return { ok: true, P, C, claves: ks, grupos, telas, medidas, cotas, nombre: nombres.join(" + ") };
}

// Arma el visor dentro de `raiz`. Devuelve { destruir }.
export async function mostrar(raiz, ficha, opciones = {}) {
  raiz.innerHTML = `<div class="tabs" id="z-modos"></div>
    <div id="z-caja" style="height:52vh;min-height:260px;border-radius:8px;overflow:hidden;background:#1d1a17"></div>
    <div id="z-plano" style="display:none"></div>
    <table class="t" style="margin-top:.7rem">${ficha.medidas.map(([k, v]) => `<tr><td class="gris">${esc(k)}</td><td>${esc(v)}</td></tr>`).join("")}</table>`;
  const modos = [...((ficha.cotas || []).length ? [["cotas", "Una pieza, con cotas"]] : []), ["sola", "Todas en su lugar"], ["conjunto", "En el conjunto"]];
  // pieza3d-5: en una tela, lo primero es su plano 2D para el taller
  const planosModos = ficha.telas.map((d) => ["plano:" + d.g, ficha.telas.length > 1 ? "Plano 2D · " + (d.forma === "rect" ? "muro" : "techo") : "Plano 2D para el taller"]);
  modos.unshift(...planosModos);
  const barra = raiz.querySelector("#z-modos");
  barra.innerHTML = modos.map(([k, t], i) => `<button data-m="${esc(k)}" class="${i ? "" : "on"}">${esc(t)}</button>`).join("");
  const caja = raiz.querySelector("#z-caja"), zp = raiz.querySelector("#z-plano");
  let anchoB = opciones.anchoBobina || 1.4, solape = 0.04;
  const pintarPlano = (g) => {
    const d = ficha.telas.find((x) => x.g === g); if (!d) return;
    const D = panosDe(d, anchoB, solape);
    zp.innerHTML = `<div style="display:flex;gap:.6rem;flex-wrap:wrap;align-items:flex-end;margin:.2rem 0 .5rem;font-size:.82rem">
        <label style="display:grid;gap:.15rem">Ancho de la bobina (m)<input id="z-ancho" type="number" step="0.01" min="0.3" value="${anchoB}" style="width:7rem"></label>
        <label style="display:grid;gap:.15rem">Solape (cm)<input id="z-solape" type="number" step="0.5" min="0" value="${Math.round(solape * 1000) / 10}" style="width:6rem"></label>
        <button class="btn" type="button" id="z-bajar">Descargar el plano</button></div>
      <div style="background:var(--ink2, #242019);border:1px solid var(--line, #35302a);border-radius:8px;padding:.4rem;overflow-x:auto"><div style="min-width:560px">${svgTela(d, { ancho: anchoB, solape })}</div></div>
      <p class="gris" style="font-size:.78rem;margin:.4rem 0">Se sueldan los paños (de abajo hacia arriba, cada uno pisa ${Math.round(solape * 100)} cm al anterior) y después se traza y se corta la forma: con un cordel desde el centro marcado, el radio de afuera y el del agujero${d.cono ? "; el corte va por la línea roja y la lengüeta queda a su izquierda" : d.forma === "rect" ? "; las vueltas cierran el perímetro con su solape" : "; la abertura se marca con su cuerda"}.</p>
      <table class="t" style="margin-top:.3rem"><tr><td class="gris">Paño</td><td class="gris">Largo</td><td class="gris">Desde el borde izquierdo</td></tr>${D.panos.map((p) =>
        `<tr><td>${p.n}</td><td>${fm(p.largo)} m</td><td>${fm(Math.max(0, p.x0 - (d.forma === "rect" ? p.x0 : -d.rExt)))} m</td></tr>`).join("")}
        <tr><td><b>Total</b></td><td><b>${fm(D.total, 1)} m</b></td><td class="gris">de bobina de ${fm(anchoB)} m</td></tr></table>`;
    zp.querySelector("#z-ancho").onchange = (e) => { const v = parseFloat(e.target.value); if (v > solape && v < 6) { anchoB = v; pintarPlano(g); } };
    zp.querySelector("#z-solape").onchange = (e) => { const v = parseFloat(e.target.value) / 100; if (v >= 0 && v < anchoB) { solape = v; pintarPlano(g); } };
    zp.querySelector("#z-bajar").onclick = () => {
      const url = URL.createObjectURL(new Blob([svgTela(d, { ancho: anchoB, solape, imprimir: true })], { type: "image/svg+xml" }));
      const a = document.createElement("a"); a.href = url; a.download = `${d.nombre.replace(/[^\wáéíóúñ ,.-]+/gi, "").trim() || "tela"} · plano.svg`;
      document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 2000);
    };
  };
  const planos = {}; for (const d of ficha.telas) planos[d.g] = planoDe(d, f);
  let vista;
  try {
    const vis = Object.fromEntries(Object.keys(planos).map((g) => ["plano:" + g, false]));
    (ficha.cotas || []).forEach((_, i) => { vis["cota:" + i] = false; });
    vista = await montar(caja, ficha.P, ficha.C, vis, planos, ficha.cotas || []);
  } catch (e) { caja.innerHTML = `<div class="empty" style="padding:1rem">No se pudo cargar el 3D (¿sin conexión?). Las medidas están abajo${ficha.telas.length ? "; el plano 2D de la tela anda igual" : ""}.</div>`; if (!ficha.telas.length) return { destruir() {} }; vista = null; }
  const aplicar = (m) => {
    const plano = m.startsWith("plano:") ? m.slice(6) : null;
    // pieza3d-5: el plano de una tela es 2D: se esconde el 3D y se dibuja aparte
    caja.style.display = plano ? "none" : ""; zp.style.display = plano ? "" : "none";
    if (plano) { pintarPlano(plano); return; }
    if (!vista) return;
    const conCotas = m === "cotas", ks = (ficha.cotas || []).map((_, i) => "cota:" + i);
    vista.solo(plano || conCotas ? [] : m === "conjunto" ? null : ficha.grupos);
    for (const g of Object.keys(planos)) vista.ver("plano:" + g, g === plano);
    for (const k of ks) vista.ver(k, conCotas);
    vista.resaltar(!plano && m === "conjunto" ? ficha.grupos : []);
    if (conCotas) vista.encuadrarA(ks);
    else if (plano) vista.arriba(Math.max(planos[plano].ancho, planos[plano].alto));
    else if (m === "sola") vista.encuadrarA(ficha.grupos); else vista.encuadrar();
  };
  aplicar(modos[0][0]);
  barra.addEventListener("click", (ev) => {
    const b = ev.target.closest("[data-m]"); if (!b) return;
    barra.querySelectorAll("button").forEach((x) => x.classList.toggle("on", x === b));
    aplicar(b.dataset.m);
  });
  return { destruir() { try { vista.destruir(); } catch (e) { /* ya estaba */ } } };
}


// ── EL PLANO 2D DE UNA TELA, para el taller (pieza3d-5) ──
// `d` es una tela de desplegados() (calculo-geo.js). Coordenadas en metros, centro del círculo en (0, 0), y hacia arriba.
// Sector y círculo: el anillo entre rInt y rExt, abierto `360 − ang` grados centrado arriba (la lona de una pieza es el
// círculo entero: el corte va arriba y la lengüeta, de `cono` a 360°, a su izquierda). Muro: el rectángulo 2π R × alto.
const fm = (n, k = 2) => Number(n).toLocaleString("es-UY", { minimumFractionDigits: k, maximumFractionDigits: k });
function formaDe(d) {
  if (d.forma === "rect") {
    const w = d.ancho, h = d.alto;
    return { dentro: (x, y) => Math.abs(x) <= w / 2 && Math.abs(y) <= h / 2, x0: -w / 2, x1: w / 2, y0: -h / 2, y1: h / 2 };
  }
  const gap = Math.max(0, 360 - d.ang);
  const dentro = (x, y) => { const r = Math.hypot(x, y); if (r < d.rInt - 1e-9 || r > d.rExt + 1e-9) return false;
    const t = ((Math.atan2(x, y) * 180 / Math.PI) + 360) % 360; return t >= gap / 2 - 1e-9 && t <= 360 - gap / 2 + 1e-9; };
  const y1 = gap <= 0 ? d.rExt : Math.max(d.rInt * Math.cos(gap / 2 * Math.PI / 180), d.rExt * Math.cos(gap / 2 * Math.PI / 180), gap >= 180 ? 0 : -Infinity);
  return { dentro, x0: -d.rExt, x1: d.rExt, y0: -d.rExt, y1: gap >= 180 ? Math.max(0, d.rExt * Math.cos(gap / 2 * Math.PI / 180)) : y1, gap };
}
// Los paños: tiras horizontales de la bobina (ancho `ancho`, pisadas `solape`), de abajo hacia arriba; cada una del largo que
// ocupa la forma en su franja (se sueldan las tiras y después se corta la forma). En el muro, vueltas a lo largo del perímetro.
export function panosDe(d, ancho = 1.4, solape = 0.04) {
  if (!(ancho > solape) || !(ancho > 0.2)) return { panos: [], total: 0 };
  const F = formaDe(d), paso = ancho - solape, panos = [];
  for (let y = F.y0, i = 1; y < F.y1 - 1e-6 && i <= 200; y += paso, i++) {
    const ya = y, yb = Math.min(F.y1, y + ancho);
    if (d.forma === "rect") { panos.push({ n: i, y0: ya, y1: yb, x0: F.x0, x1: F.x1, largo: F.x1 - F.x0 + solape }); continue; }
    let x0 = Infinity, x1 = -Infinity;
    const ys = Array.from({ length: 9 }, (_, k) => ya + (yb - ya) * k / 8);
    for (let x = F.x0; x <= F.x1 + 1e-9; x += 0.005) if (ys.some((yy) => F.dentro(x, yy))) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); }
    if (x1 > x0) panos.push({ n: i, y0: ya, y1: yb, x0, x1, largo: Math.ceil((x1 - x0) * 100) / 100 });
  }
  return { panos, total: panos.reduce((a, p) => a + p.largo, 0), ancho, solape };
}
// El nombre de un material de compra trae el ancho de su bobina («bobina de 50 × 1,42 m», «rollo de 0,91 × 30,5 m»): el menor.
export function anchoDeBobina(nombre) {
  const m = String(nombre || "").match(/(\d+(?:[.,]\d+)?)\s*[×x]\s*(\d+(?:[.,]\d+)?)\s*m\b/);
  if (!m) return null;
  const a = parseFloat(m[1].replace(",", ".")), b = parseFloat(m[2].replace(",", "."));
  const w = Math.min(a, b); return w > 0.3 && w < 5 ? w : null;
}
// El dibujo. `imprimir`: blanco y negro, para el papel; si no, con los colores de la página.
export function svgTela(d, { ancho = 1.4, solape = 0.04, imprimir = false } = {}) {
  const F = formaDe(d), D = panosDe(d, ancho, solape);
  const col = imprimir ? { fondo: "#ffffff", tela: "#e8efe6", borde: "#1d3b2a", leng: "#f3dcb8", texto: "#111111", cota: "#333333", pano: "#6b7f70", corte: "#b2401c" }
    : { fondo: "transparent", tela: "rgba(111,150,120,.18)", borde: "var(--wool, #efe8da)", leng: "rgba(220,169,107,.28)", texto: "var(--wool, #efe8da)", cota: "var(--dim, #a89e8c)", pano: "var(--dim, #a89e8c)", corte: "#e07a4f" };
  const W = 760, mx = 40, der = 190, S = (W - mx - der) / (F.x1 - F.x0);
  const H = (F.y1 - F.y0) * S + 170;
  const X = (x) => mx + (x - F.x0) * S, Y = (y) => 80 + (F.y1 - y) * S, r1 = (v) => v.toFixed(1);
  const T = (x, y, t, a = "middle", c = col.texto, fs = 16) => `<text x="${r1(x)}" y="${r1(y)}" text-anchor="${a}" fill="${c}" font-size="${fs}" font-family="IBM Plex Mono, ui-monospace, monospace">${esc(t)}</text>`;
  const Ln = (x1, y1, x2, y2, c = col.cota, w = 1, dash = "") => `<line x1="${r1(x1)}" y1="${r1(y1)}" x2="${r1(x2)}" y2="${r1(y2)}" stroke="${c}" stroke-width="${w}"${dash ? ` stroke-dasharray="${dash}"` : ""}/>`;
  let g = `<rect x="0" y="0" width="${W}" height="${r1(H)}" fill="${col.fondo}"/>`;
  // las franjas de los paños, detrás
  for (const p of D.panos) {
    g += `<rect x="${r1(X(F.x0))}" y="${r1(Y(p.y1))}" width="${r1((F.x1 - F.x0) * S)}" height="${r1((p.y1 - p.y0) * S)}" fill="none" stroke="${col.pano}" stroke-width=".8" stroke-dasharray="5 4"/>`;
    g += T(X(F.x1) + 10, Y((p.y0 + p.y1) / 2) + 4, `${p.n} · ${fm(p.largo)} m`, "start", col.texto, 15);
  }
  const P = (r, t) => { const a = t * Math.PI / 180; return [X(r * Math.sin(a)), Y(r * Math.cos(a))]; };   // t: grados desde arriba, horario
  if (d.forma === "rect") {
    g += `<rect x="${r1(X(F.x0))}" y="${r1(Y(F.y1))}" width="${r1((F.x1 - F.x0) * S)}" height="${r1((F.y1 - F.y0) * S)}" fill="${col.tela}" stroke="${col.borde}" stroke-width="1.6"/>`;
    g += Ln(X(F.x0), Y(F.y0) + 22, X(F.x1), Y(F.y0) + 22) + T((X(F.x0) + X(F.x1)) / 2, Y(F.y0) + 40, `largo ${fm(d.ancho)} m (2π R) + el solape del cierre`);
    g += Ln(X(F.x0) - 18, Y(F.y0), X(F.x0) - 18, Y(F.y1)) + T(X(F.x0) - 10, Y(F.y1) - 10, `alto ${fm(d.alto)} m`, "start");
  } else {
    const g2 = F.gap / 2, arco = (r, a, b, sweep = 1) => { const [x1, y1] = P(r, a), [x2, y2] = P(r, b); return `A${r1(r * S)} ${r1(r * S)} 0 ${Math.abs(b - a) > 180 ? 1 : 0} ${sweep} ${r1(x2)} ${r1(y2)}`; };
    if (F.gap > 0) {
      const [a1x, a1y] = P(d.rExt, g2), [b1x, b1y] = P(d.rInt, 360 - g2), [a2x, a2y] = P(d.rInt, g2);
      g += `<path d="M${r1(a2x)} ${r1(a2y)} L${r1(a1x)} ${r1(a1y)} ${arco(d.rExt, g2, 360 - g2)} L${r1(b1x)} ${r1(b1y)} ${d.rInt > 0 ? arco(d.rInt, 360 - g2, g2, 0) : ""} Z" fill="${col.tela}" stroke="${col.borde}" stroke-width="1.6"/>`;
      const [p1x, p1y] = P(d.rExt, g2), [p2x, p2y] = P(d.rExt, 360 - g2);
      g += Ln(p1x, p1y, p2x, p2y, col.corte, 1, "3 3") + T((p1x + p2x) / 2, Math.min(p1y, p2y) - 8, `abertura: cuerda ${fm(2 * d.rExt * Math.sin(F.gap / 2 * Math.PI / 180))} m`, "middle", col.corte, 15);
    } else {
      g += `<circle cx="${r1(X(0))}" cy="${r1(Y(0))}" r="${r1(d.rExt * S)}" fill="${col.tela}" stroke="${col.borde}" stroke-width="1.6"/>`;
      if (d.cono && d.cono < 360) {   // la lengüeta, de `cono` a 360°, y el corte arriba
        const [l1x, l1y] = P(d.rInt, d.cono), [l2x, l2y] = P(d.rExt, d.cono), [l3x, l3y] = P(d.rExt, 360), [l4x, l4y] = P(d.rInt, 360);
        g += `<path d="M${r1(l1x)} ${r1(l1y)} L${r1(l2x)} ${r1(l2y)} ${arco(d.rExt, d.cono, 360)} L${r1(l4x)} ${r1(l4y)} ${arco(d.rInt, 360, d.cono, 0)} Z" fill="${col.leng}" stroke="${col.borde}" stroke-width=".8"/>`;
        const [m1x, m1y] = P((d.rInt + d.rExt) / 2, (d.cono + 360) / 2);
        g += T(m1x, m1y, `lengüeta ${fm(360 - d.cono, 1)}°`, "middle", col.texto, 15);
        g += Ln(...P(d.rInt, d.cono), ...P(d.rExt, d.cono), col.borde, 1, "6 3");
      }
      g += Ln(...P(d.rInt, 0), ...P(d.rExt, 0), col.corte, 2.2) + T(P(d.rExt, 0)[0] + 6, P(d.rExt, 0)[1] + 16, "corte", "start", col.corte, 15);
    }
    if (d.rInt > 0.01) g += `<circle cx="${r1(X(0))}" cy="${r1(Y(0))}" r="${r1(d.rInt * S)}" fill="${imprimir ? col.fondo : "var(--ink, #181614)"}" stroke="${col.borde}" stroke-width="1.2"/>`;
    // radios y ángulo
    const tm = F.gap > 0 ? 180 : (d.cono ? d.cono / 2 : 180);
    g += Ln(X(0), Y(0), ...P(d.rExt, tm + 25), col.texto, 1) + T(...((q) => [q[0], q[1] - 6])(P(d.rExt * 0.62, tm + 25)), `R ${fm(d.rExt, 3)} m`, "middle", col.texto, 16);
    if (d.rInt > 0.01) g += Ln(X(0), Y(0), ...P(d.rInt, tm - 35), col.texto, 1) + T(X(0), Y(0) + 4, `r ${fm(d.rInt, 3)} m`, "middle", col.texto, 15);
    const [cx, cy] = P((d.rInt + d.rExt) / 2, tm - 60);
    g += T(cx, cy, d.cono ? `cono cerrado ${fm(d.cono, 1)}°` : `abre ${fm(d.ang, 1)}°`, "middle", col.texto, 15);
    g += `<circle cx="${r1(X(0))}" cy="${r1(Y(0))}" r="2.5" fill="${col.corte}"/>`;
    // la caja que ocupa
    g += Ln(X(F.x0), Y(F.y0) + 22, X(F.x1), Y(F.y0) + 22) + T((X(F.x0) + X(F.x1)) / 2, Y(F.y0) + 40, `ocupa ${fm(F.x1 - F.x0)} × ${fm(F.y1 - F.y0)} m · borde exterior ${fm(d.arcoExt)} m`);
  }
  g += T(W - der + 10, 24, `paños de ${fm(ancho)} m`, "start", col.texto, 15) + T(W - der + 10, 44, `solape ${Math.round(solape * 100)} cm · ${fm(D.total, 1)} m`, "start", col.cota, 13);
  return `<svg class="plano-tela" viewBox="0 0 ${W} ${r1(H)}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${esc(d.nombre)}, desplegada">${g}</svg>`;
}

