// calculo-3d.js — el modelo en 3D de la estructura, con las medidas del cálculo.
// Sello: 3d-27 (29-nov-2026, geo-20): la banda de cierre de la lona lazada baja y entra lo que calcula `C.lona` (alto de la madera, y el aislante en la simple); sale `lona_baja`.
// Sello: 3d-26 (28-nov-2026, Mauro: «dame una lámina 2D por tamaño»): cada pieza con cotas lleva su ficha `lam` (barra, anillo, placa, triángulo, perfil) para dibujar su lámina 2D (svgLamina, pieza3d.js).
// Sello: 3d-25 (28-nov-2026, Mauro): `cotasDe(k, P, C)`: una pieza con cotas por CADA TAMAÑO distinto de un material (vigas, tirantes, montantes, tapas…).
// Sello: 3d-24 (28-nov-2026, Mauro: «arrancá con las cotas en la madera»): `cotaDe(k, P, C)` arma UNA pieza de un material,
// sola y apoyada en el piso, con sus líneas de cota y rótulos (listones: largo y sección; anillos: Ø de afuera, Ø de
// adentro y alto; placas; triángulos; la cal en su perfil). `montar` la dibuja como el grupo «cota:<n>» (6.º parámetro).
// Sello: 3d-23 (28-nov-2026, Mauro): el anillo periférico EN CINTAS (geo-18): sus vueltas por fuera del trei, al ras de su
// cabeza, y un bulón en cada cruce de arriba («anillo/cintas», «anillo/bulones»); el anillo del piso sigue siendo el suyo.
// Sello: 3d-22 (28-nov-2026, Mauro: «hay dibujos que aparecen en más de un material»): cada pieza lleva su `sub` dentro de la parte
// (montantes de vano y sueltos, tapas interiores y exteriores, el sobrealto pieza por pieza, el domo y su policarbonato) y
// GRUPOS_MAT apunta a «parte/sub»; `solo()` deja a la vista sólo esas piezas y `encuadrarA()` lleva la cámara a su caja.
// Sello: 3d-21 (27-nov-2026, Mauro): el 3D POR PIEZA de la lista de materiales (pieza3d.js): `GRUPOS_MAT` dice qué partes del
// modelo es cada renglón de la lista; `planoDe` saca la TELA DESPLEGADA (para el taller) con sus medidas, y `montar` la dibuja
// echada en el piso con rótulos y cotas (4.º parámetro `planos`); `arriba()` mira el piso desde arriba.
// Sello: 3d-20 (26-nov-2026, Mauro): con el SOBREALTO no va la tapa aislante (las ventanas son laterales: no entra
// el sol cenital), y con ella se va la manivela, que además ya no se pone en el ángulo 0 sino en el medio del primer
// arco libre del muro (en la propuesta de Anita quedaba flotando en una puerta); la lona EN PAÑOS (`lona_tipo` 2,
// solapados y sin costura) no lleva la banda ni el cordón en zigzag del cierre del cono.
// 3d-19 (18-nov-2026): el anillo del piso de listones curvados, tres vueltas en la ranura de los tirantes (geo-16).
// 3d-18 (18-nov-2026): la ventana llega al tope del muro (ver abajo).
// 3d-17 (18-nov-2026). 3d-17: EL CHASIS DEL VANO (geo-14, `chasis()`): cada abertura
// tiene su chasis recto —suelo recto adentro y en arco afuera, con el tope de atrás, los topes
// laterales, las cajas de los montantes, la caída y el goterón; dos montantes paralelos con los
// cantos al ángulo de la curva; el cabezal cepillado a 30° en la simple sin anillo; las tapas
// interiores al ras del vano y las exteriores con su ranura—, dibujado en coordenadas del vano.
// 3d-16 (17-nov-2026). 3d-16: las limatesas del techito del sobrealto son de la sección de
// la percha (el mismo sistema de la yurta: perchas, algodón, aislación y lona).
// 3d-15 (17-nov-2026). 3d-15: del sobrealto se abren sólo `sa_abiertas` ventanas,
// opuestas y repartidas parejo (Mauro: «no todas sino sólo dos opuestas»); el OSB se
// dibuja opaco (semitransparente, los tirantes se veían a través y parecía que el OSB
// iba debajo).
// 3d-18 (18-nov-2026): la VENTANA llega al tope del muro (Mauro: «los montantes de la ventana van de piso a
// techo igual que la puerta; el suelo, suspendido a la altura de la base de la ventana, y arriba otra pieza
// igual para la lona y las perchas»): montantes y tapas exteriores de piso a tope, el suelo-alféizar cruzado
// por las dos cajas, el cabezal arriba y el vidrio entre el antepecho y el tope (sin dintel).
// 3d-14 (17-nov-2026). 3d-14: las aberturas se compran hechas; lo nuestro es
// el VANO (Mauro: «sólo tengo que prever los montantes para instalarla»): cada una,
// puerta o ventana, con su PISO que drena hacia afuera, un montante a cada lado
// parado sobre él, la TAPA INTERIOR que toma los bulones del trei y la EXTERIOR de
// terminación, que sujeta la lona. La ventana: su piso a la altura del antepecho,
// y el trei sigue debajo.
// 3d-13 (17-nov-2026). 3d-13: las VENTANAS del muro (P.n_vt): el trei se corta
// entre el alféizar y el dintel, con sus dos montantes, el vidrio, y debajo el muro
// sigue (zócalo y capas).
// 3d-12 (17-nov-2026). 3d-12: la escuadra de la simple es METÁLICA (pata
// por fuera del trei tomada del bulón del último agujero, ala doblada hacia el
// desborde con su tornillo 6×40); el borde de la simple lo toma un CABLE de acero
// por las perchas, o el anillo periférico si se elige (P.s_anillo); el piso de
// UNA capa no lleva el OSB de abajo (P.piso_tipo).
// 3d-11 (17-nov-2026). 3d-11: la YURTA SIMPLE (P.tipo = 2: una percha por
// cruce de arriba del trei, con su escuadra, sin la primera capa) y el TOONO EN
// SOBREALTO (P.tono_tipo = 2: un prisma de ventanas abisagradas arriba que abren
// hacia afuera, con su techito y desborde), en cualquiera de los dos techos. Los
// listones de los bordes (las cintas) y las perchas radiales, color madera; y
// las sogas de la tapa aislante ya no se dibujan (Mauro, 17-nov-2026: «las
// sogas para la tapa en el caso de la doble techo no se tienen que dibujar»).
// 3d-10: las sogas escondidas detrás de la tela,
// con un orificio de salida por enganche. 3d-9: 3d-9: las sogas de la tapa aislante por las
// aristas de un triángulo, y la cara vista siempre hacia adentro. 3d-8: 3d-8: la tapa aislante del toono, que gira sobre
// una bisagra y se cierra con manivela y roldanas. 3d-7: 3d-7: el domo es un tercio de la circunferencia y
// llega al borde exterior del anillo tapa; el faldón deja una ranura sobre la
// lona. 3d-6: 3d-6: el toono por anillos —el diente y las
// cámaras, el anillo tapa hermanado y el domo geodésico—, la aislación llenando
// todo y la lona entera. 3d-5: 3d-1: «un primer render 3d de la estructura total».
// 3d-2: el 3D pasa a la pestaña de las MEDIDAS, con cada parte por separado
// (prender y apagar), y la parte que se está midiendo se resalta (Mauro: «para
// tener noción clara de qué se está modificando»). Todo a escala real: cada
// barra tiene su sección y su largo en metros, y el piso lleva una cuadrícula
// de 1 m para tener la medida a la vista.
//
// 3d-5: las CAPAS de la yurta, cada una con su casilla y apagadas al abrir
// (si no, tapan la estructura), y la carpintería que faltaba: montantes,
// aberturas con su piso de una pieza, la cinta del alero y la tapa del toono
// (Mauro, 2-nov-2026: «agregar al esquema 3d las capas de la yurta… y los
// elementos de carpintería que faltan»). El orden, de adentro hacia afuera:
//   TECHO: algodón (se ve detrás de los triángulos) · freno de vapor ·
//   aislación · Tyvek (cierra el primer techo; se fija y sella sobre la cinta
//   del borde, encima de la lona del muro, y pasa sobre la cal: las perchas se
//   atornillan haciendo sándwich con él) · perchas · cinta del alero en dos
//   capas · lona de PVC con urlete y cordón, acordonada en zigzag sobre la
//   línea de una percha. Entre el Tyvek y la lona queda la CÁMARA VENTILADA.
//   MURO: algodón · freno de vapor (optativo) · aislación · tela náutica de
//   entramado, que respira.
//
// Dos mitades, y la separación es a propósito:
//   · piezas3d(P, C) — la geometría: una lista de piezas (barras, anillos,
//     discos, calces) en metros, sin navegador y sin three.js. La corre el
//     banco (`node pruebas-calculo.mjs`) contra los números del manual.
//   · montar(caja, ...) — el dibujo: baja three.js del CDN RECIÉN cuando se
//     abre la pestaña, con import() dentro de un try. Si el CDN no contesta,
//     la página sigue andando y la pestaña lo dice (la misma regla del SDK de
//     Firebase desde init-2: una dependencia de afuera nunca es estática).
//
// Ejes: x y z en el piso, y hacia arriba. y = 0 es la cara de arriba del OSB
// de abajo (donde apoyan los tirantes). Todo sale de calc(P): si cambia una
// medida, cambia el modelo.

export const SELLO_3D = "3d-27";
import { escuadraSimple, chasis, vanos, sobrealtoPiezas } from "./calculo-geo.js";
export const THREE_URL = "https://cdn.jsdelivr.net/npm/three@0.160.0/+esm";
export const ORBIT_URL = "https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/controls/OrbitControls.js/+esm";
// Las dos con «/+esm»: jsDelivr reescribe el «import from \"three\"» de OrbitControls a
// la MISMA dirección de THREE_URL, así que no hace falta un importmap y hay una sola three.

// Las partes que se prenden y apagan, en el orden de la obra. La clave es el
// campo `g` de cada pieza de piezas3d.
// 3d-20: el ángulo de la manivela de la tapa aislante: el medio del arco libre entre el primer vano y el
// siguiente (o el opuesto al vano, si hay uno solo); sin vanos, 0.
export function manivelaAng(mon) {
  const g = (mon && mon.grupos) || [];
  if (!g.length) return 0;
  const a = g[0].montantes[g[0].montantes.length - 1];
  const b = g.length > 1 ? g[1].montantes[0] : g[0].montantes[0] + 2 * Math.PI;
  return (a + b) / 2;
}

export const PARTES = [
  ["pilares",     "Pilares"],
  ["vigas",       "Vigas"],
  ["osb_inf",     "OSB de abajo"],
  ["tirantes",    "Tirantes"],
  ["anillo_piso", "Anillo del piso"],
  ["osb_sup",     "OSB de arriba"],
  ["trei",        "Trei"],
  ["zocalos",     "Zócalos"],
  ["anillo",      "Anillo periférico"],
  ["cal",         "Cal"],
  ["cinta",       "Doble cinta"],
  ["triangulos",  "Triángulos"],
  ["radiales",    "Perchas radiales"],
  ["toono",       "Toono"],
  ["perchas",     "Perchas · 2.ª capa"],
  ["escuadras",   "Escuadras metálicas · simple"],
  ["cable",       "Cable de acero · simple"],
  ["cinta_alero", "Cinta del alero"],
  ["tapa",        "Toono · anillo tapa"],
  ["domo",        "Toono · domo geodésico"],
  ["sobrealto",   "Toono · sobrealto"],
  ["ventanas",    "Sobrealto · ventanas"],
  ["tapa_sol",    "Toono · tapa aislante"],
  ["montantes",   "Montantes"],
  ["cabezales",   "Cabezales de los vanos"],
  ["suelo_ab",    "Suelos de los vanos"],
  ["vidrios",     "Vidrio de las ventanas"],
  ["tapas",       "Tapas de los montantes"],
  // Las capas: el tercer dato las marca, y arrancan apagadas.
  ["algodon_techo",   "Techo · algodón", "capa"],
  ["freno_techo",     "Techo · freno de vapor", "capa"],
  ["aislacion_techo", "Techo · aislación", "capa"],
  ["tyvek",           "Techo · Tyvek", "capa"],
  ["lona_techo",      "Techo · lona de PVC", "capa"],
  ["algodon_muro",    "Muro · algodón", "capa"],
  ["freno_muro",      "Muro · freno de vapor", "capa"],
  ["aislacion_muro",  "Muro · aislación", "capa"],
  ["lona_muro",       "Muro · tela náutica", "capa"],
];
export const GRUPOS = PARTES;   // el nombre de 3d-1

// Qué partes del modelo es cada renglón de `materiales()` (calculo-geo.js): la clave es la `k` del renglón y los valores,
// las claves de PARTES. Lo que no tiene dibujo (celulosa, tornillos, bisagras, compases) no está.
export const GRUPOS_MAT = {
  // 3d-22: «parte/sub» es sólo esa pieza de la parte (ver `sub` en piezas3d). Cada material tiene SU dibujo: dos
  // renglones distintos no comparten uno, salvo los que son la misma pieza (el anillo del piso, en sus dos formas).
  anillo_cintas: ["anillo/cintas"], anillo_listones: ["anillo/cintas"], bulones_anillo: ["anillo/bulones"],
  pilares: ["pilares"], vigas: ["vigas"], tirantes: ["tirantes"], anillo_piso: ["anillo_piso"], anillo_piso_lis: ["anillo_piso"],
  osb: ["osb_inf", "osb_sup"], osb_inf: ["osb_inf"], osb_sup: ["osb_sup"], trei: ["trei"], zocalos: ["zocalos"], anillo: ["anillo"],
  montantes: ["montantes/vano"], montantes_sueltos: ["montantes/sueltos"], tapas: ["tapas/int"], tapas_ext: ["tapas/ext"], cabezales: ["cabezales"],
  pisos_ab: ["suelo_ab"], ventanas: ["vidrios"],
  perchas: ["perchas"], cable: ["cable"], triangulos: ["triangulos"], radiales: ["radiales"], cal: ["cal"], cinta: ["cinta"],
  cinta_alero: ["cinta_alero"], toono: ["toono"], sobrealto: ["sobrealto", "ventanas"], vidrio: ["ventanas/vidrio"],
  sob_solera: ["sobrealto/solera"], sob_parantes: ["sobrealto/parantes"], sob_limatesas: ["sobrealto/limatesas"], sob_marcos: ["ventanas/marcos"],
  techito_capas: ["sobrealto/techito"], domo: ["domo/estructura"], policarbonato: ["domo/policarbonato"], escuadras: ["escuadras"],
  lona_techo: ["lona_techo"], tela_muro: ["lona_muro"], algodon: ["algodon_techo", "algodon_muro"], freno: ["freno_techo", "freno_muro"],
  aislacion_techo: ["aislacion_techo"], aislacion_muro: ["aislacion_muro"], tyvek: ["tyvek"],
};
// La parte de una entrada de GRUPOS_MAT («tapas/ext» → «tapas»).
export const parteDe = (x) => String(x).split("/")[0];

