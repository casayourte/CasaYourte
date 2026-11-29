// pieza3d.js — el 3D de UNA pieza de la lista de materiales (pieza3d-1, 27-nov-2026, Mauro).
// pieza3d-2 (28-nov-2026, Mauro: «hay materiales mal referenciados al dibujo»): un material puede ser VARIAS piezas
// (una lista de claves: «Doble cinta del muro y cinta del alero»); «Sola» muestra sólo esas piezas (las de su `sub`)
// y la cámara va a ellas, no a la yurta entera.
// El render es el del proyecto (calculo-3d.js): acá sólo se elige qué parte mostrar. Las telas, además, se ven
// DESPLEGADAS en el piso (la forma que se corta en el taller), con sus medidas.
import { calc, materiales, NOMBRES_MAT, renglonMat, desplegados } from "./calculo-geo.js";
import { montar, GRUPOS_MAT, planoDe, cotaDe, cotasDe } from "./calculo-3d.js";

export const SELLO_PIEZA3D = "pieza3d-8";
// pieza3d-8 (29-nov-2026, Mauro: «al plano 2D del cono hay que agregarle los componentes… al costado en el dibujo»): la lona LAZADA (geo-20) en su plano: las bandas de ojales sobre A y B, los ojales, la cuerda del radio de cierre, la línea donde se suelda la banda de cierre, qué paño va encima en cada costura, y al costado las dos piezas (cómo se cortan y se hacen) con flechas a su lugar.
// pieza3d-7 (28-nov-2026, Mauro: «dame una lámina 2D por tamaño»): la vista «Láminas 2D por tamaño»: por cada tamaño distinto de una pieza, su lámina (svgLamina) con el largo y la sección acotados, para imprimir en blanco y negro o descargar; todas juntas en un archivo (svgLaminas).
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

// Las láminas de una ficha: una por cada pieza con cotas (un tamaño), con su título «Material · tamaño 2 de 3» y su nombre de archivo.
export function laminasDe(ficha) {
  const cds = (ficha.cotas || []).filter((c) => c && c.lam), tot = {}, n = {};
  for (const c of cds) tot[c.k] = (tot[c.k] || 0) + 1;
  return cds.map((cd) => {
    n[cd.k] = (n[cd.k] || 0) + 1;
    const nombre = NOMBRES_MAT[cd.k] || cd.k, extra = tot[cd.k] > 1 ? ` · tamaño ${n[cd.k]} de ${tot[cd.k]}` : "";
    return { cd, titulo: nombre + extra, cantidad: cd.lam.tipo === "barra" ? cd.lam.nota : "", archivo: (nombre + extra).replace(/[^\wáéíóúñ ,.·-]+/gi, "").trim() };
  });
}