// La TELA DESPLEGADA como dibujo plano (coordenadas en m, centrado), a partir de `desplegados()` de calculo-geo.js:
// triángulos por color, cotas (segmentos) y rótulos con las medidas. Sin navegador.
export function planoDe(d, fmt = (n, k = 2) => n.toLocaleString("es-UY", { minimumFractionDigits: k, maximumFractionDigits: k })) {
  const m = (n) => fmt(n) + " m", grados = (n) => fmt(n, 1) + "°";
  const matDe = (g) => g.startsWith("lona_muro") ? "lona_muro" : g.includes("algodon") ? "algodon" : g.includes("freno") ? "freno" : g.includes("aislacion") ? "aislacion" : g === "tyvek" ? "tyvek" : "lona";
  const partes = [], cotas = [], rot = [];
  const fan = (r1, r2, a0, a1, mat) => {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) / 3)), tri = [];
    for (let i = 0; i < n; i++) {
      const t1 = (a0 + (a1 - a0) * i / n) * Math.PI / 180, t2 = (a0 + (a1 - a0) * (i + 1) / n) * Math.PI / 180;
      const A = [r1 * Math.cos(t1), r1 * Math.sin(t1)], B = [r2 * Math.cos(t1), r2 * Math.sin(t1)];
      const Cc = [r2 * Math.cos(t2), r2 * Math.sin(t2)], D = [r1 * Math.cos(t2), r1 * Math.sin(t2)];
      tri.push(...A, ...B, ...Cc, ...A, ...Cc, ...D);
    }
    partes.push({ tri, mat });
  };
  if (d.forma === "sector") {
    const mid = 90;
    if (d.cono && d.cono < d.ang) {
      fan(d.rInt, d.rExt, mid - d.cono / 2, mid + d.cono / 2, "lona");
      fan(d.rInt, d.rExt, mid + d.cono / 2, mid - d.cono / 2 + d.ang, "lona2");   // la lengüeta, con todo el sobrante del cono
    } else fan(d.rInt, d.rExt, mid - d.ang / 2, mid + d.ang / 2, matDe(d.g));
    cotas.push([0, d.rInt, 0, d.rExt]);
    rot.push({ p: [0, (d.rInt + d.rExt) / 2], t: "R " + m(d.rExt - 0) + (d.rInt > 0.05 ? "" : "") });
    if (d.rInt > 0.05) rot.push({ p: [0, d.rInt * 0.5], t: "agujero R " + m(d.rInt) });
    if (d.cono && d.cono < d.ang) {
      rot.push({ p: [d.rExt * 0.5, d.rExt * 0.25], t: "cono cerrado " + grados(d.cono) });
      rot.push({ p: [0, -(d.rInt + d.rExt) / 2], t: "lengüeta " + grados(d.ang - d.cono) });
      rot.push({ p: [0, -d.rExt - 0.25 * Math.max(1, d.rExt / 4)], t: "borde ext. " + m(d.arcoExt) });
    } else {
      rot.push({ p: [0, d.rExt + 0.25 * Math.max(1, d.rExt / 4)], t: "arco ext. " + m(d.arcoExt) + " · abre " + grados(d.ang) });
    }
  } else {
    const w = d.ancho, h = d.alto, x0 = -w / 2, x1 = w / 2, y0 = -h / 2, y1 = h / 2;
    partes.push({ tri: [x0, y0, x1, y0, x1, y1, x0, y0, x1, y1, x0, y1], mat: matDe(d.g) });
    cotas.push([x0, y0 - 0.1 * Math.max(1, h), x1, y0 - 0.1 * Math.max(1, h)], [x0 - 0.1 * Math.max(1, w / 8), y0, x0 - 0.1 * Math.max(1, w / 8), y1]);
    rot.push({ p: [0, y0 - 0.25 * Math.max(1, h)], t: "ancho " + m(w) + " (2π R)" });
    rot.push({ p: [x0 - 0.35 * Math.max(1, w / 8), 0], t: "alto " + m(h) });
  }
  // centrar en el origen (la caja de los triángulos)
  let a = Infinity, b = Infinity, c = -Infinity, e = -Infinity;
  for (const pt of partes) for (let i = 0; i < pt.tri.length; i += 2) { a = Math.min(a, pt.tri[i]); c = Math.max(c, pt.tri[i]); b = Math.min(b, pt.tri[i + 1]); e = Math.max(e, pt.tri[i + 1]); }
  const cx = (a + c) / 2, cy = (b + e) / 2;
  for (const pt of partes) pt.tri = pt.tri.map((v, i) => v - (i % 2 ? cy : cx));
  const cotas2 = cotas.map(([p, q, r, s2]) => [p - cx, q - cy, r - cx, s2 - cy]);
  const rot2 = rot.map(x => ({ t: x.t, p: [x.p[0] - cx, x.p[1] - cy] }));
  return { partes, cotas: cotas2, rot: rot2, ancho: c - a, alto: e - b };
}

// Qué partes cambian con cada medida de la pestaña «Medidas»: al tocar un
// campo, esas se resaltan y el resto queda en transparencia.
export const CAMPO_PARTES = {
  D: ["anillo_piso", "anillo", "tirantes", "vigas", "osb_sup", "cal", "cinta"],
  ang: ["triangulos", "radiales", "perchas", "cal"],
  alto: ["trei"],
  ais_nom: ["cal", "cinta", "anillo", "anillo_piso", "trei"],
  ais_techo: ["cal", "perchas", "toono"],
  rel: ["cal", "cinta", "anillo", "perchas"],
  E: ["anillo", "anillo_piso"], e_mad: ["anillo", "anillo_piso", "toono"],
  n_cap: ["anillo", "anillo_piso"], ap_tipo: ["anillo_piso"], ap_vueltas: ["anillo_piso"], ap_esp: ["anillo_piso"], ap_alto: ["anillo_piso"], n_partes: ["anillo"], T: ["trei"],
  e_per: ["cinta"], anc_per: ["cinta"],
  an_tipo: ["anillo", "cable", "escuadras", "montantes", "cal"], an_vueltas: ["anillo"], an_esp: ["anillo"], an_alto: ["anillo", "montantes"], an_largo: ["anillo"],
  e_trei: ["trei"], anc_trei: ["trei"], bul: ["trei"], b_borde: ["trei"],
  e_int: ["zocalos"], anc_int: ["zocalos"],
  paso_t: ["tirantes"], tir_alt: ["tirantes", "anillo_piso"], tir_anc: ["tirantes"],
  paso_v: ["vigas", "pilares"], viga_alt: ["vigas"], viga_anc: ["vigas"],
  pil_max: ["pilares"], pil_borde: ["pilares"],
  placa_a: ["osb_inf", "osb_sup"], placa_l: ["osb_inf", "osb_sup"],
  osb_inf: ["osb_inf"], osb_sup: ["osb_sup"], desp: ["osb_inf", "osb_sup"],
  n_tri: ["triangulos", "radiales"], tri_anc: ["triangulos", "radiales"], tri_esp: ["triangulos", "radiales"],
  n_per_r: ["perchas", "cal"], desb: ["perchas"], p_anc: ["perchas"], p_alt: ["perchas", "cal"],
  r_toono: ["toono", "triangulos", "radiales", "tapa"], sep_max: ["radiales"],
  n_ab: ["montantes", "suelo_ab", "trei"], n_gr: ["montantes", "suelo_ab", "trei"],
  n_vt: ["montantes", "suelo_ab", "tapas", "vidrios", "trei"], vt_anc: ["montantes", "suelo_ab", "tapas", "vidrios", "trei"], vt_ant: ["montantes", "suelo_ab", "tapas", "vidrios", "trei"],
  alt_ab: ["montantes", "trei"], esp_mon: ["montantes", "cabezales", "suelo_ab", "tapas"], tapa_anc: ["tapas"], tapa_esp: ["tapas", "suelo_ab"], anc_ab: ["montantes", "cabezales", "suelo_ab", "tapas", "trei", "zocalos"],
  sep_mon: ["montantes"], umb_esp: ["suelo_ab", "montantes", "tapas"], umb_vuelo: ["suelo_ab"], umb_caida: ["suelo_ab", "montantes", "tapas"],
  umb_tope: ["suelo_ab", "montantes", "tapas"], tope_lat: ["suelo_ab"], mon_nariz: ["montantes", "cabezales", "suelo_ab", "tapas"], tapa_ext_anc: ["tapas"],
  lona_gap: ["lona_techo"], lona_paso: ["lona_techo"], lona_dob: ["lona_techo"], lona_sol: ["lona_techo"], lona_pas: ["lona_techo"],
  lona_entra: ["lona_techo"], lona_cierre_sol: ["lona_techo"], lona_bob: ["lona_techo"],
  diente: ["toono"], tapa_cam: ["tapa"], tapa_vuelo: ["tapa", "domo"], tapa_ranura: ["tapa"], dom_ang: ["domo"], dom_frec: ["domo"],
  ts_giro: ["tapa_sol"], ts_esp: ["tapa_sol"], ts_rendija: ["tapa_sol"], lona_tipo: ["lona_techo"],
  // 3d-11: la simple y el sobrealto
  tipo: ["perchas", "escuadras", "triangulos", "cal"], tono_tipo: ["domo", "sobrealto", "ventanas"],
  esc: ["escuadras"], s_ais: ["aislacion_techo"],
  s_anillo: ["anillo", "cable", "escuadras", "perchas"], cab_dist: ["cable"], piso_tipo: ["osb_inf", "osb_sup"],
  sa_alto: ["sobrealto", "ventanas"], sa_vent: ["sobrealto", "ventanas"], sa_desb: ["sobrealto"],
  sa_ang: ["sobrealto"], sa_abre: ["ventanas"], sa_abiertas: ["ventanas"],
};
for (const k of ["ais_techo", "rel", "ang"]) CAMPO_PARTES[k].push("aislacion_techo", "tyvek", "lona_techo");
for (const k of ["ais_nom", "rel", "alto"]) CAMPO_PARTES[k].push("aislacion_muro", "lona_muro");
CAMPO_PARTES.desb.push("cinta_alero", "lona_techo");
CAMPO_PARTES.e_per.push("cinta_alero"); CAMPO_PARTES.anc_per.push("cinta_alero");
CAMPO_PARTES.alto.push("montantes", "algodon_muro", "freno_muro");
CAMPO_PARTES.p_anc.push("cable"); CAMPO_PARTES.bul.push("perchas", "escuadras"); CAMPO_PARTES.b_borde.push("escuadras");
CAMPO_PARTES.r_toono.push("sobrealto", "domo"); CAMPO_PARTES.tapa_vuelo.push("sobrealto", "ventanas");

// El arriostramiento de un triángulo, en su plano: s = lateral desde la
// mediana, t = a lo largo de la mediana desde la base. Es el de Christine
// (1-nov-2026, n = 8: base 1,817, mediana 2,586), llevado a proporción de la
// base B y la mediana M para que otro triángulo lo herede con la misma forma:
//   paralelas a 0,30 B de la mediana, de la base hasta los lados (0,40 M);
//   CUATRO Λ equidistantes con la V (3d-4, Mauro, 1-nov: «cuatro Λ
//   equidistantes»): los pies cada 0,1416 M (0,366 en Christine), sobre las
//   paralelas o, si ya terminaron, sobre los lados, y suben 0,116 M;
//   la V con el vértice a 0,567 M (cuatro pasos) y los brazos a 0,700 M.
//   El hueco mayor, entre dos Λ, queda en 0,32 (con tres eran 0,43).
// SIN travesaños paralelos a la base (3d-3, Mauro, 1-nov: «no van las líneas
// paralelas a la base, sólo la altura, las dos paralelas a la altura y las
// diagonales»).
export function arriostramiento(B, M) {
  const hb = B / 2, ancho = (t) => hb * (1 - t / M);
  const seg = [];
  const add = (s1, t1, s2, t2, tipo) => seg.push({ s1, t1, s2, t2, tipo });
  add(-hb, 0, hb, 0, "base"); add(-hb, 0, 0, M, "lado"); add(hb, 0, 0, M, "lado");
  add(0, 0, 0, M, "mediana");
  const sp = 0.30 * B, tp = M * (1 - sp / hb);
  for (const g of [-1, 1]) add(g * sp, 0, g * sp, tp, "paralela");
  const paso = 0.14163 * M, sube = 0.11601 * M;
  for (let i = 0; i < 4; i++) { const t = i * paso, x = Math.min(sp, ancho(t));
    for (const g of [-1, 1]) add(g * x, t, 0, t + sube, "lambda"); }
  const tv = 4 * paso, tb = 0.69992 * M;
  for (const g of [-1, 1]) add(0, tv, g * ancho(tb), tb, "v");
  return seg;
}

const v3 = (x, y, z) => [x, y, z];
const rotY = (p, a) => [p[0] * Math.cos(a) + p[2] * Math.sin(a), p[1], -p[0] * Math.sin(a) + p[2] * Math.cos(a)];
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const addv = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
const len = (a) => Math.hypot(a[0], a[1], a[2]);
const nor = (a) => mul(a, 1 / (len(a) || 1));
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

// La esfera geodésica de frecuencia n, desde un icosaedro con un vértice
// arriba: cada cara se parte en n × n triángulos y los puntos se llevan a la
// esfera de radio 1. Devuelve las aristas y las caras (puntos [x, y, z]).
export function geodesica(n) {
  const t = Math.atan(0.5), V = [[0, 1, 0]], up = [], lo = [];
  for (let i = 0; i < 5; i++) {
    const a = 2 * Math.PI * i / 5, b = a + Math.PI / 5;
    up.push([Math.cos(t) * Math.cos(a), Math.sin(t), Math.cos(t) * Math.sin(a)]);
    lo.push([Math.cos(t) * Math.cos(b), -Math.sin(t), Math.cos(t) * Math.sin(b)]);
  }
  const B = [0, -1, 0], F = [];
  for (let i = 0; i < 5; i++) {
    const j = (i + 1) % 5;
    F.push([V[0], up[i], up[j]], [up[i], lo[i], up[j]], [up[j], lo[i], lo[j]], [B, lo[j], lo[i]]);
  }
  const unit = (p) => { const l = Math.hypot(...p); return p.map(x => x / l); };
  const clave = (p) => p.map(x => x.toFixed(6)).join(",");
  const aristas = new Map(), caras = [];
  for (const [A, Bv, Cv] of F) {
    const P = (i, j) => unit(A.map((x, k) => (x * (n - i - j) + Bv[k] * i + Cv[k] * j) / n));
    const arista = (p, q) => { const k = [clave(p), clave(q)].sort().join("|"); if (!aristas.has(k)) aristas.set(k, [p, q]); };
    for (let i = 0; i < n; i++) for (let j = 0; i + j < n; j++) {
      const a = P(i, j), b = P(i + 1, j), c = P(i, j + 1);
      caras.push([a, b, c]); arista(a, b); arista(a, c); arista(b, c);
      if (i + j + 1 < n) caras.push([b, P(i + 1, j + 1), c]);
    }
  }
  return { aristas: [...aristas.values()], caras };
}