// Arma el visor dentro de `raiz`. Devuelve { destruir }.
export async function mostrar(raiz, ficha, opciones = {}) {
  raiz.innerHTML = `<div class="tabs" id="z-modos"></div>
    <div id="z-caja" style="height:52vh;min-height:260px;border-radius:8px;overflow:hidden;background:#1d1a17"></div>
    <div id="z-plano" style="display:none"></div>
    <table class="t" style="margin-top:.7rem">${ficha.medidas.map(([k, v]) => `<tr><td class="gris">${esc(k)}</td><td>${esc(v)}</td></tr>`).join("")}</table>`;
  const laminas = laminasDe(ficha);
  const modos = [...((ficha.cotas || []).length ? [["cotas", "Una pieza, con cotas"]] : []), ...(laminas.length ? [["laminas", laminas.length > 1 ? "Láminas 2D por tamaño" : "Lámina 2D"]] : []), ["sola", "Todas en su lugar"], ["conjunto", "En el conjunto"]];
  // pieza3d-5: en una tela, lo primero es su plano 2D para el taller
  const planosModos = ficha.telas.map((d) => ["plano:" + d.g, ficha.telas.length > 1 ? "Plano 2D · " + (d.forma === "rect" ? "muro" : "techo") : "Plano 2D para el taller"]);
  modos.unshift(...planosModos);
  const barra = raiz.querySelector("#z-modos");
  barra.innerHTML = modos.map(([k, t], i) => `<button data-m="${esc(k)}" class="${i ? "" : "on"}">${esc(t)}</button>`).join("");
  const caja = raiz.querySelector("#z-caja"), zp = raiz.querySelector("#z-plano");
  let anchoB = opciones.anchoBobina || 1.4, solape = 0.04;
  const Zl = (ficha.telas.find((t) => t.lazado && t.cono) || {}).lazado;   // pieza3d-8: la lona lazada trae su solape y su bobina
  if (Zl) { solape = Zl.sol; if (!opciones.anchoBobina) anchoB = Zl.bob; }
  const pintarPlano = (g) => {
    const d = ficha.telas.find((x) => x.g === g); if (!d) return;
    const D = panosDe(d, anchoB, solape);
    zp.innerHTML = `<div style="display:flex;gap:.6rem;flex-wrap:wrap;align-items:flex-end;margin:.2rem 0 .5rem;font-size:.82rem">
        <label style="display:grid;gap:.15rem">Ancho de la bobina (m)<input id="z-ancho" type="number" step="0.01" min="0.3" value="${anchoB}" style="width:7rem"></label>
        <label style="display:grid;gap:.15rem">Solape (cm)<input id="z-solape" type="number" step="0.5" min="0" value="${Math.round(solape * 1000) / 10}" style="width:6rem"></label>
        <button class="btn" type="button" id="z-bajar">Descargar el plano</button></div>
      <div style="background:var(--ink2, #242019);border:1px solid var(--line, #35302a);border-radius:8px;padding:.4rem;overflow-x:auto"><div style="min-width:${d.lazado && d.cono ? 880 : 560}px">${svgTela(d, { ancho: anchoB, solape })}</div></div>
      <p class="gris" style="font-size:.78rem;margin:.4rem 0">Se sueldan los paños (de abajo hacia arriba, cada uno pisa ${Math.round(solape * 100)} cm al anterior) y después se traza y se corta la forma: con un cordel desde el centro marcado, el radio de afuera y el del agujero${d.cono ? "; el corte va por la línea roja y la lengüeta queda a su izquierda" : d.forma === "rect" ? "; las vueltas cierran el perímetro con su solape" : "; la abertura se marca con su cuerda"}.</p>
      <table class="t" style="margin-top:.3rem"><tr><td class="gris">Paño</td><td class="gris">Largo</td><td class="gris">Desde el borde izquierdo</td></tr>${D.panos.map((p) =>
        `<tr><td>${p.n}</td><td>${fm(p.largo)} m</td><td>${fm(Math.max(0, p.x0 - (d.forma === "rect" ? p.x0 : -d.rExt)))} m</td></tr>`).join("")}
        ${d.lazado && d.cono ? (() => { const Z = d.lazado, mB = Math.ceil(2 / Math.max(1, Math.floor(anchoB / Z.banda.corte))) * Z.banda.largo, nC = Math.max(1, Math.floor(anchoB / Z.ancho)), mC = Z.largo / nC + Z.sol;
          return `<tr><td>Bandas de ojales</td><td>${fm(mB)} m</td><td class="gris">2 tiras de ${fm(Z.banda.corte * 100, 0)} cm × ${fm(Z.banda.largo)} m</td></tr>
            <tr><td>Banda de cierre</td><td>${fm(mC)} m</td><td class="gris">${nC} tira${nC > 1 ? "s" : ""} de ${fm(Z.ancho * 100, 1)} cm, unidas con ${fm(Z.sol * 100, 0)} cm</td></tr>
            <tr><td><b>Total</b></td><td><b>${fm(D.total + mB + mC, 1)} m</b></td><td class="gris">de bobina de ${fm(anchoB)} m</td></tr></table>
            <ol style="font-size:.82rem;margin:.6rem 0;padding-left:1.2rem;display:grid;gap:.3rem">
              <li>Se sueldan los paños; en cada costura va <b>encima el más cercano al centro</b>, para que el agua pase por arriba del solape.</li>
              <li>Con un cordel desde el centro: el radio de afuera (${fm(d.rExt, 3)} m) y el del agujero (${fm(d.rInt, 3)} m). Se tira <b>A</b>, el radio del corte (todavía no se corta).</li>
              <li>Desde la punta de A en el borde se mide la <b>cuerda de ${fm(Z.cuerda, 3)} m</b> (en el agujero, ${fm(Z.cuerdaInt, 3)} m): ahí pasa el radio de cierre.</li>
              <li><b>B</b> es una paralela al radio de cierre, a ${fm(Z.gap * 100, 0)} cm hacia la pieza: dos puntos (cerca del agujero y del borde) y se unen con tiza. No es un radio.</li>
              <li>Las bandas de ojales se cortan de ${fm(Z.banda.corte * 100, 0)} cm, se doblan ${fm(Z.dob * 100, 0)} cm, se remachan los ojales (${Z.n_ojales} por banda, cada ≈ ${fm(Z.paso * 100, 0)} cm) y se termosueldan con ${fm(Z.sol * 100, 0)} cm: la de A pegada al corte con el doblez afuera, la de B sobre su línea con el doblez hacia A, los ojales enfrentados (a la misma distancia del centro).</li>
              <li>Se corta por A, se cierra el cono con la lengüeta pegada debajo y se laza (≈ ${fm(Z.cordon, 1)} m de cordón).</li>
              <li>Con el cono cerrado se suelda la banda de cierre por debajo, ${fm(Z.sol * 100, 0)} cm adentro del borde (la línea azul), dando toda la vuelta y pisándose ${fm(Z.solape * 100, 0)} cm en el lazado; la soga (≈ ${fm(Z.soga, 1)} m) sale por los dos extremos y se ata a la estructura.</li>
            </ol>`; })()
        : `<tr><td><b>Total</b></td><td><b>${fm(D.total, 1)} m</b></td><td class="gris">de bobina de ${fm(anchoB)} m</td></tr></table>`}`;
    zp.querySelector("#z-ancho").onchange = (e) => { const v = parseFloat(e.target.value); if (v > solape && v < 6) { anchoB = v; pintarPlano(g); } };
    zp.querySelector("#z-solape").onchange = (e) => { const v = parseFloat(e.target.value) / 100; if (v >= 0 && v < anchoB) { solape = v; pintarPlano(g); } };
    zp.querySelector("#z-bajar").onclick = () => {
      const url = URL.createObjectURL(new Blob([svgTela(d, { ancho: anchoB, solape, imprimir: true })], { type: "image/svg+xml" }));
      const a = document.createElement("a"); a.href = url; a.download = `${d.nombre.replace(/[^\wáéíóúñ ,.-]+/gi, "").trim() || "tela"} · plano.svg`;
      document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 2000);
    };
  };
  const bajar = (svg, nombre) => {
    const url = URL.createObjectURL(new Blob([svg], { type: "image/svg+xml" })), a = document.createElement("a");
    a.href = url; a.download = nombre + ".svg"; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 2000);
  };
  // pieza3d-7: las láminas 2D, una por tamaño; se descargan en blanco y negro (una por una, o todas en un archivo)
  const pintarLaminas = () => {
    zp.innerHTML = `<div style="display:flex;gap:.6rem;flex-wrap:wrap;align-items:center;margin:.2rem 0 .5rem;font-size:.82rem">
        <span class="gris">${laminas.length > 1 ? "Una lámina por cada tamaño distinto, con su largo y su sección acotados." : "La lámina de la pieza, con sus medidas acotadas."}</span>
        ${laminas.length > 1 ? '<button class="btn" type="button" id="z-bajar-todas">Descargar todas (un archivo)</button>' : ""}</div>` +
      laminas.map((it, i) => `<div style="background:var(--ink2, #242019);border:1px solid var(--line, #35302a);border-radius:8px;padding:.4rem;margin-bottom:.6rem;overflow-x:auto">
        <div style="min-width:560px">${svgLamina(it.cd, { titulo: it.titulo, cantidad: it.cantidad })}</div>
        <div style="text-align:right;margin-top:.3rem"><button class="btn" type="button" data-lam="${i}">Descargar esta lámina</button></div></div>`).join("");
    zp.querySelectorAll("[data-lam]").forEach((b) => { b.onclick = () => { const it = laminas[+b.dataset.lam]; bajar(svgLamina(it.cd, { titulo: it.titulo, cantidad: it.cantidad, imprimir: true }), it.archivo + " · lámina"); }; });
    const bt = zp.querySelector("#z-bajar-todas"); if (bt) bt.onclick = () => bajar(svgLaminas(laminas, { imprimir: true }), (ficha.nombre || "piezas").replace(/[^\wáéíóúñ ,.·-]+/gi, "").trim() + " · láminas");
  };
  const planos = {}; for (const d of ficha.telas) planos[d.g] = planoDe(d, f);
  let vista;
  try {
    const vis = Object.fromEntries(Object.keys(planos).map((g) => ["plano:" + g, false]));
    (ficha.cotas || []).forEach((_, i) => { vis["cota:" + i] = false; });
    vista = await montar(caja, ficha.P, ficha.C, vis, planos, ficha.cotas || []);
  } catch (e) { caja.innerHTML = `<div class="empty" style="padding:1rem">No se pudo cargar el 3D (¿sin conexión?). Las medidas están abajo${ficha.telas.length ? "; el plano 2D de la tela anda igual" : ""}.</div>`; if (!ficha.telas.length) return { destruir() {} }; vista = null; }
  const aplicar = (m) => {
    if (m === "laminas") { caja.style.display = "none"; zp.style.display = ""; pintarLaminas(); return; }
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
// ── La lona LAZADA sobre el plano (pieza3d-8, 29-nov-2026, geo-20) y, al costado, las piezas que se le agregan ──
// A es el propio corte (x = 0 hacia arriba, la pieza a la derecha); B, una paralela al radio de cierre (`cono` grados) corrida
// hacia la pieza. Las bandas de ojales: el doblez (con los ojales) y sus 5 cm de soldadura; en A el doblez sale afuera del
// corte, en B mira hacia A. La banda de cierre se marca donde se suelda (5 cm adentro del borde, por debajo), y se dibuja
// aparte porque es recta: se suelda con el cono ya cerrado.
function lazado(d, Z, { X, Y, S, T, Ln, P, col, imprimir, x0, H }) {
  const r1 = (v) => v.toFixed(1), cm = (v) => `${fm(v * 100, (v * 100) % 1 ? 1 : 0)} cm`;
  const ph = d.cono * Math.PI / 180, u = [Math.sin(ph), Math.cos(ph)], tn = [Math.cos(ph), -Math.sin(ph)];
  const enA = (s2, o) => [o, s2], enB = (s2, o) => [s2 * u[0] - o * tn[0], s2 * u[1] - o * tn[1]];
  const sDe = (r, o) => Math.sqrt(Math.max(0, r * r - o * o)), pt = (q) => `${r1(X(q[0]))} ${r1(Y(q[1]))}`;
  const naranja = imprimir ? "#555555" : "#d9822b", azul = imprimir ? "#222222" : "#5b9bd5";
  const tira = (f, o1, o2, op) => { const m = Math.max(Math.abs(o1), Math.abs(o2)), a = sDe(d.rInt, m) + 0.02, b = sDe(d.rExt, m) - 0.02;
    return `<path d="M${[f(a, o1), f(b, o1), f(b, o2), f(a, o2)].map(pt).join(" L")} Z" fill="${naranja}" fill-opacity="${op}" stroke="${naranja}" stroke-width=".8"/>`; };
  let g = "";
  // la línea de la banda de cierre: 5 cm adentro del borde, sobre el cono (no sobre la lengüeta)
  const arco = []; for (let k = 0; k <= 90; k++) { const t = d.cono * k / 90 * Math.PI / 180; arco.push([(d.rExt - Z.sol) * Math.sin(t), (d.rExt - Z.sol) * Math.cos(t)]); }
  g += `<path d="M${arco.map(pt).join(" L")}" fill="none" stroke="${azul}" stroke-width="1.6" stroke-dasharray="7 4"/>`;
  // la cuerda que marca el radio de cierre
  const pa = P(d.rExt, 0), pc = P(d.rExt, d.cono);
  g += Ln(pa[0], pa[1], pc[0], pc[1], col.texto, 1, "2 3") + T((pa[0] + pc[0]) / 2, Math.min(pa[1], pc[1]) - 26, `cuerda ${fm(Z.cuerda, 3)} m`, "middle", col.texto, 14);
  // las bandas de ojales
  g += tira(enA, -Z.dob, 0, .8) + tira(enA, 0, Z.sol, .3);
  g += tira(enB, Z.gap, Z.gap + Z.dob, .8) + tira(enB, Z.gap + Z.dob, Z.gap + Z.dob + Z.sol, .3);
  for (let i = 0; i < Z.n_ojales; i++) { const s2 = Z.s0 + (Z.s1 - Z.s0) * i / Math.max(1, Z.n_ojales - 1);
    for (const q of [enA(s2, -Z.dob / 2), enB(s2, Z.dB)]) g += `<circle cx="${r1(X(q[0]))}" cy="${r1(Y(q[1]))}" r="2.6" fill="${imprimir ? "#fff" : "var(--ink, #181614)"}" stroke="${col.texto}" stroke-width="1"/>`; }
  const qa = enA(d.rExt * 0.55, Z.sol), qb = enB(d.rExt * 0.5, Z.gap + Z.dob + Z.sol);
  g += T(X(qa[0]) + 8, Y(qa[1]), "A", "start", col.corte, 18) + T(X(qb[0]) + 8, Y(qb[1]) + 6, "B", "start", naranja, 18);
  // ── al costado ──
  const xw = 190, k = 480;
  let y = 40;
  g += Ln(x0 - 14, 20, x0 - 14, H - 20, col.cota, .6);
  g += T(x0, y, "1 · Bandas de ojales (2: A y B)", "start", col.texto, 16); y += 20;
  g += T(x0, y, `se cortan de ${cm(Z.banda.corte)} × ${fm(Z.banda.largo)} m`, "start", col.cota, 13); y += 12;
  const hp = Z.dob * k, hs = Z.sol * k, y1 = y;
  g += `<rect x="${x0}" y="${r1(y)}" width="${xw}" height="${r1(hp)}" fill="${naranja}" fill-opacity=".2" stroke="${col.texto}" stroke-width=".6"/>`;
  g += `<rect x="${x0}" y="${r1(y + hp)}" width="${xw}" height="${r1(hp)}" fill="${naranja}" fill-opacity=".75" stroke="${col.texto}" stroke-width=".6"/>`;
  g += `<rect x="${x0}" y="${r1(y + 2 * hp)}" width="${xw}" height="${r1(hs)}" fill="${naranja}" fill-opacity=".3" stroke="${col.texto}" stroke-width=".6"/>`;
  g += Ln(x0, y + hp, x0 + xw, y + hp, col.texto, 1.2, "6 3");
  for (let q = 0; x0 + 22 + q * Z.paso * k < x0 + xw; q++) g += `<circle cx="${r1(x0 + 22 + q * Z.paso * k)}" cy="${r1(y + 1.5 * hp)}" r="7" fill="${imprimir ? "#fff" : "var(--ink, #181614)"}" stroke="${col.texto}"/>`;
  g += T(x0 + xw + 6, y + hp / 2 + 5, `${cm(Z.dob)} se dobla`, "start", col.texto, 13);
  g += T(x0 + xw + 6, y + 1.5 * hp + 5, `${cm(Z.dob)} doble: ojal`, "start", col.texto, 13);
  g += T(x0 + xw + 6, y + 2 * hp + hs / 2 + 5, `${cm(Z.sol)} a la lona`, "start", col.texto, 13);
  y += 2 * hp + hs + 22;
  for (const t of [`ojales cada ≈ ${cm(Z.paso)}, ${Z.n_ojales} por banda,`, "remachados con la banda ya doblada.", "En A el doblez sale afuera del corte;", "en B mira hacia A. Cerrado: " + cm(Z.gap) + "."]) { g += T(x0, y, t, "start", col.cota, 13); y += 17; }
  const qA = enA(d.rExt * 0.85, -Z.dob / 2), xA = X(qA[0]), yA = Y(qA[1]);
  g += `<path d="M${x0 - 18} ${r1(y1 + hp)} C ${x0 - 80} ${r1(y1 + hp)}, ${r1(xA + 80)} ${r1(yA)}, ${r1(xA + 4)} ${r1(yA)}" fill="none" stroke="${naranja}" stroke-width="1" stroke-dasharray="3 3"/>`;
  y += 22;
  g += T(x0, y, "2 · Banda de cierre (pieza plana)", "start", col.texto, 16); y += 20;
  g += T(x0, y, `${Z.nTiras > 1 ? `${Z.nTiras} tiras de ${fm(Z.trozo)} m` : `1 tira de ${fm(Z.trozo)} m`} × ${cm(Z.ancho)}`, "start", col.cota, 13); y += 12;
  const kc = Math.min(k, 230 / Z.ancho), yc0 = y;
  for (const [h, op, t, az] of [[Z.sol, .5, "soldada al cono"], [Z.bajada, .12, `baja ${cm(Z.bajada)}`], [Z.entra, .12, `entra ${cm(Z.entra)}`], [Z.pas, .35, `pasante ${cm(Z.pas)}: soga`, 1], [Z.sol, .5, "dobladillo soldado"]]) {
    const hh = h * kc;
    g += `<rect x="${x0}" y="${r1(y)}" width="${xw}" height="${r1(hh)}" fill="${az ? azul : col.borde}" fill-opacity="${op}" stroke="${col.texto}" stroke-width=".5"/>`;
    g += T(x0 + xw + 6, y + hh / 2 + 5, t, "start", col.texto, 13); y += hh;
  }
  y += 22;
  for (const t of [`largo ${fm(Z.largo)} m: la vuelta ${fm(Z.perim)} m`, `+ ${cm(Z.solape)} que se pisa en el lazado.`, "No se suelda en plano: es recta y el", "borde del cono es un arco. Con el cono", "cerrado, por debajo, sobre la línea azul.", "La soga sale por los dos extremos y se", "ata a la estructura: tensa y cierra."]) { g += T(x0, y, t, "start", col.cota, 13); y += 17; }
  const qC = P(d.rExt - Z.sol, 110);
  g += `<path d="M${x0 - 18} ${r1(yc0 + 4)} C ${x0 - 90} ${r1(yc0)}, ${r1(qC[0] + 90)} ${r1(qC[1])}, ${r1(qC[0] + 4)} ${r1(qC[1])}" fill="none" stroke="${azul}" stroke-width="1" stroke-dasharray="3 3"/>`;
  return g;
}

// El dibujo. `imprimir`: blanco y negro, para el papel; si no, con los colores de la página.
export function svgTela(d, { ancho = 1.4, solape = 0.04, imprimir = false } = {}) {
  const F = formaDe(d), D = panosDe(d, ancho, solape);
  const col = imprimir ? { fondo: "#ffffff", tela: "#e8efe6", borde: "#1d3b2a", leng: "#f3dcb8", texto: "#111111", cota: "#333333", pano: "#6b7f70", corte: "#b2401c" }
    : { fondo: "transparent", tela: "rgba(111,150,120,.18)", borde: "var(--wool, #efe8da)", leng: "rgba(220,169,107,.28)", texto: "var(--wool, #efe8da)", cota: "var(--dim, #a89e8c)", pano: "var(--dim, #a89e8c)", corte: "#e07a4f" };
  const Z = d.cono && d.lazado ? d.lazado : null, ANCHO_LADO = Z ? 360 : 0;    // pieza3d-8: las piezas de la lona lazada, al costado
  const W = 760 + ANCHO_LADO, mx = 40, der = 190, S = (760 - mx - der) / (F.x1 - F.x0);
  const H = Math.max((F.y1 - F.y0) * S + 170, Z ? 720 : 0);
  const X = (x) => mx + (x - F.x0) * S, Y = (y) => 80 + (F.y1 - y) * S, r1 = (v) => v.toFixed(1);
  const T = (x, y, t, a = "middle", c = col.texto, fs = 16) => `<text x="${r1(x)}" y="${r1(y)}" text-anchor="${a}" fill="${c}" font-size="${fs}" font-family="IBM Plex Mono, ui-monospace, monospace">${esc(t)}</text>`;
  const Ln = (x1, y1, x2, y2, c = col.cota, w = 1, dash = "") => `<line x1="${r1(x1)}" y1="${r1(y1)}" x2="${r1(x2)}" y2="${r1(y2)}" stroke="${c}" stroke-width="${w}"${dash ? ` stroke-dasharray="${dash}"` : ""}/>`;
  let g = `<rect x="0" y="0" width="${W}" height="${r1(H)}" fill="${col.fondo}"/>`;
  // las franjas de los paños, detrás
  for (const p of D.panos) {
    g += `<rect x="${r1(X(F.x0))}" y="${r1(Y(p.y1))}" width="${r1((F.x1 - F.x0) * S)}" height="${r1((p.y1 - p.y0) * S)}" fill="none" stroke="${col.pano}" stroke-width=".8" stroke-dasharray="5 4"/>`;
    g += T(X(F.x1) + 10, Y((p.y0 + p.y1) / 2) + 4, `${p.n} · ${fm(p.largo)} m`, "start", col.texto, 15);
    // pieza3d-8: en cada costura va ENCIMA el paño más cercano al centro (el agua baja por el cono y pasa por arriba)
    const ant = D.panos[D.panos.indexOf(p) - 1];
    if (Z && ant) { const yc = (p.y0 + ant.y1) / 2, arriba = yc > 0;
      g += T(X(F.x1) + 10, Y(yc) + 4, `${arriba ? "▼" : "▲"} encima ${arriba ? ant.n : p.n}`, "start", col.cota, 12); }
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
    if (Z) g += lazado(d, Z, { X, Y, S, T, Ln, P, col, imprimir, x0: 760 + 10, H });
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
  g += T(760 - der + 10, 24, `paños de ${fm(ancho)} m`, "start", col.texto, 15) + T(760 - der + 10, 44, `solape ${Math.round(solape * 100)} cm · ${fm(D.total, 1)} m`, "start", col.cota, 13);
  return `<svg class="plano-tela${Z ? " ancha" : ""}" viewBox="0 0 ${W} ${r1(H)}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${esc(d.nombre)}, desplegada">${g}</svg>`;
}


// ── LA LÁMINA 2D DE UNA PIEZA, por tamaño, para el taller (pieza3d-7, 28-nov-2026, Mauro: «dame una lámina 2D por tamaño») ──
// `cd` es una pieza con cotas de cotaDe (calculo-3d.js) con su ficha `lam`. Barra: el largo de frente y su sección, a otra escala. Anillo:
// la planta con los dos diámetros y su sección. Placa: la planta y el espesor. Triángulo y perfil de cal: la forma con sus lados.
// `imprimir`: blanco y negro, para el taller. Sin navegador.
export function svgLamina(cd, { titulo = "", cantidad = "", imprimir = false } = {}) {
  const L = cd && cd.lam; if (!L) return "";
  const col = imprimir ? { fondo: "#ffffff", pieza: "#f1e6d0", borde: "#1d1a17", texto: "#111111", cota: "#333333", acento: "#b2401c" }
    : { fondo: "transparent", pieza: "rgba(214,170,110,.22)", borde: "var(--wool, #efe8da)", texto: "var(--wool, #efe8da)", cota: "var(--dim, #a89e8c)", acento: "#e07a4f" };
  const W = 760, mx = 40, r1 = (v) => Number(v).toFixed(1), mm = (v) => String(Math.round(v * 1000));
  const mt = (v) => (v < 0.1 ? `${mm(v)} mm` : `${fm(v, 3)} m`);
  const T = (x, y, t, a = "middle", c = col.texto, fs = 15) => `<text x="${r1(x)}" y="${r1(y)}" text-anchor="${a}" fill="${c}" font-size="${fs}" font-family="IBM Plex Mono, ui-monospace, monospace">${esc(t)}</text>`;
  const Ln = (x1, y1, x2, y2, c = col.cota, w = 1, dash = "") => `<line x1="${r1(x1)}" y1="${r1(y1)}" x2="${r1(x2)}" y2="${r1(y2)}" stroke="${c}" stroke-width="${w}"${dash ? ` stroke-dasharray="${dash}"` : ""}/>`;
  // si la cota es más angosta que su texto, el texto arranca en el primer tope (no se sale por la izquierda)
  const hc = (x1, x2, y, t, abajo = true) => Ln(x1, y, x2, y) + Ln(x1, y - 5, x1, y + 5) + Ln(x2, y - 5, x2, y + 5) +
    (x2 - x1 < t.length * 9 ? T(x1, abajo ? y + 17 : y - 7, t, "start") : T((x1 + x2) / 2, abajo ? y + 17 : y - 7, t));
  const vc = (x, y1, y2, t, izq = false) => Ln(x, y1, x, y2) + Ln(x - 5, y1, x + 5, y1) + Ln(x - 5, y2, x + 5, y2) + (izq ? T(x - 9, (y1 + y2) / 2 + 5, t, "end") : T(x + 9, (y1 + y2) / 2 + 5, t, "start"));
  const caja = (x, y, w, h, relleno = col.pieza) => `<rect x="${r1(x)}" y="${r1(y)}" width="${r1(w)}" height="${r1(h)}" fill="${relleno}" stroke="${col.borde}" stroke-width="1.6"/>`;
  let g = T(mx, 30, titulo || cd.k, "start", col.texto, 19) + (cantidad ? T(mx, 52, cantidad, "start", col.acento, 15) : ""), y = 80;
  if (L.tipo === "barra") {
    const S = 560 / L.largo, h = Math.max(L.alto * S, 16);
    g += T(mx, y, "De frente · a escala en el largo" + (L.alto * S < 16 ? " (el alto, ampliado)" : ""), "start", col.cota, 13);
    g += caja(mx, y + 14, L.largo * S, h) + hc(mx, mx + L.largo * S, y + h + 40, `largo ${mt(L.largo)}`) + vc(mx + L.largo * S + 20, y + 14, y + 14 + h, `${L.rot[0]} ${mm(L.alto)} mm`);
    y += h + 90;
    g += T(mx, y, "Sección · otra escala", "start", col.cota, 13);
    const S2 = Math.min(200 / Math.max(L.ancho, 0.001), 130 / Math.max(L.alto, 0.001)), w2 = L.ancho * S2, h2 = L.alto * S2;
    g += caja(mx, y + 14, w2, h2) + hc(mx, mx + w2, y + h2 + 36, `${L.rot[1]} ${mm(L.ancho)} mm`) + vc(mx + w2 + 20, y + 14, y + 14 + h2, `${L.rot[0]} ${mm(L.alto)} mm`);
    y += h2 + 70;
  } else if (L.tipo === "anillo") {
    const R = 140, S = R / L.rE, cx = mx + R + 30, cy = y + R + 20;
    g += T(mx, y, "Planta · a escala", "start", col.cota, 13);
    g += `<circle cx="${r1(cx)}" cy="${r1(cy)}" r="${r1(R)}" fill="${col.pieza}" stroke="${col.borde}" stroke-width="1.6"/>`;
    if (L.rI > 0) g += `<circle cx="${r1(cx)}" cy="${r1(cy)}" r="${r1(L.rI * S)}" fill="${imprimir ? col.fondo : "var(--ink, #181614)"}" stroke="${col.borde}" stroke-width="1.4"/>`;
    g += hc(cx - R, cx + R, cy + R + 26, `Ø de afuera ${mt(2 * L.rE)}`);
    if (L.rI > 0) g += Ln(cx - L.rI * S, cy, cx + L.rI * S, cy, col.acento, 1.2, "5 3") + T(cx, cy + 5, `Ø de adentro ${mt(2 * L.rI)}`, "middle", col.acento, 14);
    const x2 = cx + R + 110;
    g += T(x2, y, "Sección · otra escala", "start", col.cota, 13);
    const anc = L.rE - L.rI, S2 = Math.min(200 / Math.max(anc, 0.001), 130 / Math.max(L.alto, 0.001)), w2 = anc * S2, h2 = L.alto * S2;
    g += caja(x2, y + 14, w2, h2) + hc(x2, x2 + w2, y + h2 + 36, `ancho ${mm(anc)} mm`) + vc(x2 + w2 + 20, y + 14, y + 14 + h2, `alto ${mm(L.alto)} mm`);
    if (L.nota) g += T(x2, y + h2 + 80, L.nota, "start", col.texto, 15);
    y = cy + R + 70;
  } else if (L.tipo === "placa") {
    const S = Math.min(560 / L.lx, 280 / L.lz), w = L.lx * S, h = L.lz * S;
    g += T(mx, y, "Planta · a escala", "start", col.cota, 13);
    g += caja(mx, y + 14, w, h) + hc(mx, mx + w, y + h + 40, `largo ${mt(L.lx)}`) + vc(mx + w + 20, y + 14, y + 14 + h, `ancho ${mt(L.lz)}`);
    g += T(mx, y + h + 78, `espesor ${mm(L.e)} mm${L.nota ? " · " + L.nota : ""}`, "start", col.texto, 15);
    y += h + 110;
  } else if (L.tipo === "triangulo") {
    const S = Math.min(420 / L.B, 260 / L.M), b = L.B * S, h = L.M * S, x0 = mx + 150;
    g += T(mx, y, "De frente · a escala", "start", col.cota, 13);
    g += `<path d="M${r1(x0)} ${r1(y + 14 + h)} L${r1(x0 + b)} ${r1(y + 14 + h)} L${r1(x0 + b / 2)} ${r1(y + 14)} Z" fill="${col.pieza}" stroke="${col.borde}" stroke-width="1.6"/>`;
    g += hc(x0, x0 + b, y + h + 40, `base ${mt(L.B)}`) + vc(x0 + b + 30, y + 14, y + 14 + h, `altura ${mt(L.M)}`) + T(x0 + b / 4 - 12, y + 14 + h / 2, `lado ${mt(L.Ld)}`, "end", col.texto, 15);
    g += T(mx, y + h + 78, `sección ${mm(L.a)} × ${mm(L.e)} mm${L.nota ? " · " + L.nota : ""}`, "start", col.texto, 15);
    y += h + 110;
  } else if (L.tipo === "perfil") {
    const S = Math.min(460 / L.b, 240 / Math.max(L.h0, L.h1, 0.001)), b = L.b * S, a0 = L.h0 * S, a1 = L.h1 * S, x0 = mx + 190, yb = y + 14 + Math.max(a0, a1);
    g += T(mx, y, "De perfil · a escala", "start", col.cota, 13);
    g += `<path d="M${r1(x0)} ${r1(yb)} L${r1(x0 + b)} ${r1(yb)} L${r1(x0 + b)} ${r1(yb - a1)} L${r1(x0)} ${r1(yb - a0)} Z" fill="${col.pieza}" stroke="${col.borde}" stroke-width="1.6"/>`;
    g += hc(x0, x0 + b, yb + 26, `base ${mm(L.b)} mm`) + vc(x0 - 22, yb - a0, yb, `contra el trei ${mm(L.h0)} mm`, true) + vc(x0 + b + 20, yb - a1, yb, `punta ${mm(L.h1)} mm`);
    g += T(mx, yb + 64, `ancho ${mm(L.w)} mm${L.nota ? " · " + L.nota : ""}`, "start", col.texto, 15);
    y = yb + 90;
  } else return "";
  g = `<rect x="0" y="0" width="${W}" height="${r1(y)}" fill="${col.fondo}"/>` + g;
  return `<svg class="plano-pieza" viewBox="0 0 ${W} ${r1(y)}" width="${W}" height="${r1(y)}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${esc(titulo)}">${g}</svg>`;
}

// Todas las láminas de un material, una debajo de otra, en UN solo archivo (cada una con su título y su cantidad).
export function svgLaminas(items, { imprimir = false } = {}) {
  let y = 0, cuerpo = "";
  for (const it of items) {
    const s = svgLamina(it.cd, { titulo: it.titulo, cantidad: it.cantidad, imprimir }); if (!s) continue;
    const h = Number(s.match(/viewBox="0 0 760 ([\d.]+)"/)[1]);
    cuerpo += s.replace("<svg ", `<svg y="${y}" `); y += h + 30;
  }
  return `<svg viewBox="0 0 760 ${y}" width="760" height="${y}" xmlns="http://www.w3.org/2000/svg">${imprimir ? `<rect width="760" height="${y}" fill="#ffffff"/>` : ""}${cuerpo}</svg>`;
}