export function piezas3d(P, C) {
  const out = [];
  const simple = P.tipo === 2, sobre = P.tono_tipo === 2;   // 3d-11
  const ES = simple ? escuadraSimple(P, C) : null;
  const conAnillo = !simple || ES.conAnillo;                 // 3d-12: la simple, con cable o con anillo
  const osbI = P.piso_tipo === 2 ? 0 : P.osb_inf;            // 3d-12: el piso de una capa
  const rad = P.ang * Math.PI / 180, tan = Math.tan(rad), cos = Math.cos(rad);
  // 3d-22: `sub` separa, dentro de una parte, las piezas que son materiales distintos (montantes de vano y sueltos,
  // tapas interiores y exteriores, el sobrealto pieza por pieza): el 3D por pieza muestra sólo ésas.
  const barra = (g, a, b, ancho, alto, arriba, mat, sub = "") => out.push({ g, tipo: "barra", a, b, ancho, alto, arriba, mat, sub });
  const anillo = (g, r1, r2, y1, y2, mat) => out.push({ g, tipo: "anillo", r1, r2, y1, y2, mat });
  const disco = (g, r, y1, y2, mat) => out.push({ g, tipo: "disco", r, y1, y2, mat });
  // Una malla: triángulos sueltos (x, y, z, x, y, z, …). La usan las capas y
  // las piezas que no son una caja ni un anillo entero.
  const malla = (g, mat, v, sub = "") => { if (v.length) out.push({ g, tipo: "malla", mat, v, sub }); };
  const TAU = 2 * Math.PI;
  const norm = (a) => ((a % TAU) + TAU) % TAU;
  const dentro = (a, [a0, a1]) => norm(a - a0) <= a1 - a0;
  const pol = (r, th, y) => [r * Math.cos(th), y, r * Math.sin(th)];
  const tri = (v, a, b, c) => v.push(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2]);
  const quad = (v, a, b, c, d) => { tri(v, a, b, c); tri(v, a, c, d); };
  // Gira un perfil [[r, y], …] de a0 a a1 (un perfil cerrado da un sólido).
  const revolver = (v, perfil, a0 = 0, a1 = TAU) => {
    const n = Math.max(2, Math.ceil((a1 - a0) / TAU * 96));
    for (let i = 0; i < n; i++) {
      const t1 = a0 + (a1 - a0) * i / n, t2 = a0 + (a1 - a0) * (i + 1) / n;
      for (let j = 0; j + 1 < perfil.length; j++) {
        const [r1, y1] = perfil[j], [r2, y2] = perfil[j + 1];
        quad(v, pol(r1, t1, y1), pol(r1, t2, y1), pol(r2, t2, y2), pol(r2, t1, y2));
      }
    }
  };
  // La tapa de un perfil cerrado y convexo, en el ángulo th.
  const tapar = (v, perfil, th) => {
    const k = perfil.length, c = perfil.reduce((s, p) => [s[0] + p[0] / k, s[1] + p[1] / k], [0, 0]);
    for (let j = 0; j + 1 < k; j++) tri(v, pol(c[0], th, c[1]), pol(perfil[j][0], th, perfil[j][1]), pol(perfil[j + 1][0], th, perfil[j + 1][1]));
  };

  // ── los montantes y las aberturas (calc → montaje) ──
  const mon = C.mon || { aberturas: [], grupos: [], sueltos: [], montantes: [], dm: 0 };
  const normAb = (xs) => (xs || []).map(([a0, a1]) => [norm(a0), norm(a0) + (a1 - a0)]).sort((x, y) => x[0] - y[0]);
  const aberturas = normAb(mon.aberturas), ventanas = normAb(mon.ventanas);
  // Los tramos de muro entre huecos (con ninguno, el círculo entero).
  const tramosEntre = (xs) => xs.length ? xs.map((ab, i) => {
    const sig = xs[(i + 1) % xs.length];
    return [ab[1], sig[0] + (i + 1 === xs.length ? TAU : 0)];
  }).filter(([a, b]) => b - a > 1e-6) : [[0, TAU]];
  const todos = [...aberturas, ...ventanas].sort((x, y) => x[0] - y[0]);
  const tramosMuro = tramosEntre(todos), tramosPiso = tramosEntre(aberturas);

  // ── el plancher ──
  const yTir = P.tir_alt, yPiso = yTir + P.osb_sup;
  const yViga = -osbI;
  for (const v of (C.vigas || [])) for (const sx of (v.n === 1 ? [0] : [-1, 1])) {
    const x = sx * v.x;
    barra("vigas", v3(x, yViga - P.viga_alt / 2, -v.L / 2), v3(x, yViga - P.viga_alt / 2, v.L / 2), P.viga_anc, P.viga_alt, [0, 1, 0], "madera2");
    const z0 = -v.L / 2 + (v.pilares > 1 ? P.pil_borde : v.L / 2);
    for (let i = 0; i < v.pilares; i++) {
      const z = z0 + i * v.largo;
      barra("pilares", v3(x, yViga - P.viga_alt - 0.6, z), v3(x, yViga - P.viga_alt, z), 0.14, 0.14, [1, 0, 0], "pilar");
    }
  }
  if (osbI > 0) disco("osb_inf", C.R, -osbI, 0, "osb");
  for (const t of (C.tirantes || [])) for (const sz of (t.n === 1 ? [0] : [-1, 1]))
    barra("tirantes", v3(-t.L / 2, yTir / 2, sz * t.x), v3(t.L / 2, yTir / 2, sz * t.x), P.tir_anc, P.tir_alt, [0, 1, 0], "madera");
  // 3d-19: el anillo del piso de listones curvados (3 vueltas de canto, en la ranura de los tirantes) o el sándwich de siempre
  if (C.ap.on) anillo("anillo_piso", C.ap.r1, C.ap.r2, yTir - C.ap.alto, yTir, "anillo");
  else anillo("anillo_piso", C.Rint, C.Rext_E ?? C.Rext, yTir - (C.alto_col ?? C.alto_an), yTir, "anillo");   // 3d-23: el del piso es el colado, aunque el de arriba sea en cintas
  disco("osb_sup", C.R, yTir, yPiso, "osb");

  // ── el trei: dos familias de listones a 60°, sobre su radio medio ──
  const yt = yPiso + P.alto;                     // cabeza del trei
  const yA0 = yt + (C.an ? C.an.y0 : -P.e_mad), yA = yA0 + C.alto_an;  // el anillo periférico: el trei cubre su primera capa (3d-23: las cintas, al ras de su cabeza)
  const yMuro = conAnillo ? yA0 : yt;              // 3d-12: sin anillo, el muro llega a la cabeza del trei
  const umb = P.umb_esp || 0;
  // El tope de los montantes: la cara de abajo del anillo o, sin anillo (3d-12),
  // la cara de abajo de la percha en el medio del montante.
  const yTope = conAnillo ? yA0 : yt + ES.bajo((C.R + C.r_trei_int) / 2);
  // Arriba de la abertura: hasta el tope, o un dintel si la abertura es más baja.
  const yAbre = Math.min(yPiso + umb + (P.alt_ab || 0), yTope);
  // En la simple sin anillo, si no entra un dintel entero debajo de las perchas, no va.
  const conDintel = yAbre < yTope - (conAnillo ? 0.01 : (P.esp_mon || 0));
  const yLibre = conDintel ? Math.min(yTope, yAbre + (P.esp_mon || 0)) : yTope;
  // 3d-13: la ventana, entre el alféizar y el dintel (si el dintel no entra bajo el tope, sube hasta él).
  // 3d-18: la ventana va del antepecho hasta el tope de los montantes (el cabezal queda arriba), sin dintel.
  const esp = P.esp_mon || 0, yv0 = yPiso + (P.vt_ant ?? 0.9), yv1 = yPiso + P.alto - P.e_mad;   // el tope de los montantes (chasis().yTope)
  const yvB = yv0 - umb;                          // 3d-14: la cara de abajo del piso de la ventana
  const huecos = [...aberturas.map(ab => ({ ab, yLo: -Infinity, yHi: yLibre })),
                  ...ventanas.map(ab => ({ ab, yLo: yvB, yHi: yTope }))];
  // Dónde corta el trei cada montante: todos, de piso a tope (también los de una ventana).
  const cortesMon = mon.montantes.map(a => ({ a, yLo: -Infinity }));
  const rT = C.r_trei - P.e_trei;
  const mitadMon = (P.esp_mon || 0) / 2 / rT + P.anc_trei / 2 / rT;   // lo que el montante le corta al trei
  const span = P.alto / Math.tan(Math.PI / 3);    // avance horizontal de un listón
  const n = C.n_pts, tramos = 8;
  for (const fam of [-1, 1]) for (let i = 0; i < n; i++) {
    const th0 = 2 * Math.PI * i / n, dth = fam * span / rT;
    for (let k = 0; k < tramos; k++) {
      const f1 = k / tramos, f2 = (k + 1) / tramos;
      const r = rT + fam * P.e_trei / 2;
      const p = (f) => v3(r * Math.cos(th0 + f * dth), yPiso + f * P.alto, r * Math.sin(th0 + f * dth));
      const m = (th0 + (f1 + f2) / 2 * dth), ym = yPiso + (f1 + f2) / 2 * P.alto;
      // El trei se corta en los montantes y en las aberturas (debajo del dintel).
      if (cortesMon.some(c => ym > c.yLo && dentro(m, [c.a - mitadMon, c.a + mitadMon]))) continue;
      if (huecos.some(h => ym > h.yLo && ym < h.yHi && dentro(m, h.ab))) continue;
      barra("trei", p(f1), p(f2), P.anc_trei, P.e_trei, [Math.cos(m), 0, Math.sin(m)], "trei");
    }
  }
  // Los zócalos, cortados en las aberturas (abajo los reemplaza el piso de la abertura).
  {
    const v = [], z1 = C.r_trei_int - P.e_int, z2 = C.r_trei_int;
    for (const [ya, yb] of [[yPiso, yPiso + P.anc_int], [yt - P.anc_int, yt]]) {
      const pf = [[z1, ya], [z2, ya], [z2, yb], [z1, yb], [z1, ya]];
      const tramos = (ya < yLibre) ? tramosPiso : [[0, TAU]];
      for (const [a, b] of tramos) { revolver(v, pf, a, b); if (b - a < TAU - 1e-6) { tapar(v, pf, a); tapar(v, pf, b); } }
    }
    malla("zocalos", "madera", v);
  }
  if (conAnillo && C.an && C.an.on) {
    // 3d-23: las vueltas de cinta, por fuera del trei (cada una su color, para contarlas), y el bulón de cada cruce
    for (let i = 0; i < C.an.vueltas; i++) out.push({ g: "anillo", tipo: "anillo", r1: C.an.r1 + i * C.an.esp, r2: C.an.r1 + (i + 1) * C.an.esp, y1: yA0, y2: yA, mat: i % 2 ? "madera2" : "anillo", sub: "cintas" });
    const yB = yt - (P.b_borde || 0.02);
    for (let j = 0; j < C.n_pts; j++) { const th = 2 * Math.PI * j / C.n_pts;
      barra("anillo", pol(C.r_trei_int - (P.e_int || 0) - 0.006, th, yB), pol(C.an.r2 + 0.012, th, yB), 0.008, 0.008, [0, 1, 0], "metal", "bulones"); }
  } else if (conAnillo) anillo("anillo", C.Rint, C.Rext, yA0, yA, "anillo");

  // ── 3d-17: el chasis de cada vano (geo-14) y los montantes sueltos ──
  {
    const rm = (C.R + C.r_trei_int) / 2, anchoR = C.R - C.r_trei_int;
    // Los sueltos, como siempre: radiales, del piso al tope.
    const deVano = new Set(mon.grupos.flatMap(g => g.montantes));
    for (const a of mon.montantes) if (!deVano.has(a))
      barra("montantes", pol(rm, a, yPiso), pol(rm, a, yTope), P.esp_mon, anchoR, [Math.cos(a), 0, Math.sin(a)], "montante", "sueltos");
    // Un prisma de planta convexa [[x, z], …] entre dos alturas (funciones de x y z), llevado al mundo.
    const prisma = (v, poly, top, bot, W) => {
      const T = poly.map(([x, z]) => W(x, top(x, z), z)), B = poly.map(([x, z]) => W(x, bot(x, z), z)), k = poly.length;
      for (let i = 1; i + 1 < k; i++) { tri(v, T[0], T[i], T[i + 1]); tri(v, B[0], B[i + 1], B[i]); }
      for (let i = 0; i < k; i++) { const j = (i + 1) % k; quad(v, B[i], B[j], T[j], T[i]); }
    };
    const arcoL = (K, x0, x1, n) => Array.from({ length: n + 1 }, (_, i) => { const x = x0 + (x1 - x0) * i / n; return [x, K.zArc(x)]; });
    const vS = [], vM = [], vC = [], vT = [], vTe = [];
    for (const g of mon.grupos) {
      const K = chasis(P, C, g), c = g.c, cs = Math.cos(c), sn = Math.sin(c), y0 = yPiso + K.yBase;
      const W = (x, y, z) => [(K.O + z) * cs - x * sn, y0 + y, (K.O + z) * sn + x * cs];   // el suelo: desde su cara de abajo
      // 3d-18: montantes, tapas y cabezal parten del PISO (la ventana igual que la puerta); sólo el suelo-alféizar va suspendido
      const Wb = (x, y, z) => [(K.O + z) * cs - x * sn, yPiso + y, (K.O + z) * sn + x * cs];
      const Wc = (sh) => (x, y, z) => Wb(x, y, z + sh(x));
      const { e, ME, MF, tE, zIn, zi, esp, hc, h } = K;
      const yT = K.yTope;                                        // el tope de los montantes, desde el piso
      const plano = (y) => () => y, bajo0 = () => 0;
      // el suelo: una pieza tallada
      prisma(vS, [[-e, 0], [e, 0], ...arcoL(K, e, -e, 24)], (x, z) => h(z), bajo0, W);
      prisma(vS, [[-e, zIn], [e, zIn], [e, 0], [-e, 0]], plano(esp), bajo0, W);
      for (const s of [1, -1]) {
        const X = (x) => s * x, zE = zi(e + ME);
        prisma(vS, [[X(e), zIn], [X(tE), zIn], [X(tE), zE], [X(e + ME), zE], [X(e), 0]], plano(esp), bajo0, W);     // el tope de atrás
        prisma(vS, [[X(e), 0], [X(e + ME), zE], [X(e + ME), zE + MF], [X(e), MF]], plano(hc), bajo0, W);            // la caja del montante
        prisma(vS, [[X(e), MF], [X(e + ME), zE + MF], ...arcoL(K, X(e + ME), X(e), 4)], (x, z) => h(z), bajo0, W);  // la caída delante
        prisma(vS, [[X(e + ME), zE], [X(tE), zE], ...arcoL(K, X(tE), X(e + ME), 4)], plano(esp), bajo0, W);        // el tope lateral
        // el montante: paralelogramo (cara del vano a escuadra, cantos al ángulo), la cabeza a 30° afuera
        const sh = (x) => zi(x), Wm = Wc(sh);
        // la cabeza sigue la cara de abajo de la percha (en la simple sin anillo); z local = zl + zi(x)
        const tope30 = (x, zl) => K.conAnillo ? yT : yT - Math.max(0, zl + zi(x) - K.zCabX(x)) * K.tanAng;
        const zc = Math.min(MF, K.zCabX(e + ME / 2) - zi(e + ME / 2));
        prisma(vM, [[X(e), 0], [X(e + ME), 0], [X(e + ME), zc], [X(e), zc]], plano(yT), plano(hc), Wm);
        if (zc < MF) prisma(vM, [[X(e), zc], [X(e + ME), zc], [X(e + ME), MF], [X(e), MF]], (x, z) => tope30(x, z), plano(hc), Wm);
        // la tapa interior: en el canto de adentro, al ras del vano, sobre el trei
        const ta = P.tapa_anc ?? 0.12;
        prisma(vT, [[X(e), -K.te], [X(e + ta), -K.te], [X(e + ta), 0], [X(e), 0]], plano(yT + K.cab), plano(K.yBase + esp), Wm);
        // la tapa exterior: labio, fondo de la ranura (abraza la nariz) y el resto sobre la lona
        const g0 = e - 0.0025, g1 = e + ME + 0.0025, L0 = g0 - 0.005, L1 = L0 + K.tapaExt, zl = MF - K.nariz, zo = zl + K.te;
        const tE30 = (x) => tope30(x, zo);
        for (const [xa, xb, za] of [[L0, g0, zl], [g0, g1, MF], [g1, L1, zl]])
          prisma(vTe, [[X(xa), za], [X(xb), za], [X(xb), zo], [X(xa), zo]], tE30, plano(hc), Wm);
      }
      // los montantes del medio de un grupo de varias aberturas: rectos
      for (let i = 1; i < K.k; i++) {
        const x0 = -e + i * K.ancho + (i - 1) * ME;
        prisma(vM, [[x0, 0], [x0 + ME, 0], [x0 + ME, MF], [x0, MF]], plano(yT), plano(hc), Wb);
      }
      // el cabezal: arriba de los montantes, plano adentro y cepillado a 30° afuera
      if (K.cab) {
        // recto, de punta a punta de los montantes; la arista de afuera, en curva (la del trei)
        const n = 12, xs = Array.from({ length: n + 1 }, (_, i) => -(e + ME) + 2 * (e + ME) * i / n);
        for (let i = 0; i < n; i++) {
          const xa = xs[i], xb = xs[i + 1], tA = K.zTrX(xa), tB = K.zTrX(xb), cA = K.zCabX(xa), cB = K.zCabX(xb);
          const zT = (x) => tA + (tB - tA) * (x - xa) / (xb - xa);
          prisma(vC, [[xa, zi(xa)], [xb, zi(xb)], [xb, tB], [xa, tA]], plano(yT + K.cab), plano(yT), Wb);
          prisma(vC, [[xa, tA], [xb, tB], [xb, cB], [xa, cA]], (x, z) => yT + K.cab - (z - zT(x)) * K.tanAng, plano(yT), Wb);
        }
      }
    }
    malla("suelo_ab", "umbral", vS); malla("montantes", "montante", vM, "vano"); malla("cabezales", "montante", vC);
    malla("tapas", "madera", vT, "int"); malla("tapas", "madera", vTe, "ext");
    if (conDintel) for (const [a0, a1] of aberturas) {
      const yd = yAbre + P.esp_mon / 2;
      barra("montantes", pol(rm, a0, yd), pol(rm, a1, yd), anchoR, P.esp_mon, [0, 1, 0], "montante", "vano");
    }
    // Las ventanas: el vidrio entre los montantes, del antepecho al tope (sin dintel: arriba va el cabezal).
    const vv = [];
    for (const [a0, a1] of ventanas) {
      quad(vv, pol(rm, a0, yv0), pol(rm, a1, yv0), pol(rm, a1, yv1), pol(rm, a0, yv1));
    }
    malla("vidrios", "vidrio", vv);
  }

  // ── la cal (un calce por percha) y la doble cinta ──
  const rCinta = C.R - C.c;
  if (!simple) for (let i = 0; i < P.n_per_r; i++) {
    const th = 2 * Math.PI * i / P.n_per_r;
    out.push({ g: "cal", tipo: "calce", th, ancho: P.p_alt, mat: "cal",
      perfil: [[C.Rint, yA], [rCinta, yA], [rCinta, yA + C.tri_tr], [C.Rint, yA + C.h0]] });
  }
  if (!simple) anillo("cinta", rCinta, C.R, yA + C.cinta_max - P.anc_per, yA + C.cinta_max, "cinta");

  // ── la primera capa: los triángulos, y la percha radial si hace falta ──
  const yB = yt + P.tri_anc / 2;                  // centro de la madera en la base
  const beta = C.beta * Math.PI / 180, delta = Math.PI / C.nt;
  const B = C.cuerda, M = C.mediana;
  const segs = arriostramiento(B, M);
  const esq = [];                                 // las tres puntas de cada triángulo (para las capas)
  for (let k = 0; k < (simple ? 0 : C.nt); k++) {
    const th = 2 * Math.PI * k / C.nt;
    const A = rotY(v3(C.Rint * Math.cos(beta), yB, C.Rint * Math.sin(beta)), th);
    const Bp = rotY(v3(C.Rint * Math.cos(beta), yB, -C.Rint * Math.sin(beta)), th);
    const Cv = rotY(v3(P.r_toono, yB + C.h_vert, 0), th);
    const mid = mul(addv(A, Bp), 0.5);
    const u = nor(sub(Bp, A)), w = nor(sub(Cv, mid));
    const nrm = nor(cross(w, u));
    const pt = (s, t) => addv(mid, addv(mul(u, s), mul(w, t)));
    for (const s of segs) barra("triangulos", pt(s.s1, s.t1), pt(s.s2, s.t2), P.tri_esp, P.tri_anc, nrm, "triangulo");
    esq.push({ A, Bp, Cv });
    if (C.con_radial) {
      const a = th + delta, yv = yB + (C.Rint - P.r_toono) * tan;
      const p1 = v3(C.Rint * Math.cos(a), yB, -C.Rint * Math.sin(a));
      const p2 = v3(P.r_toono * Math.cos(a), yv, -P.r_toono * Math.sin(a));
      const arriba = [Math.sin(rad) * Math.cos(a), Math.cos(rad), -Math.sin(rad) * Math.sin(a)];
      barra("radiales", p1, p2, P.tri_esp, P.tri_anc, arriba, "radial");
    }
  }

  // ── el toono: anillo de sujeción, coronas de relleno, anillo superior ──
  // En la simple la percha apoya en el canto de afuera del anillo (no hay cal):
  // su cara de abajo es otra recta, y todo lo de arriba sale de ella.
  const yAbajo = simple ? (r) => yt + ES.bajo(r) : (r) => yA + C.h0 + (C.Rint - r) * tan;
  const yC = simple ? undefined : yB + C.h_vert;
  const ySuj1 = yC - P.tri_anc / 2, ySuj0 = ySuj1 - 0.02;
  const yPerchaToono = yAbajo(P.r_toono);                      // cara de abajo de la percha
  let relleno = 0, nCor = 0;
  if (!simple) {
    const ySup1 = yPerchaToono + 0.02, ySup0 = ySup1 - 0.05;
    anillo("toono", P.r_toono - 0.03, P.r_toono + 0.02, ySuj0, ySuj1, "toono");
    relleno = Math.max(0, ySup0 - ySuj1);
    nCor = Math.max(1, Math.round(relleno / P.e_mad));
    for (let i = 0; i < nCor; i++)
      anillo("toono", P.r_toono - 0.03, P.r_toono, ySuj1 + i * relleno / nCor, ySuj1 + (i + 1) * relleno / nCor, i % 2 ? "toono" : "toono2");
    anillo("toono", P.r_toono - 0.05, P.r_toono, ySup0, ySup1, "toono");
  }

  // ── la segunda capa: las perchas, de la cal al toono y con su desborde.
  //    En la simple son la única capa: una por punto de arriba del trei, en el
  //    extremo de arriba de un listón, y del toono (sin meterse) al desborde. ──
  const nPer = simple ? C.n_pts : P.n_per_r, th0P = simple ? span / rT : 0;
  const rIn = simple ? P.r_toono : P.r_toono - 0.02, rOut = C.Rp;
  for (let i = 0; i < nPer; i++) {
    const th = th0P + 2 * Math.PI * i / nPer;
    const d = [Math.cos(th), 0, Math.sin(th)];
    const off = P.p_anc / 2 / cos;
    const p1 = v3(rIn * d[0], yAbajo(rIn) + off, rIn * d[2]);
    const p2 = v3(rOut * d[0], yAbajo(rOut) + off, rOut * d[2]);
    const arriba = nor([Math.sin(rad) * d[0], Math.cos(rad), Math.sin(rad) * d[2]]);
    barra("perchas", p1, p2, P.p_alt, P.p_anc, arriba, "percha");
    if (ES) {
      // La escuadra METÁLICA (3d-12), como la del piso: chapa de 40 × 3 mm. La
      // pata contra la cara de afuera del trei (o del anillo), tomada por el
      // bulón del último agujero; el ala, doblada al ángulo del techo, sale
      // hacia el desborde por debajo de la percha, con el tornillo 6×40.
      const ch = 0.003, an = 0.04, nAla = [Math.sin(rad) * d[0], Math.cos(rad), Math.sin(rad) * d[2]];
      const [[, y1], [, y2]] = ES.pata, [[ra, ya], [rb2, yb2]] = ES.ala;
      barra("escuadras", pol(ES.rb + ch / 2, th, yt + y1), pol(ES.rb + ch / 2, th, yt + y2), an, ch, d, "metal");
      barra("escuadras", addv(pol(ra, th, yt + ya), mul(nAla, -ch / 2)), addv(pol(rb2, th, yt + yb2), mul(nAla, -ch / 2)), an, ch, nAla, "metal");
      const [rs, ys] = ES.tornillo, ps = pol(rs, th, yt + ys);
      barra("escuadras", ps, addv(ps, mul(nAla, 0.04)), 0.006, 0.006, [0, 1, 0], "metal");
      if (ES.bulon !== null)
        barra("escuadras", pol(C.r_trei_int - (P.e_int || 0) - 0.008, th, yt + ES.bulon), pol(ES.rb + 0.012, th, yt + ES.bulon), 0.01, 0.01, [0, 1, 0], "metal");
    }
  }
  // ── el cable de acero de la simple (3d-12, Mauro: «la yurta más simple lleva
  //    solamente un cable de acero que hace todo el borde perímetro… al extremo
  //    de las perchas»): pasa por una perforación de cada una, a media altura.
  if (ES && !ES.conAnillo) anillo("cable", ES.rCable - 0.003, ES.rCable + 0.003, yt + ES.yCable - 0.003, yt + ES.yCable + 0.003, "cable");

  // ── la cinta del alero: dos capas en la punta de las perchas, al ras de su
  //    canto de arriba (como la doble cinta del muro). Remata el borde del alero
  //    y la lona pasa por encima. ──
  const yTopP = (r) => yAbajo(r) + P.p_anc / cos;          // canto de arriba de la percha
  const yAl = yTopP(rOut);
  anillo("cinta_alero", rOut, rOut + P.e_per, yAl - P.anc_per, yAl, "cinta");
  anillo("cinta_alero", rOut + P.e_per, rOut + C.c, yAl - P.anc_per, yAl, "cinta");

  // ── LAS CAPAS ─────────────────────────────────────────────────────────
  // Techo, primera mitad: algodón y freno de vapor apoyados SOBRE los
  // triángulos. Siguen la cara de arriba de los triángulos y, en los canales,
  // el plano entre dos triángulos vecinos (la percha radial queda debajo):
  // es la cáscara convexa de la base y el toono, levantada. En el borde bajan
  // hasta el canto interior del anillo.
  const dzTri = P.tri_anc / 2 / Math.cos((C.dip || P.ang) * Math.PI / 180) + 0.012;
  const sube = (p, dz) => [p[0], p[1] + dz, p[2]];
  const nt = esq.length;
  const cascara = (v, dz) => {
    for (let k = 0; k < nt; k++) {
      const e = esq[k], f = esq[(k + 1) % nt];
      tri(v, sube(e.A, dz), sube(e.Bp, dz), sube(e.Cv, dz));
      quad(v, sube(e.Bp, dz), sube(f.A, dz), sube(f.Cv, dz), sube(e.Cv, dz));
    }
  };
  // De un borde de la cáscara (cuerdas) a un círculo de radio r y altura y.
  const ang = (p) => Math.atan2(p[2], p[0]);
  const faldon = (v, bordes, dz, r, y) => {
    for (const [p, q] of bordes) {
      const a = ang(p); let d = ang(q) - a; d = Math.atan2(Math.sin(d), Math.cos(d));
      const n = 6;
      for (let i = 0; i < n; i++) {
        const c1 = sube(p.map((x, j) => x + (q[j] - x) * i / n), dz), c2 = sube(p.map((x, j) => x + (q[j] - x) * (i + 1) / n), dz);
        quad(v, c1, c2, pol(r, a + d * (i + 1) / n, y), pol(r, a + d * i / n, y));
      }
    }
  };
  const bordeBase = esq.flatMap((e, k) => [[e.A, e.Bp], [e.Bp, esq[(k + 1) % nt].A]]);
  const bordeToono = esq.map((e, k) => [e.Cv, esq[(k + 1) % nt].Cv]);
  if (nt) {
    for (const [g, mat, dz] of [["algodon_techo", "algodon", dzTri], ["freno_techo", "freno", dzTri + 0.006]]) {
      const v = []; cascara(v, dz); faldon(v, bordeBase, dz, C.Rint, yA + 0.002); malla(g, mat, v);
    }
  }
  // La aislación del techo: de la cáscara al Tyvek, del toono a la cinta.
  const yTy = (r) => yAbajo(r) - 0.002;                    // el Tyvek, debajo de las perchas
  if (!simple) {
    const v = [], dz = dzTri + 0.010, rC = C.R - C.c, yI = (r) => yTy(r) - 0.003;
    if (nt) { cascara(v, dz); faldon(v, bordeBase, dz, C.Rint, yA + 0.004); faldon(v, bordeToono, dz, P.r_toono, yI(P.r_toono)); }
    // Llena TODO (Mauro, 2-nov: «el aislante debe llenar todos los espacios»):
    // sobre el anillo, entre calces, hasta el borde y debajo de la doble cinta.
    const yCb = yA + C.cinta_max - P.anc_per - 0.002;
    revolver(v, [[C.Rint, yA + 0.004], [C.R - 0.002, yA + 0.004], [C.R - 0.002, yCb], [rC, yCb], [rC, yI(rC)], [P.r_toono, yI(P.r_toono)]]);
    malla("aislacion_techo", "aislacion", v);
  }
  // El Tyvek: cierra el primer techo. Del toono al borde, pasando sobre la
  // cal (las perchas se atornillan encima, en sándwich), y baja por la cinta
  // del borde, donde se fija y se sella sobre la lona del muro.
  if (!simple) {
    const v = [];
    revolver(v, [[P.r_toono, yTy(P.r_toono)], [C.R, yTy(C.R)], [C.R + 0.006, yTy(C.R)], [C.R + 0.006, yTy(C.R) - P.anc_per - 0.03]]);
    malla("tyvek", "tyvek", v);
  }
  // La lona del techo: sobre las perchas, del toono hasta pasar la cinta del
  // alero; baja y el urlete con el cordón la cierra por debajo del alero.
  // En la simple las capas van todas ENCIMA de las perchas (se ven desde
  // adentro): algodón, freno, la aislación de `s_ais`, Tyvek y la lona. Pasan
  // sobre la cinta del alero.
  const sAis = Math.max(0, P.s_ais ?? 0.04);
  const yS = (r) => yTopP(Math.min(r, rOut));
  if (simple) {
    const r1 = P.r_toono, r2 = rOut + C.c + 0.002;
    const cono = (dz) => [[r1, yS(r1) + dz], [rOut, yS(rOut) + dz], [r2, yS(r2) + dz]];
    for (const [g, mat, dz] of [["algodon_techo", "algodon", 0.003], ["freno_techo", "freno", 0.006], ["tyvek", "tyvek", 0.010 + sAis]]) {
      const v = []; revolver(v, cono(dz)); malla(g, mat, v);
    }
    const v = [];
    const ya = (r) => yS(r) + 0.008, yb = (r) => yS(r) + 0.008 + sAis;
    revolver(v, [[r1, ya(r1)], [rOut, ya(rOut)], [r2, ya(r2)], [r2, yb(r2)], [rOut, yb(rOut)], [r1, yb(r1)], [r1, ya(r1)]]);
    malla("aislacion_techo", "aislacion", v);
  }
  const yLona = simple ? (r) => yS(r) + 0.013 + sAis : (r) => yTopP(r) + 0.003;
  {
    const v = [], r1 = simple ? P.r_toono : Math.max(0.05, P.r_toono - 0.05), rC = rOut + C.c + 0.003;
    // 3d-27 (geo-20): la banda de cierre baja lo que calcula la lona lazada y entra hacia el centro (la soga, en el dobladillo)
    const Z = C.lona, baja = Z ? Z.bajada : Math.max(P.anc_per + 0.01, 0.1), entra = Z ? Z.entra : 0.04, yBorde = simple ? yLona(rC) : yAl + 0.003;
    revolver(v, [[r1, yLona(r1)], [rOut, yLona(rOut)], [rC, yBorde], [rC, yBorde - baja], [rC - entra, yBorde - baja]]);
    malla("lona_techo", "lona", v);
    // El cierre: la banda con las anillas baja sobre la línea de una percha, y
    // el cordón la cose en zigzag con las del borde de la lona.
    const th = th0P + 2 * Math.PI * Math.round(nPer / 8) / nPer;
    const arriba = nor([Math.sin(rad) * Math.cos(th), Math.cos(rad), Math.sin(rad) * Math.sin(th)]);
    // 3d-20: la lona EN PAÑOS (lona_tipo 2) no se cierra en cono: ni banda ni cordón.
    if (P.lona_tipo !== 2) barra("lona_techo", sube(pol(r1, th, yLona(r1)), 0.004), sube(pol(rOut, th, yLona(rOut)), 0.004), 0.08, 0.004, arriba, "lona2");
    const pasos = P.lona_tipo === 2 ? 0 : Math.max(2, Math.round((rOut - r1) / cos / 0.25));
    const lado = (i) => (i % 2 ? 1 : -1) * 0.035;
    for (let i = 0; i < pasos; i++) {
      const ra = r1 + (rOut - r1) * i / pasos, rb = r1 + (rOut - r1) * (i + 1) / pasos;
      const pa = pol(ra, th + lado(i) / ra, yLona(ra) + 0.008), pb = pol(rb, th + lado(i + 1) / rb, yLona(rb) + 0.008);
      barra("lona_techo", pa, pb, 0.006, 0.006, arriba, "cordon");
    }
  }
  // ── EL TOONO, arriba (3d-6, Mauro, 2-nov): el anillo de sujeción de las
  //    perchas termina en las CÁMARAS de ventilación: entre percha y percha,
  //    afuera de un DIENTE cerrado hacia adentro que sube hasta la lona y marca
  //    su límite. Trenzada la lona, se le hacen los orificios sobre las cámaras
  //    y se sella con el ANILLO TAPA, hermanado con las cámaras del toono: hace
  //    los huecos al exterior de la lona con el canal mirando hacia abajo.
  //    Encima, la pieza de cierre: una fracción de DOMO GEODÉSICO. ──
  // El remate del toono: en el doble techo, el anillo tapa sobre las cámaras;
  // en la simple, un anillo plano del mismo vuelo sobre el aro de las perchas.
  // Encima va el DOMO o el SOBREALTO (P.tono_tipo), los dos sobre el mismo borde.
  let rT1, yBase, cima = 0;
  if (!simple) {
    const rD = P.r_toono - 0.05, eD = P.diente ?? 0.015;
    anillo("toono", rD, rD + eD, yPerchaToono + 0.02, yLona(rD) - 0.003, "toono2");
    const yT0 = yLona(rD) + 0.003, yT1 = yT0 + (P.tapa_cam ?? 0.03);
    rT1 = P.r_toono + (P.tapa_vuelo ?? 0.05);
    anillo("tapa", rD, rD + eD, yT0, yT1, "tapa");                      // cerrado hacia adentro
    anillo("tapa", rD, rT1, yT1, yT1 + 0.02, "tapa");                   // la tapa
    // El faldón NO toca la lona: deja una ranura por donde sale el aire, hacia abajo.
    anillo("tapa", rT1 - 0.012, rT1, yLona(rT1) + (P.tapa_ranura ?? 0.03), yT1, "tapa");
    for (let i = 0; i < P.n_per_r; i++) {                               // los tabiques, sobre las perchas
      const th = 2 * Math.PI * i / P.n_per_r, r1 = rD + eD, r2 = rT1 - 0.012;
      barra("tapa", pol(r1, th, (yLona(r1) + yT1) / 2), pol(r2, th, (yLona(r2) + yT1) / 2 + 0), P.p_alt, 0.001 + yT1 - yLona(r1), [0, 1, 0], "tapa");
    }
    yBase = yT1 + 0.02;
  } else {
    // El aro de la simple: las perchas llegan a su cara de afuera; la lona, a su canto.
    const yTo0 = yAbajo(P.r_toono) - 0.04, yTo1 = yLona(P.r_toono) + 0.01;
    rT1 = P.r_toono + (P.tapa_vuelo ?? 0.05);
    anillo("toono", P.r_toono - 0.07, P.r_toono, yTo0, yTo1, "toono");
    anillo("toono", P.r_toono - 0.07, rT1, yTo1, yTo1 + 0.02, "toono2");
    yBase = yTo1 + 0.02;
  }
  if (!sobre) {
    // El domo: un casquete de esfera geodésica sobre la tapa, hasta el borde
    // EXTERIOR del anillo tapa (3d-7, Mauro: «al borde exterior del anillo que
    // va a cerrar la cámara»), y bajo: un tercio de la circunferencia, la parte
    // de arriba, la de menos pendiente (dom_ang 60 = un arco de 120°).
    const phi = Math.min(Math.PI / 2, Math.max(0.2, (P.dom_ang ?? 60) * Math.PI / 180));
    const Rd = rT1 / Math.sin(phi), yc = yBase + 0.03 - Rd * Math.cos(phi);
    out.push({ g: "domo", tipo: "anillo", r1: rT1 - 0.04, r2: rT1, y1: yBase, y2: yBase + 0.03, mat: "domo", sub: "estructura" });
    const { aristas, caras } = geodesica(Math.max(1, Math.min(6, Math.round(P.dom_frec ?? 3))));
    const cosC = Math.cos(phi), dentroC = (p) => p[1] >= cosC - 1e-9;
    const aMundo = (p) => [p[0] * Rd, yc + p[1] * Rd, p[2] * Rd];
    for (let [a, b] of aristas) {
      if (!dentroC(a) && !dentroC(b)) continue;
      if (!dentroC(a)) [a, b] = [b, a];
      if (!dentroC(b)) { const t = (a[1] - cosC) / (a[1] - b[1]); b = a.map((x, j) => x + (b[j] - x) * t); }
      const m = a.map((x, j) => (x + b[j]) / 2);
      barra("domo", aMundo(a), aMundo(b), 0.03, 0.04, m, "domo", "estructura");
    }
    const vd = [];
    for (const [a, b, c] of caras) if (dentroC(a) && dentroC(b) && dentroC(c)) tri(vd, aMundo(a), aMundo(b), aMundo(c));
    malla("domo", "vidrio", vd, "policarbonato");
  } else {
    // EL SOBREALTO (3d-11, Mauro, 17-nov: «un techo en sobrealto en el toono
    // con un pequeño desborde y ventanas alrededor… de unos 30 cm de alto,
    // unas 8, que se abren hacia arriba hacia afuera»). Un prisma de n caras
    // sobre el remate: solera, un parante en cada vértice y cabezal, de 5 × 5;
    // en cada cara una ventana abisagrada en el cabezal que abre `sa_abre`
    // grados hacia afuera (la parte de abajo sale y sube), con su compás; y el
    // techito piramidal, con una limatesa por vértice y `sa_desb` de desborde.
    const n = Math.max(3, Math.round(P.sa_vent ?? 8)), hV = Math.max(0.1, P.sa_alto ?? 0.30);
    const rS = rT1 - 0.02, e = 0.05, rTe = rS + (P.sa_desb ?? 0.15);
    const tT = Math.tan(Math.max(5, Math.min(60, P.sa_ang ?? 25)) * Math.PI / 180);
    const abreMax = Math.max(0, Math.min(80, P.sa_abre ?? 30)) * Math.PI / 180;
    // Las que se abren: `sa_abiertas`, repartidas parejo (dos = opuestas); las demás, cerradas.
    const nAb = Math.max(0, Math.min(n, Math.round(P.sa_abiertas ?? 2)));
    const abiertas = new Set(Array.from({ length: nAb }, (_, j) => Math.round(j * n / nAb) % n));
    const y0 = yBase, y1 = y0 + e, y2 = y1 + hV, y3 = y2 + e;
    const V = (i, r, y) => pol(r, TAU * i / n, y), sn = Math.sin(Math.PI / n), cs = Math.cos(Math.PI / n);
    const vv = [], vt = [];
    const yR = (r) => y3 + (rS - r) * tT;                         // cara de abajo de la limatesa
    for (let i = 0; i < n; i++) {
      const ai = TAU * i / n, am = TAU * (i + 0.5) / n;
      const nrm = [Math.cos(am), 0, Math.sin(am)], tg = [-Math.sin(am), 0, Math.cos(am)];
      for (const yc of [y0 + e / 2, y2 + e / 2]) barra("sobrealto", V(i, rS - e / 2, yc), V(i + 1, rS - e / 2, yc), e, e, [0, 1, 0], "toono", "solera");
      barra("sobrealto", V(i, rS - e / 2, y1), V(i, rS - e / 2, y2), e, e, [Math.cos(ai), 0, Math.sin(ai)], "toono2", "parantes");
      barra("sobrealto", [0, yR(0) + P.p_anc / 2, 0], V(i, rTe, yR(rTe) + P.p_anc / 2), P.p_alt, P.p_anc, [0, 1, 0], "toono", "limatesas");
      const top = (r) => yR(r) + P.p_anc + 0.003;
      tri(vt, [0, top(0), 0], V(i, rTe, top(rTe)), V(i + 1, rTe, top(rTe)));
      // La ventana: marco de 3,5 cm y vidrio, colgada del cabezal por afuera.
      const w = 2 * rS * sn - e - 0.01, h = hV - 0.01, fr = 0.035, abre = abiertas.has(i) ? abreMax : 0;
      const H0 = addv(mul(nrm, rS * cs + 0.012), [0, y2 - 0.005, 0]);
      const baja = addv([0, -Math.cos(abre), 0], mul(nrm, Math.sin(abre)));
      const Q = (s, d) => addv(H0, addv(mul(tg, s), mul(baja, d)));
      barra("ventanas", Q(-w / 2, fr / 2), Q(w / 2, fr / 2), 0.03, fr, baja, "madera", "marcos");
      barra("ventanas", Q(-w / 2, h - fr / 2), Q(w / 2, h - fr / 2), 0.03, fr, baja, "madera", "marcos");
      for (const sx of [-1, 1]) barra("ventanas", Q(sx * (w / 2 - fr / 2), fr), Q(sx * (w / 2 - fr / 2), h - fr), 0.03, fr, tg, "madera", "marcos");
      quad(vv, Q(-w / 2 + fr, fr), Q(w / 2 - fr, fr), Q(w / 2 - fr, h - fr), Q(-w / 2 + fr, h - fr));
      if (abre > 0.02) barra("ventanas", addv(mul(nrm, rS * cs), [0, y1 + 0.03, 0]), Q(w / 2 - fr, h - fr), 0.012, 0.012, [0, 1, 0], "tapa", "compas");
    }
    malla("ventanas", "vidrio", vv, "vidrio");
    malla("sobrealto", "lona", vt, "techito");
    cima = yR(0) + 0.08;
  }

  // El muro: del trei hacia afuera, cortado en las aberturas (arriba de una
  // abertura más baja que el anillo, las capas siguen).
  const capaMuro = (g, mat, perfil, y0, y1, cerrado) => {
    const v = [];
    const f = (ya, yb) => perfil(ya, yb);
    const tramos = [...tramosMuro.map(t => [t, y0, y1])];
    for (const h of huecos) {                        // debajo y encima de cada hueco, el muro sigue
      if (h.yLo > y0 + 0.001) tramos.push([h.ab, y0, Math.min(y1, h.yLo)]);
      if (y1 > h.yHi + 0.001) tramos.push([h.ab, Math.max(y0, h.yHi), y1]);
    }
    for (const [[a, b], ya, yb] of tramos) {
      const pf = f(ya, yb); revolver(v, pf, a, b);
      if (cerrado && b - a < TAU - 1e-6) { tapar(v, pf, a); tapar(v, pf, b); }
    }
    malla(g, mat, v);
  };
  const rM = C.r_trei;
  capaMuro("algodon_muro", "algodon", (a, b) => [[rM + 0.003, a], [rM + 0.003, b]], yPiso, yMuro);
  capaMuro("freno_muro", "freno", (a, b) => [[rM + 0.006, a], [rM + 0.006, b]], yPiso, yMuro);
  // La aislación del muro sube también al costado del anillo, hasta su cara de arriba.
  capaMuro("aislacion_muro", "aislacion", (a, b) => conAnillo && b >= yA0 - 1e-9
    ? [[rM + 0.009, a], [C.R - 0.002, a], [C.R - 0.002, yA], [C.Rext + 0.002, yA], [C.Rext + 0.002, b], [rM + 0.009, b], [rM + 0.009, a]]
    : [[rM + 0.009, a], [C.R - 0.002, a], [C.R - 0.002, b], [rM + 0.009, b], [rM + 0.009, a]], yPiso, yMuro, true);
  capaMuro("lona_muro", "lona_muro", (a, b) => [[C.R + 0.003, a], [C.R + 0.003, b]], -osbI - 0.02, simple ? yAbajo(C.R) - 0.003 : yA + C.cinta_max);

  // ── LA TAPA AISLANTE del toono (3d-8, Mauro, 2-nov: «para bloquear el calor
  //    del sol… impedir la acumulación de rayos ultravioletas que pasan por una
  //    gran abertura»): un disco con material aislante y una cara vista. Gira
  //    sobre una bisagra en la parte inferior del toono: abierta, queda plegada
  //    contra el techo con la cara vista hacia abajo; para cerrarla se baja, se
  //    gira, se engancha a la cuerda que pasa por roldanas del lado opuesto
  //    hasta una manivela en el trei, y al girar la manivela sube y cierra
  //    como una tapa, dejando una rendija de ventilación. `ts_giro`: 0 cerrada,
  //    1 abierta contra el techo. Es del doble techo: la simple no la lleva. Y con el SOBREALTO
  //    tampoco (3d-20, Mauro, 26-nov-2026: «las ventanas son laterales y no tiene la llegada cenital
  //    del sol»): sólo va con el domo. ──
  if (!simple && P.tono_tipo !== 2) {
    const rI = P.r_toono - 0.03, gap = P.ts_rendija ?? 0.02, e = P.ts_esp ?? 0.06;
    const Rt = rI - 0.01, thH = Math.PI;                       // la bisagra, del lado de atrás
    const yH = ySuj0 - gap;                                    // cara de arriba de la tapa, cerrada
    const H = pol(rI, thH, yH - e);                             // la bisagra, en el canto de abajo
    const eje = [-Math.sin(thH), 0, Math.cos(thH)];            // tangente en la bisagra
    // Abierta queda paralela a la cara del triángulo que tiene encima, que
    // baja con su propia pendiente (`dip`), un poco más que el techo.
    const giro = Math.max(0, Math.min(1, P.ts_giro ?? 1)) * (Math.PI - (C.dip || P.ang) * Math.PI / 180);
    const rodar = (p) => {                                      // Rodrigues alrededor del eje por H
      const v = sub(p, H), c = Math.cos(giro), s = Math.sin(giro), k = eje;
      const kv = cross(k, v), kd = k[0] * v[0] + k[1] * v[1] + k[2] * v[2];
      return addv(H, addv(addv(mul(v, c), mul(kv, s)), mul(k, kd * (1 - c))));
    };
    // Cerrada: centrada en el eje del toono, la cara de arriba a la rendija.
    const n = 48, v = [], cx = 0, cz = 0, ya = yH, yb = yH - e;
    const P0 = (a, y) => rodar([cx + Rt * Math.cos(a), y, cz + Rt * Math.sin(a)]);
    const cen = (y) => rodar([cx, y, cz]);
    for (let i = 0; i < n; i++) {
      const a1 = 2 * Math.PI * i / n, a2 = 2 * Math.PI * (i + 1) / n;
      tri(v, cen(ya), P0(a1, ya), P0(a2, ya)); tri(v, cen(yb), P0(a2, yb), P0(a1, yb));
      quad(v, P0(a1, ya), P0(a2, ya), P0(a2, yb), P0(a1, yb));
    }
    malla("tapa_sol", "aislacion", v);
    // La cara vista: el bastidor de madera (un aro y listones). Mira SIEMPRE
    // hacia adentro (Mauro: «se gira para que la cara expuesta siempre siga
    // siendo la misma»): al bajarla se gira, y la cara refractaria, con la
    // aislación y la luz, queda del lado que no se ve. Por eso el bastidor va
    // de un lado o del otro según de qué lado del giro quedó.
    const yv = (P.ts_giro ?? 1) >= 0.5 ? ya + 0.01 : yb - 0.01;
    for (let i = 0; i < n; i++) {
      const a1 = 2 * Math.PI * i / n, a2 = 2 * Math.PI * (i + 1) / n;
      barra("tapa_sol", P0(a1, yv), P0(a2, yv), 0.03, 0.02, sub(cen(ya), cen(yb)), "madera");
    }
    for (const f of [-0.5, 0, 0.5]) {
      const z = f * Rt, x = Math.sqrt(Rt * Rt - z * z);
      barra("tapa_sol", rodar([-x, yv, z]), rodar([x, yv, z]), 0.03, 0.02, sub(cen(ya), cen(yb)), "madera");
    }
    // La bisagra (fija para siempre) y la manivela en el muro. Las SOGAS van
    // escondidas detrás de la tela de terminación (3d-10) y desde 3d-11 no se
    // dibujan (Mauro, 17-nov-2026): del recorrido se ocupa la obra.
    barra("tapa_sol", pol(rI + 0.02, thH, ySuj0), pol(rI + 0.02, thH, yH - e), 0.05, 0.03, [Math.cos(thH), 0, Math.sin(thH)], "tapa");
    // La manivela, en el medio del primer arco libre del muro (3d-20): en el ángulo 0 está el primer vano.
    const thM = manivelaAng(mon);
    const pM = (r, y) => pol(r, thM, y), tg = [-Math.sin(thM), 0, Math.cos(thM)];
    barra("tapa_sol", pM(C.r_trei_int, yPiso + 1.4), pM(C.r_trei_int - 0.05, yPiso + 1.4), 0.18, 0.18, [0, 1, 0], "tapa"); // la manivela
    barra("tapa_sol", pol(C.r_trei_int - 0.05, thM + 0.02 / C.r_trei_int, yPiso + 1.4), pol(C.r_trei_int - 0.05, thM + 0.02 / C.r_trei_int, yPiso + 1.52), 0.02, 0.02, tg, "tapa"); // la traba
  }

  return { piezas: out, alto: Math.max(yPerchaToono + 0.1, cima), suelo: yViga - P.viga_alt - 0.6, yt, yA, yC, nCor, relleno, yAbre, conDintel };
}

const COLORES = {
  madera: 0xd9b27c, madera2: 0xc49a62, pilar: 0x8a6a4a, osb: 0xd8bf8a, anillo: 0xc8874a,
  trei: 0xe0b98a, cal: 0xb98a4f, cinta: 0xcc9a5e, triangulo: 0xe2a95c, radial: 0xd4a362,
  toono: 0xa86a3a, toono2: 0xc08050, percha: 0x9c6b3c,
  montante: 0xb07a44, umbral: 0x8f5a2e, tapa: 0x7a4a2a, domo: 0xeadfcf, vidrio: 0xbfe3f2,
  algodon: 0xf1e9d8, freno: 0x7f9fb8, aislacion: 0xf0cf73, tyvek: 0xf6f6f2,
  metal: 0x9aa1a8, cable: 0x5c6166, lona: 0x5f6b5a, lona2: 0x4b5547, cordon: 0x1e1e1e, oculto: 0x9a3a2a, lona_muro: 0x8f8a72,
};
// Las membranas finas se ven a través: el freno y el Tyvek dejan ver lo de abajo.
const OPACIDAD = { freno: 0.6, tyvek: 0.75, vidrio: 0.3 };   // el OSB, opaco desde 3d-15

// ── LAS COTAS DE UNA PIEZA (3d-24) ──
// Una pieza tipo del material `k`, en coordenadas locales (m; y arriba; centrada en x y z, apoyada en y = 0): los
// sólidos («caja», con giro en y opcional; «anillo»; «perfil» extruido en z), las líneas de cota (segmentos con sus
// topes y líneas de referencia) y los rótulos. Sin navegador: el banco la prueba y `montar` la dibuja. null si el
// material no es una pieza de madera con forma propia.
export function cotaDe(k, P, C, i = 0) {
  const m = (v) => (v < 0.1 ? `${Math.round(v * 1000)} mm` : `${v.toFixed(3).replace(".", ",")} m`);
  const mm = (v) => `${Math.round(v * 1000)}`;
  const out = (solidos, lineas, rotulos, tam, lam) => ({ k, solidos, lineas, rotulos, tam, lam });   // lam (3d-26): la ficha de la lámina 2D de esa pieza
  // una cota: la línea, sus dos topes (perpendiculares, en la dirección `t`) y, si se pide, las líneas de referencia desde `de`
  const cota = (L, a, b, t, ref) => {
    L.push([...a, ...b]);
    for (const q of [a, b]) L.push([q[0] - t[0], q[1] - t[1], q[2] - t[2], q[0] + t[0], q[1] + t[1], q[2] + t[2]]);
    if (ref) for (const [q, r] of ref) L.push([...q, ...r]);
  };
  const barra = (largo, alto, ancho, nota, rot = ["alto", "ancho"]) => {
    if (!(largo > 0 && alto > 0 && ancho > 0)) return null;
    const s = Math.max(largo, alto, ancho), d = Math.max(0.03, 0.07 * s), t = d / 4, L = [];
    const x2 = largo / 2, z2 = ancho / 2;
    cota(L, [-x2, 0, z2 + d], [x2, 0, z2 + d], [0, 0, t], [[[-x2, 0, z2], [-x2, 0, z2 + d * 1.3]], [[x2, 0, z2], [x2, 0, z2 + d * 1.3]]]);
    cota(L, [x2 + d, 0, z2], [x2 + d, alto, z2], [t, 0, 0], [[[x2, 0, z2], [x2 + d * 1.3, 0, z2]], [[x2, alto, z2], [x2 + d * 1.3, alto, z2]]]);
    cota(L, [x2 + d, alto, -z2], [x2 + d, alto, z2], [t, 0, 0], [[[x2, alto, -z2], [x2 + d * 1.3, alto, -z2]]]);
    return out([{ tipo: "caja", c: [0, alto / 2, 0], d: [largo, alto, ancho] }], L,
      [{ p: [0, 0, z2 + d * 2.4], t: `largo ${m(largo)}${nota ? " · " + nota : ""}` },
       { p: [x2 + d * 2.2, alto + d * 1.2, 0], t: `${rot[0]} ${mm(alto)} × ${rot[1]} ${mm(ancho)} mm` }], s,
      { tipo: "barra", largo, alto, ancho, nota, rot });
  };
  const anillo = (rE, rI, alto, nota) => {
    if (!(rE > rI && rI >= 0 && alto > 0)) return null;
    const d = Math.max(0.04, 0.07 * rE), t = d / 4, L = [];
    cota(L, [-rE, alto + d * 0.4, 0], [rE, alto + d * 0.4, 0], [0, t, 0], [[[-rE, alto, 0], [-rE, alto + d * 0.6, 0]], [[rE, alto, 0], [rE, alto + d * 0.6, 0]]]);
    cota(L, [-rI, alto + d * 1.4, 0], [rI, alto + d * 1.4, 0], [0, t, 0], [[[-rI, alto, 0], [-rI, alto + d * 1.6, 0]], [[rI, alto, 0], [rI, alto + d * 1.6, 0]]]);
    cota(L, [rE + d, 0, 0], [rE + d, alto, 0], [t, 0, 0], [[[rE, 0, 0], [rE + d * 1.3, 0, 0]], [[rE, alto, 0], [rE + d * 1.3, alto, 0]]]);
    return out([{ tipo: "anillo", r1: rI, r2: rE, y1: 0, y2: alto }], L,
      [{ p: [0, alto + d * 0.9, rE * 0.3], t: `Ø de afuera ${m(2 * rE)}` }, { p: [0, alto + d * 1.9, -rE * 0.3], t: `Ø de adentro ${m(2 * rI)}` },
       { p: [rE + d * 2, alto + d * 2.8, 0], t: `alto ${mm(alto)} · ancho ${mm(rE - rI)} mm${nota ? " · " + nota : ""}` }], 2 * rE,
      { tipo: "anillo", rE, rI, alto, nota });
  };
  const placa = (lx, lz, e, nota) => {
    const d = 0.07 * Math.max(lx, lz), t = d / 4, L = [];
    cota(L, [-lx / 2, 0, lz / 2 + d], [lx / 2, 0, lz / 2 + d], [0, 0, t]);
    cota(L, [lx / 2 + d, 0, -lz / 2], [lx / 2 + d, 0, lz / 2], [t, 0, 0]);
    return out([{ tipo: "caja", c: [0, e / 2, 0], d: [lx, e, lz] }], L,
      [{ p: [0, 0, lz / 2 + d * 2.2], t: `largo ${m(lx)}` }, { p: [lx / 2 + d * 2.4, 0, 0], t: `ancho ${m(lz)}` },
       { p: [0, e + d, 0], t: `espesor ${mm(e)} mm${nota ? " · " + nota : ""}` }], Math.max(lx, lz),
      { tipo: "placa", lx, lz, e, nota });
  };
  const V = () => vanos(P, C), simple = P.tipo === 2;
  // 3d-25: los TAMAÑOS DISTINTOS de un material (por sus medidas en mm), del más largo al más corto, con cuántas hay de cada uno
  const tamanos = (xs, clave) => {
    const mapa = new Map();
    for (const x of xs || []) { const q = clave(x), g = mapa.get(q); if (g) g.n += (x.n || 1); else mapa.set(q, { x, n: x.n || 1 }); }
    return [...mapa.values()].sort((a, b) => clave(b.x).localeCompare(clave(a.x), "en", { numeric: true }));
  };
  const de = (xs, clave) => { const g = tamanos(xs, clave)[i]; return g ? { ...g, de: (xs || []).reduce((s2, x) => s2 + (x.n || 1), 0) } : null; };
  const mmk = (...v) => v.map((q) => String(Math.round(q * 1000)).padStart(6, "0")).join("-");
  switch (k) {
    case "pilares": return barra(0.6, 0.14, 0.14, "la medida del 3D, sin confirmar");
    case "vigas": { const g = de(C.vigas, (x) => mmk(x.L)); return g ? barra(g.x.L, P.viga_alt, P.viga_anc, `${g.n} de ${C.n_vig}`) : null; }
    case "tirantes": { const g = de(C.tirantes, (x) => mmk(x.L)); return g ? barra(g.x.L, P.tir_alt, P.tir_anc, `${g.n} de ${C.n_tir}`) : null; }
    case "trei": return barra(C.largo_lito_trei, P.anc_trei, P.e_trei, `${C.n_lito_trei} listones · agujeros cada ${mm(P.bul)} mm`);
    case "montantes": { const g = de(V().montantes, (x) => mmk(x.largo, x.ancho, x.esp) + "-" + Math.round(x.grados * 10)); return g ? barra(g.x.largo, g.x.ancho, g.x.esp, `${g.n} de ${g.de} · cantos a ${g.x.grados.toFixed(1).replace(".", ",")}°`, ["fondo", "espesor"]) : null; }
    case "montantes_sueltos": return barra(P.alto - P.e_mad, C.mon_ancho, P.esp_mon, "", ["fondo", "espesor"]);
    case "tapas": { const g = de(V().tapas, (x) => mmk(x.largo, x.ancho, x.esp)); return g ? barra(g.x.largo, g.x.ancho, g.x.esp, `${g.n} de ${g.de}`, ["ancho", "espesor"]) : null; }
    case "tapas_ext": { const g = de(V().tapas_ext, (x) => mmk(x.largo, x.ancho, x.esp)); return g ? barra(g.x.largo, g.x.ancho, g.x.esp, `${g.n} de ${g.de} · ranura de 1 cm`, ["ancho", "espesor"]) : null; }
    case "cabezales": { const g = de(V().cabezales, (x) => mmk(x.largo, x.ancho, x.esp)); return g ? barra(g.x.largo, g.x.ancho, g.x.esp, `${g.n} de ${g.de}`, ["fondo", "espesor"]) : null; }
    case "pisos_ab": { const g = de(V().pisos, (x) => mmk(x.largo, x.esp, x.prof)); return g ? barra(g.x.largo, g.x.esp, g.x.prof, `${g.n} de ${g.de} · tallado: recto adentro, en arco afuera`, ["espesor", "fondo"]) : null; }
    case "perchas": return barra(simple ? C.simple.largo : C.slant, P.p_anc, P.p_alt, `${simple ? C.simple.n_perchas : P.n_per_r} piezas`);
    case "radiales": return barra(C.largo_radial, P.tri_anc, P.tri_esp, `${C.nt} piezas`);
    case "anillo_listones": return barra(P.an_largo ?? 6.1, P.an_alto ?? 0.04, P.an_esp ?? 0.01, "recto, antes de curvarlo");
    case "sob_solera": { const S = sobrealtoPiezas(P, C); return barra(S.cuerda, S.e, S.e, `${2 * S.n} piezas`); }
    case "sob_parantes": { const S = sobrealtoPiezas(P, C); return barra(C.sobrealto.alto, S.e, S.e, `${S.n} piezas`); }
    case "sob_limatesas": return barra(C.sobrealto.slant_techito, P.p_anc, P.p_alt, `${C.sobrealto.n_vent} piezas`);
    case "anillo": case "anillo_cintas":
      return C.an && C.an.on ? anillo(C.an.r2, C.an.r1, C.an.alto, `${C.an.vueltas} vueltas de ${mm(C.an.esp)} mm`)
        : anillo(C.Rext, C.Rint, C.alto_an, `${P.n_cap} capas coladas`);
    case "anillo_piso": case "anillo_piso_lis":
      return C.ap && C.ap.on ? anillo(C.ap.r2, C.ap.r1, C.ap.alto, `${C.ap.vueltas} vueltas`) : anillo(C.Rext_E ?? C.Rext, C.Rint, C.alto_col ?? C.alto_an, `${P.n_cap} capas coladas`);
    case "zocalos": return anillo(C.r_trei_int, C.r_trei_int - P.e_int, P.anc_int, "abajo y arriba, iguales");
    case "cinta": return anillo(C.R, C.R - C.c, P.anc_per, `2 listones de ${mm(P.e_per)} mm`);
    case "cinta_alero": return anillo(C.Rp + C.c, C.Rp, P.anc_per, `2 listones de ${mm(P.e_per)} mm`);
    case "toono": return anillo(P.r_toono, Math.max(0, P.r_toono - 0.10), 2 * P.e_mad, "2 capas coladas");
    case "osb": case "osb_sup": return placa(P.placa_l, P.placa_a, P.osb_sup, k === "osb" && P.piso_tipo !== 2 ? `abajo, de ${mm(P.osb_inf)} mm` : "");
    case "osb_inf": return placa(P.placa_l, P.placa_a, P.osb_inf, "");
    case "triangulos": {
      const B = C.cuerda, Ld = C.lado_tri, M = Math.sqrt(Math.max(0, Ld * Ld - B * B / 4)), a = P.tri_anc, e = P.tri_esp;
      if (!(B > 0 && M > 0)) return null;
      const d = 0.07 * Math.max(B, M), t = d / 4, L = [], z0 = M / 2, ang = Math.atan2(M, B / 2);
      const lado = (sx) => ({ tipo: "caja", c: [sx * B / 4, e / 2, z0 - M / 2], d: [Ld, e, a], ry: sx * ang });
      cota(L, [-B / 2, 0, z0 + d], [B / 2, 0, z0 + d], [0, 0, t]);
      cota(L, [0, e + d * 0.3, z0], [0, e + d * 0.3, z0 - M], [t, 0, 0]);
      return out([{ tipo: "caja", c: [0, e / 2, z0], d: [B, e, a] }, lado(-1), lado(1)], L,
        [{ p: [0, 0, z0 + d * 2.2], t: `base ${m(B)}` }, { p: [B * 0.42, 0, 0], t: `lado ${m(Ld)}` }, { p: [-d * 2.5, e + d, z0 - M / 2], t: `altura ${m(M)}` },
         { p: [0, e + d * 2, z0 - M * 0.75], t: `sección ${mm(a)} × ${mm(e)} mm · ${C.nt} triángulos` }], Math.max(B, M),
        { tipo: "triangulo", B, Ld, M, a, e, nota: `${C.nt} triángulos` });
    }
    case "cal": {
      const b = C.tri_base, h0 = C.tri_ap, h1 = C.tri_tr, w = P.p_alt;
      if (!(b > 0 && h0 > 0)) return null;
      const d = 0.22 * Math.max(b, h0), t = d / 6, L = [], x0 = -b / 2;
      cota(L, [x0, -d, w / 2], [x0 + b, -d, w / 2], [0, t, 0]);
      cota(L, [x0 - d, 0, w / 2], [x0 - d, h0, w / 2], [t, 0, 0]);
      cota(L, [x0 + b + d, 0, w / 2], [x0 + b + d, h1, w / 2], [t, 0, 0]);
      return out([{ tipo: "perfil", puntos: [[x0, 0], [x0 + b, 0], [x0 + b, h1], [x0, h0]], z1: -w / 2, z2: w / 2 }], L,
        [{ p: [0, -d * 1.8, w / 2], t: `base ${mm(b)} mm` }, { p: [x0 - d * 1.6, h0 * 0.8, 0], t: `contra el trei ${mm(h0)} mm` },
         { p: [x0 + b + d * 1.6, h1 + d * 0.9, 0], t: `punta ${mm(h1)} mm` }, { p: [0, h0 + d * 2.6, 0], t: `ancho ${mm(w)} mm · ${P.n_per_r} piezas` }], Math.max(b, h0),
        { tipo: "perfil", b, h0, h1, w, nota: `${P.n_per_r} piezas` });
    }
    default: return null;
  }
}

// 3d-25 (Mauro, 28-nov-2026: «para piezas que tienen diferentes tamaños, un dibujo con las dimensiones y cotas para cada tamaño»):
// TODAS las piezas con cotas de un material, una por cada tamaño distinto (las vigas y los tirantes de distinto largo, los
// montantes y las tapas de distinta medida), del más largo al más corto, cada una con cuántas hay. Un material de un solo
// tamaño devuelve una sola, como `cotaDe`.
const MULTI = new Set(["vigas", "tirantes", "montantes", "tapas", "tapas_ext", "cabezales", "pisos_ab"]);
export function cotasDe(k, P, C) {
  const r = [];
  for (let i = 0; i < (MULTI.has(k) ? 24 : 1); i++) { const c = cotaDe(k, P, C, i); if (!c) break; r.push(c); }
  return r;
}

// El dibujo. Devuelve { actualizar, ver, resaltar, encuadrar, destruir } o
// tira si three.js no bajó: quien llama lo ataja y lo dice en la página.
export async function montar(caja, P, C, visibles, planos = {}, cotas = []) {
  const THREE = await import(THREE_URL);
  const { OrbitControls } = await import(ORBIT_URL);
  const ancho = () => Math.max(260, caja.clientWidth);
  const alto = () => Math.max(220, caja.clientHeight || Math.round(ancho() * 0.75));
  const ren = new THREE.WebGLRenderer({ antialias: true });
  ren.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
  ren.setSize(ancho(), alto());
  caja.innerHTML = ""; caja.appendChild(ren.domElement);
  const esc = new THREE.Scene();
  esc.background = new THREE.Color(0x1d1a17);
  const cam = new THREE.PerspectiveCamera(40, ancho() / alto(), 0.05, 200);
  esc.add(new THREE.HemisphereLight(0xfff4e0, 0x3a3028, 1.1));
  const sol = new THREE.DirectionalLight(0xffffff, 1.4); sol.position.set(6, 10, 4); esc.add(sol);
  const ctl = new OrbitControls(cam, ren.domElement);
  ctl.enableDamping = true;
  // Un material por parte y por color: resaltar una parte no puede tocar a otra.
  const mats = {};
  const opacidadBase = (k) => OPACIDAD[k] || 1;
  const mat = (parte, k) => mats[parte + "|" + k] || (mats[parte + "|" + k] =   // parte: «g» o «g/sub» (3d-22)
    Object.assign(new THREE.MeshLambertMaterial({ color: COLORES[k] || 0xcccccc,
      transparent: opacidadBase(k) < 1, opacity: opacidadBase(k), side: THREE.DoubleSide }), { userData: { k, parte } }));
  let grupos = {}, rejilla = null, resaltadas = [];
  const caja1 = new THREE.BoxGeometry(1, 1, 1);

  function aplicarResalte() {
    const hay = resaltadas.length > 0;
    for (const m of Object.values(mats)) {
      const { k, parte } = m.userData, si = resaltadas.includes(parte) || resaltadas.includes(parteDe(parte));
      m.transparent = (hay && !si) || opacidadBase(k) < 1;
      m.opacity = hay && !si ? 0.1 : opacidadBase(k);
      m.depthWrite = !(hay && !si);
      m.emissive.setHex(hay && si ? 0x3a2408 : 0x000000);
      m.needsUpdate = true;
    }
  }

  function construir(P, C) {
    for (const g of Object.values(grupos)) { esc.remove(g); g.traverse(o => { if (o.geometry && o.geometry !== caja1) o.geometry.dispose(); }); }
    grupos = {};
    const { piezas, alto: H, suelo } = piezas3d(P, C);
    const porParteMat = {};
    // 3d-22: dentro de cada parte, un grupo hijo por `sub` (las piezas sin sub van en el hijo "").
    const hijo = (g, sub) => { const G = grupos[g] || (grupos[g] = new THREE.Group());
      let h = G.children.find((c) => c.userData.sub === (sub || ""));
      if (!h) { h = new THREE.Group(); h.userData.sub = sub || ""; G.add(h); } return h; };
    const clave = (p) => p.g + (p.sub ? "/" + p.sub : "");
    for (const p of piezas) {
      const g = hijo(p.g, p.sub);
      if (p.tipo === "barra") { (porParteMat[clave(p) + "|" + p.mat] ||= []).push(p); continue; }
      let geo;
      if (p.tipo === "anillo" || p.tipo === "disco") {
        const sh = new THREE.Shape(); sh.absarc(0, 0, p.tipo === "disco" ? p.r : p.r2, 0, Math.PI * 2, false);
        if (p.tipo === "anillo") { const h = new THREE.Path(); h.absarc(0, 0, p.r1, 0, Math.PI * 2, true); sh.holes.push(h); }
        geo = new THREE.ExtrudeGeometry(sh, { depth: p.y2 - p.y1, bevelEnabled: false, curveSegments: 96 });
        geo.rotateX(-Math.PI / 2); geo.translate(0, p.y1, 0);
      } else if (p.tipo === "malla") {
        geo = new THREE.BufferGeometry();
        geo.setAttribute("position", new THREE.Float32BufferAttribute(p.v, 3));
        geo.computeVertexNormals();
      } else if (p.tipo === "calce") {
        const sh = new THREE.Shape(p.perfil.map(([r, y]) => new THREE.Vector2(r, y)));
        geo = new THREE.ExtrudeGeometry(sh, { depth: p.ancho, bevelEnabled: false });
        geo.translate(0, 0, -p.ancho / 2); geo.rotateY(-p.th);
      }
      if (geo) g.add(new THREE.Mesh(geo, mat(clave(p), p.mat)));
    }
    // Las barras van en InstancedMesh (el trei solo son más de mil piezas),
    // cada una con su sección real: largo × alto × ancho en metros.
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Matrix4();
    for (const [cl, lista] of Object.entries(porParteMat)) {
      const [g, mk] = cl.split("|");
      const im = new THREE.InstancedMesh(caja1, mat(g, mk), lista.length);
      lista.forEach((p, i) => {
        const a = new THREE.Vector3(...p.a), b = new THREE.Vector3(...p.b);
        const x = b.clone().sub(a); const L = x.length(); x.normalize();
        const y = new THREE.Vector3(...p.arriba); y.sub(x.clone().multiplyScalar(y.dot(x))).normalize();
        const z = new THREE.Vector3().crossVectors(x, y);
        e.makeBasis(x, y, z); q.setFromRotationMatrix(e);
        m4.compose(a.clone().add(b).multiplyScalar(0.5), q, new THREE.Vector3(L, p.alto, p.ancho));
        im.setMatrixAt(i, m4);
      });
      hijo(parteDe(g), g.split("/")[1]).add(im);
    }
    for (const [k, g] of Object.entries(grupos)) { g.visible = visibles[k] !== false; esc.add(g); }
    // 3d-21: las TELAS DESPLEGADAS, echadas en el piso y centradas, con sus cotas y rótulos. Cada una es el grupo
    // «plano:<parte>» y arranca apagada (sólo se prende si `visibles` la pide).
    for (const [pg, pl] of Object.entries(planos || {})) {
      const grp = new THREE.Group(), y = suelo + 0.004, tam = Math.max(pl.ancho, pl.alto, 1);
      for (const pt of pl.partes) {
        const v = []; for (let i = 0; i < pt.tri.length; i += 2) v.push(pt.tri[i], y, -pt.tri[i + 1]);
        const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.Float32BufferAttribute(v, 3)); geo.computeVertexNormals();
        grp.add(new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ color: COLORES[pt.mat] || 0xcccccc, side: THREE.DoubleSide })));
      }
      const lv = []; for (const [x1, y1, x2, y2] of pl.cotas) lv.push(x1, y + 0.01, -y1, x2, y + 0.01, -y2);
      const lg = new THREE.BufferGeometry(); lg.setAttribute("position", new THREE.Float32BufferAttribute(lv, 3));
      grp.add(new THREE.LineSegments(lg, new THREE.LineBasicMaterial({ color: 0xf3e7cf })));
      for (const r of pl.rot) {
        const cv = document.createElement("canvas"); cv.width = 512; cv.height = 96;
        const cx2 = cv.getContext("2d"); cx2.fillStyle = "rgba(20,18,16,.88)"; cx2.fillRect(0, 0, 512, 96);
        cx2.fillStyle = "#f3e7cf"; cx2.font = "bold 40px sans-serif"; cx2.textAlign = "center"; cx2.textBaseline = "middle"; cx2.fillText(r.t, 256, 48, 496);
        const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(cv), depthTest: false, transparent: true }));
        const ancho2 = Math.max(1.6, tam * 0.34); sp.scale.set(ancho2, ancho2 * 96 / 512, 1);
        sp.position.set(r.p[0], y + 0.05, -r.p[1]); sp.renderOrder = 10; grp.add(sp);
      }
      grp.visible = visibles["plano:" + pg] === true; grupos["plano:" + pg] = grp; esc.add(grp);
    }
    // 3d-24: las PIEZAS CON COTAS, una al lado de la otra sobre el piso; cada una es «cota:<n>» y arranca apagada.
    let zc = 0;
    (cotas || []).forEach((cd, i) => {
      if (!cd) return;
      const grp = new THREE.Group(), y0 = suelo + 0.002, tam = Math.max(cd.tam || 1, 0.3);
      const matPz = new THREE.MeshLambertMaterial({ color: COLORES.madera, side: THREE.DoubleSide });
      for (const so of cd.solidos) {
        let geo;
        if (so.tipo === "caja") { geo = new THREE.BoxGeometry(...so.d); if (so.ry) geo.rotateY(-so.ry); geo.translate(so.c[0], so.c[1], so.c[2]); }
        else if (so.tipo === "anillo") { const sh = new THREE.Shape(); sh.absarc(0, 0, so.r2, 0, Math.PI * 2, false);
          if (so.r1 > 0) { const h = new THREE.Path(); h.absarc(0, 0, so.r1, 0, Math.PI * 2, true); sh.holes.push(h); }
          geo = new THREE.ExtrudeGeometry(sh, { depth: so.y2 - so.y1, bevelEnabled: false, curveSegments: 96 }); geo.rotateX(-Math.PI / 2); geo.translate(0, so.y1, 0); }
        else if (so.tipo === "perfil") { geo = new THREE.ExtrudeGeometry(new THREE.Shape(so.puntos.map(([x, y]) => new THREE.Vector2(x, y))), { depth: so.z2 - so.z1, bevelEnabled: false }); geo.translate(0, 0, so.z1); }
        if (geo) { const me = new THREE.Mesh(geo, matPz); grp.add(me); grp.add(new THREE.LineSegments(new THREE.EdgesGeometry(geo, 30), new THREE.LineBasicMaterial({ color: 0x5a3c1e }))); }
      }
      const lv = cd.lineas.flat(); const lg = new THREE.BufferGeometry(); lg.setAttribute("position", new THREE.Float32BufferAttribute(lv, 3));
      const ls = new THREE.LineSegments(lg, new THREE.LineBasicMaterial({ color: 0xf3e7cf, depthTest: false })); ls.renderOrder = 9; grp.add(ls);
      for (const r of cd.rotulos) {
        const cv = document.createElement("canvas"); cv.width = 640; cv.height = 96;
        const cx2 = cv.getContext("2d"); cx2.fillStyle = "rgba(20,18,16,.9)"; cx2.fillRect(0, 0, 640, 96);
        cx2.fillStyle = "#f3e7cf"; cx2.font = "bold 40px sans-serif"; cx2.textAlign = "center"; cx2.textBaseline = "middle"; cx2.fillText(r.t, 320, 48, 624);
        // del mismo tamaño en la pantalla, se acerque o se aleje la cámara (como un texto)
        const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(cv), depthTest: false, transparent: true, sizeAttenuation: false }));
        sp.scale.set(0.26, 0.26 * 96 / 640, 1);
        sp.position.set(r.p[0], r.p[1], r.p[2]); sp.renderOrder = 10; grp.add(sp);
      }
      grp.position.set(0, y0, zc); zc += tam * 1.4 + 0.5;
      grp.visible = visibles["cota:" + i] === true; grupos["cota:" + i] = grp; esc.add(grp);
    });
    // La cuadrícula de 1 m, en el suelo: la escala a la vista.
    if (rejilla) { esc.remove(rejilla); rejilla.geometry.dispose(); }
    const lado = 2 * Math.ceil((C.Rp || C.R || 4) + 1);
    rejilla = new THREE.GridHelper(lado, lado, 0x6a5a48, 0x3a3229);
    rejilla.position.y = suelo; esc.add(rejilla);
    aplicarResalte();
    return { H, suelo };
  }

  let medida = construir(P, C);
  const encuadrar = () => {
    const R = C.Rp || 4, H = medida.H;
    cam.position.set(R * 1.9, H * 1.3 + 1, R * 1.9);
    ctl.target.set(0, (H + medida.suelo) * 0.45, 0); ctl.update();
  };
  encuadrar();
  let vivo = true, pide = true;
  ctl.addEventListener("change", () => { pide = true; });
  (function loop() {
    if (!vivo) return;
    requestAnimationFrame(loop);
    if (ctl.update() || pide) { ren.render(esc, cam); pide = false; }
  })();
  const ro = new ResizeObserver(() => {
    ren.setSize(ancho(), alto()); cam.aspect = ancho() / alto(); cam.updateProjectionMatrix(); pide = true;
  });
  ro.observe(caja);
  return {
    actualizar(P2, C2) { C = C2; medida = construir(P2, C2); pide = true; },
    ver(k, on) { visibles[k] = on; if (grupos[k]) grupos[k].visible = on; pide = true; },
    resaltar(partes) { resaltadas = partes || []; aplicarResalte(); pide = true; },
    encuadrar() { encuadrar(); pide = true; },
    // 3d-22: deja a la vista SÓLO esas piezas («g» entera o «g/sub»); null vuelve a todas las de `visibles`.
    solo(lista) {
      for (const [k, G] of Object.entries(grupos)) {
        if (k.startsWith("plano:") || k.startsWith("cota:")) continue;
        if (!lista) { G.visible = visibles[k] !== false; G.children.forEach((c) => { if (c.userData.sub != null) c.visible = true; }); continue; }
        const entera = lista.includes(k), subs = lista.filter((x) => parteDe(x) === k && x.includes("/")).map((x) => x.split("/")[1]);
        G.visible = entera || subs.length > 0;
        G.children.forEach((c) => { if (c.userData.sub != null) c.visible = entera || subs.includes(c.userData.sub); });
      }
      pide = true;
    },
    // 3d-22: la cámara a la caja de lo que está a la vista de esas piezas (con las instancias contadas una por una).
    encuadrarA(lista) {
      const caja = new THREE.Box3(), b = new THREE.Box3(), m4 = new THREE.Matrix4(), v = new THREE.Vector3();
      const ver = (o) => { for (let p = o; p; p = p.parent) if (!p.visible) return false; return true; };
      for (const x of lista || []) {
        const G = grupos[parteDe(x)]; if (!G) continue;
        G.traverse((o) => {
          // 3d-24: en una pieza con cotas entran en el cuadro también sus líneas de cota y sus rótulos
          if ((o.isSprite || o.isLineSegments) && x.startsWith("cota:") && ver(o)) {
            o.updateWorldMatrix(true, false);
            if (o.isSprite) caja.expandByPoint(o.getWorldPosition(v));
            else { o.geometry.computeBoundingBox(); b.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld); caja.union(b); }
            return;
          }
          if (!o.isMesh || !ver(o)) return;
          if (x.includes("/") && !(o.parent && o.parent.userData.sub === x.split("/")[1])) return;
          o.updateWorldMatrix(true, false);   // 3d-24: las piezas con cotas están corridas (su grupo tiene posición)
          if (o.isInstancedMesh) {
            for (let i = 0; i < o.count; i++) { o.getMatrixAt(i, m4);
              for (const sx of [-0.5, 0.5]) for (const sy of [-0.5, 0.5]) for (const sz of [-0.5, 0.5]) caja.expandByPoint(v.set(sx, sy, sz).applyMatrix4(m4).applyMatrix4(o.matrixWorld)); }
          } else { o.geometry.computeBoundingBox(); b.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld); caja.union(b); }
        });
      }
      if (caja.isEmpty()) { encuadrar(); pide = true; return false; }
      const c = caja.getCenter(new THREE.Vector3()), r = Math.max(0.3, caja.getSize(new THREE.Vector3()).length() / 2);
      const conCota = (lista || []).some((x) => String(x).startsWith("cota:"));
      const d = r / Math.sin((cam.fov * Math.PI / 180) / 2) * (conCota ? 1.25 : 1.05), el = conCota ? 0.75 : 0.55, az = Math.PI / 4;
      cam.position.set(c.x + d * Math.cos(el) * Math.cos(az), c.y + d * Math.sin(el), c.z + d * Math.cos(el) * Math.sin(az));
      ctl.target.copy(c); ctl.update(); pide = true; return true;
    },
    // 3d-21: el piso visto desde arriba (la tela desplegada), a la distancia que pide su tamaño.
    arriba(tam) { const d = Math.max(2, tam) * 1.25; cam.position.set(0, medida.suelo + d, d * 0.35); ctl.target.set(0, medida.suelo, 0); ctl.update(); pide = true; },
    mirar(desde, hacia) { cam.position.set(...desde); ctl.target.set(...hacia); ctl.update(); pide = true; },
    destruir() { vivo = false; ro.disconnect(); ren.dispose(); },
  };
}
