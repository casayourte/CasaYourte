// calculo-geo.js — la geometría de la yurta, sin navegador y sin Firebase.
// Sello: geo-20 (29-nov-2026): LA LONA DEL TECHO LAZADA (`lonaLazada`, discutida con Mauro sobre el plano): el cono termina en
// la cinta del alero; dos bandas de ojales hechas aparte (doblez remachado + 5 cm de termosoldado) sobre A (el corte) y B
// (paralela al radio de cierre); la banda de cierre aparte, de toda la vuelta, que baja la madera (y el aislante en la
// simple) y entra hacia el centro con la soga en el dobladillo. La lona en m² suma las bandas; ojales, cordón y soga en
// los herrajes. `lona_baja` ya no existe (lo que baja es la banda de cierre).
// geo-19 (29-nov-2026): en la simple el desborde pasa a 20 cm (Mauro, 29-nov: «sí, pasá el desborde de la simple a
// 20 cm»; con 50 es demasiado y con 10 la banda de cierre de la lona no alcanza).
// geo-18 (28-nov-2026): EL ANILLO PERIFÉRICO EN CINTAS ABULONADAS (Mauro, 28-nov: «es un implemento que usaremos
// para todos los desarrollos y sustituiría el cable en la yurta simple»). `an_tipo` 2 (desde hoy el de arranque): en vez
// del sándwich colado, VUELTAS de listón (40 × 10) alrededor de la cara de afuera del trei, en su parte alta, SIN colar
// (la yurta se desarma), abulonadas en cada cruce de arriba del trei con un bulón que hace sándwich: zócalo superior +
// los dos listones del trei + todas las vueltas. Cada vuelta está más afuera que la anterior (un espesor de listón), así
// que su perímetro y la distancia entre sus agujeros CRECEN: `despieceAnillo()` da, vuelta por vuelta, los listones (del
// largo comercial), cuántos agujeros lleva cada uno, a qué distancia y dónde empieza, con las uniones intercaladas entre
// vueltas; los zócalos (el de abajo y el de arriba son iguales) y el bulón que hace falta. Con el anillo en cintas no hay
// cable; en el doble techo las cales apoyan sobre él. `an_tipo` 1 sigue siendo el colado de Christine. Sin confirmar:
// que la cinta quede al ras de la cabeza del trei y que los montantes topen debajo de ella, como con el colado.
// Sello: geo-17 (27-nov-2026, Mauro): `desplegados(P, C)`: cada TELA con su forma plana para el taller (la lona del techo en cono, abierta;
//   las capas del techo, sectores; las del muro, rectángulos), con las medidas; el 3D por pieza de la lista de materiales las dibuja en el piso.
// Sello: geo-16 (18-nov-2026): EL ANILLO DEL PISO, DE LISTONES CURVADOS (Mauro, 18-nov): en lugar del sándwich
// colado de 50 × 80, TRES VUELTAS de listón de 40 × 10 (los mismos de la cinta del alero), curvados y colados, que
// entran de canto en una RANURA que se talla en los tirantes antes de colocar el OSB (al ras de su borde de arriba);
// el trei se fija a esas vueltas después de colocar el piso. `ap_tipo` 2 lo elige; el 1 sigue siendo el sándwich.
// Quedan sin confirmar el radio donde va (acá, debajo del pie del trei, a su radio medio) y el ancho de la ranura.
// geo-15 (18-nov-2026): LA VENTANA LLEGA AL TOPE DEL MURO (Mauro, 18-nov): «los montantes de la
// ventana van de piso a techo igual que la puerta, con la diferencia que el suelo va SUSPENDIDO a la
// altura de la base de la ventana y en la parte alta lleva otra pieza igual (el cabezal de la puerta)
// para la lona y recibir las perchas, ya que las ventanas irán hasta el límite superior del muro».
// Así: la ventana mide del antepecho al tope de los montantes (ya no hay dintel ni `vt_alto`), sus dos
// montantes y sus dos tapas exteriores son IGUALES a los de la puerta, el suelo es el alféizar (tallado
// con las dos cajas, que lo cruzan de lado a lado) y la tapa interior sólo cubre el vano, del alféizar
// hacia arriba. El trei sigue debajo del alféizar y entre los montantes.
// geo-14 (18-nov-2026): EL CHASIS DEL VANO (Mauro, 18-nov-2026, a lo largo de una charla con
// el esquema y el 3D): cada abertura comprada recibe un chasis RECTO — suelo, dos montantes paralelos y,
// en la simple sin anillo, un cabezal — y la curva de la yurta se resuelve en los CANTOS de los
// montantes, cortados al ángulo atan((vano/2 + espesor del montante/2) / radio interior del trei).
// El suelo es recto adentro («para recibir la puerta») y en arco afuera («para desbordar del piso
// redondo»), con el tope de atrás y un tope LATERAL tallados en la misma pieza: cada montante entra en
// una caja cerrada por detrás y por el costado («la yurta puede tener movimiento… eso garantiza que no
// haya ningún escurrimiento hacia el lateral donde está el aislante»), y cae hacia el borde de afuera,
// con goterón. Montante = trei + aislación + 1 cm de nariz afuera de la lona; tapa interior en el canto
// de adentro, al ras del vano; tapa exterior de 6 × 2 con una ranura de 1 cm (montante + 5 mm) que
// abraza la nariz y tensa la lona, atornillada sólo al montante. Todo en función de la abertura:
// `chasis(P, C, grupo)`.
// geo-13 (17-nov-2026): el sobrealto entra pieza por pieza en la lista y en la madera
// (Mauro: «las fabricamos nosotros, techito con el mismo sistema de la yurta con algodón,
// aislante y lona, eucalipto para la estructura, y un presupuesto de vidriería»): solera y
// cabezal, parantes, limatesas (de la sección de la percha), los marcos de las ventanas, los
// vidrios, las capas del techito y las bisagras y compases de las que se abren.
// geo-12 (17-nov-2026): en la simple el desborde es otro campo (`desb_s`, 10 cm:
// «cuando el techo no es doble el desborde es de apenas 10 cm») y el cable va en la punta
// de la percha (`cab_dist` se mide desde la punta); `materiales(P, C)`: la lista de lo que
// compone la construcción, sin precios, para el cliente.
// geo-11 (17-nov-2026): el sobrealto dice cuántas ventanas se abren (n_abiertas).
// geo-10 (17-nov-2026): `vanos(P, C)`, la madera de cada abertura (que se compra
// hecha): dos montantes parados en su piso, el piso que drena hacia afuera y las dos
// tapas de cada montante (la interior toma los bulones del trei; la exterior sujeta
// la lona y termina). En eucalipto de unos 4 cm. El resumen la suma.
// geo-9 (17-nov-2026): VENTANAS además de las aberturas de piso (P.n_vt, con
// su ancho, alto y antepecho; cada una es un grupo con sus dos montantes, y todos
// los grupos se reparten parejo: una puerta y dos ventanas quedan a 120°), y
// `resumen(P, C)`: la madera, las placas y las telas de la obra, para mostrarle
// al cliente (Mauro, 17-nov-2026: «un resumen de cuánto se pide de madera, cuánto
// de lona»).
// geo-8 (17-nov-2026): el piso en DOS opciones (Mauro: «doble capa sin aislación no
// tiene sentido. Se hace con aislación, definiendo el ancho por la sección de la madera
// de la tirantería, o sin aislación, sólo la capa superior»): 1 doble capa con la
// aislación del alto del tirante, 2 simple, de una capa. (geo-7 tuvo una tercera, retirada.)
// geo-6 (17-nov-2026): la escuadra de la simple es METÁLICA, como la
// del piso, por fuera del trei y tomada del bulón del último agujero, doblada al
// ángulo del techo y con un tornillo 6×40 a la percha; el borde de la simple lo
// toma un CABLE de acero (o, a elección, el anillo periférico); el piso puede
// ser de doble capa con aislación o de una capa (P.piso_tipo).
// geo-5 (17-nov-2026): la VERSIÓN SIMPLE (una percha por cruce de arriba
// del trei, con su escuadra, la sección de la 2.ª capa) y el TONO a elegir:
// domo geodésico o SOBREALTO con ventanas alrededor que abren hacia arriba y
// afuera, con el techito de vuelo (Mauro, 16/17-nov-2026).
// geo-4 (2-nov-2026): la lona plana es el círculo entero (la lengüeta
// lleva todo el sobrante). geo-3: los montantes y las aberturas en el
// perímetro, y la lona del techo cortada plana. geo-2 (1-nov-2026): la percha radial.
//
// Sale de calculo.html para que el banco (`node pruebas-calculo.mjs`) pueda
// correr las mismas cuentas que la página, sin DOM. La página la importa y
// sólo pinta. La autoridad de las reglas es el manual técnico del plancher
// («CasaYourte · Manual técnico · 1. El plancher», versión Christine, lo que
// Mauro dijo el 1-nov-2026); acá están en código.
//
// LA CADENA DE RADIOS, del borde hacia adentro:
//   D/2  borde del piso = borde exterior de la doble cinta (la lona baja a plomo)
//   A    espacio del aislante del muro, comprimido = ais_nom × rel. Lo llenan la
//        cal y la doble cinta: la cinta va ADENTRO de A.
//   rt   cara exterior del trei = D/2 − A = radio interior del anillo
//   E    ancho del anillo (de rt a rt + E), dos capas coladas de e_mad
//   c    doble cinta = 2 × e_per; la cal va de rt a D/2 − c
//   T    separación del anillo al trei: 0 en la versión de Christine (el trei
//        apoya contra el anillo); los casos viejos la traen.
//
// TODO lo que se elige por diseño es un campo de la página: si cambia una
// medida, cambian los números y el dibujo.

export const SELLO_GEO = "geo-20";

// geo-18: ¿lleva anillo periférico arriba? El doble techo siempre; la simple, en cintas o con el colado (si no, cable).
export const conAnilloDe = (P) => P.tipo !== 2 || P.s_anillo === 1 || P.an_tipo === 2;

// El tirante, la viga: cuerdas paralelas del círculo de radio R, con una en el
// centro y cada `paso` a los dos lados. Devuelve [{x, L, n}] con n = 1 para la
// central y 2 para las demás (una a cada lado).
export function cuerdas(R, paso) {
  const out = [];
  if (!(R > 0) || !(paso > 0)) return out;
  for (let i = 0; i * paso < R - 1e-9; i++) {
    const x = i * paso;
    out.push({ x, L: 2 * Math.sqrt(R * R - x * x), n: i === 0 ? 1 : 2 });
  }
  return out;
}

// Los pilares de una viga de largo L: el primero y el último entran `borde`
// desde cada punta, y entre esos dos el resto se divide en la menor cantidad de
// tramos iguales que no pase de `max`. Una viga más corta que dos bordes lleva
// un pilar, en el medio.
export function pilares(L, borde, max) {
  const interior = L - 2 * borde;
  if (!(interior > 1e-9) || !(max > 0)) return { tramos: 0, largo: 0, pilares: 1 };
  const tramos = Math.max(1, Math.ceil(interior / max - 1e-9));
  return { tramos, largo: interior / tramos, pilares: tramos + 1 };
}

// LOS MONTANTES Y LAS ABERTURAS, en el perímetro (geo-3, Mauro, 2-nov-2026:
// «uno cada 3 m de perímetro si no hay aberturas; si hay, son parte de las
// aberturas»). Las aberturas van en `n_gr` grupos repartidos parejo, y en un
// grupo dos aberturas seguidas comparten el montante del medio: un grupo de k
// aberturas lleva k + 1 montantes. El ancho libre se mide en la cara interior
// del trei (por donde se pasa). En el arco libre entre dos grupos van los
// montantes sueltos que hagan falta para que ninguno quede a más de `sep_mon`.
// Ángulos en radianes, con el punto en (r cos θ, r sen θ); el primer grupo,
// centrado en θ = 0.
export function montaje(P, R, rIn) {
  const da = (P.anc_ab || 0) / rIn, dm = (P.esp_mon || 0) / rIn;
  const nab = Math.max(0, Math.round(P.n_ab || 0));
  const ngr = nab ? Math.max(1, Math.min(nab, Math.round(P.n_gr || 1))) : 0;
  // geo-9: cada ventana es un grupo propio (dos montantes), y los grupos de las
  // aberturas de piso y las ventanas se reparten parejo alrededor.
  const nvt = Math.max(0, Math.round(P.n_vt || 0)), dv = (P.vt_anc || 0) / rIn;
  const G = ngr + nvt;
  const grupos = [];
  for (let g = 0; g < G; g++) {
    const ventana = g >= ngr;
    const k = ventana ? 1 : Math.floor(nab / ngr) + (g < nab % ngr ? 1 : 0);
    const ancho = ventana ? dv : da;
    const c = 2 * Math.PI * g / G, paso = ancho + dm, ini = c - k * paso / 2;
    const montantes = [], aberturas = [];
    for (let i = 0; i <= k; i++) montantes.push(ini + i * paso);
    for (let i = 0; i < k; i++) aberturas.push([ini + i * paso + dm / 2, ini + (i + 1) * paso - dm / 2]);
    grupos.push({ k, c, montantes, aberturas, tipo: ventana ? "ventana" : "puerta" });
  }
  const sueltos = [];
  const sep = P.sep_mon > 0 ? P.sep_mon : Infinity;
  if (!G) {
    const n = Math.max(3, Math.ceil(2 * Math.PI * R / sep - 1e-9));
    for (let i = 0; i < n; i++) sueltos.push(2 * Math.PI * i / n);
  } else for (let g = 0; g < G; g++) {
    const a = grupos[g].montantes[grupos[g].montantes.length - 1];
    const b = grupos[(g + 1) % G].montantes[0] + (g + 1 === G ? 2 * Math.PI : 0);
    const n = Math.max(0, Math.ceil((b - a) * R / sep - 1e-9) - 1);
    for (let j = 1; j <= n; j++) sueltos.push(a + (b - a) * j / (n + 1));
  }
  const de_ab = grupos.reduce((s, g) => s + g.k + 1, 0);
  const puertas = grupos.filter(g => g.tipo === "puerta"), ventanas = grupos.filter(g => g.tipo === "ventana");
  return { grupos, sueltos, de_ab, n_mon: de_ab + sueltos.length, dm,
    // `aberturas` son las de PISO (como hasta geo-8); las ventanas van aparte.
    aberturas: puertas.flatMap(g => g.aberturas), ventanas: ventanas.flatMap(g => g.aberturas),
    montantes: grupos.flatMap(g => g.montantes).concat(sueltos),
    max_sep: (() => { const t = grupos.flatMap(g => g.montantes).concat(sueltos).map(x => ((x % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI)).sort((x, y) => x - y);
      let m = 0; for (let i = 0; i < t.length; i++) m = Math.max(m, ((i + 1 < t.length ? t[i + 1] : t[0] + 2 * Math.PI) - t[i]) * R); return m; })() };
}

// ── EL CHASIS DE UN VANO (geo-14). Coordenadas LOCALES del grupo (el centro del vano en el ángulo
// g.c): x a lo largo de la cuerda (0 en el medio), z hacia afuera desde O (el radio del canto de
// adentro del montante en la cara del vano), y alturas desde la cara de abajo del suelo (yBase sobre
// el piso terminado: 0 en la puerta, el antepecho menos el suelo en la ventana; sólo el SUELO parte de ahí:
// los montantes y las tapas exteriores van siempre de piso a tope, la ventana igual que la puerta). Lo usan la lista de
// madera y el 3D, así los dos dicen lo mismo.
export function chasis(P, C, g) {
  const simple = P.tipo === 2, conAnillo = conAnilloDe(P), ventana = g.tipo === "ventana";
  const ME = P.esp_mon || 0.04, RTI = C.r_trei_int, te = P.tapa_esp ?? 0.02;
  const ancho = ventana ? (P.vt_anc || 0) : (P.anc_ab || 0), k = g.k || 1;
  const W = k * ancho + (k - 1) * ME, e = W / 2;
  const a = Math.atan((e + ME / 2) / RTI), tn = Math.tan(a);
  const O = Math.sqrt(RTI * RTI - (e + ME / 2) ** 2) + (ME / 2) * tn;
  const nariz = P.mon_nariz ?? 0.01, MF = (C.R - RTI) + nariz;        // del canto de adentro a la nariz
  const lat = P.tope_lat ?? 0.02, tE = e + ME + lat;
  const zIn = Math.sqrt(RTI * RTI - tE * tE) - te - O;                // el borde recto de adentro
  const Ra = RTI + MF + (P.umb_vuelo ?? 0.02);                        // el arco de afuera
  const zArc = (x) => Math.sqrt(Math.max(0, Ra * Ra - x * x)) - O;
  const esp = P.umb_esp ?? 0.05, tope = P.umb_tope ?? 0.015, caida = P.umb_caida ?? 0.01, f0 = zArc(0);
  const h = (z) => (esp - tope) - caida * z / f0;                     // la cara de arriba, del tope al borde
  const hc = h(MF);                                                    // el piso de las cajas, plano
  const zi = (x) => (Math.abs(x) > e ? -(Math.abs(x) - e) * tn : 0);   // el canto de adentro, al ángulo
  const yBase = ventana ? (P.vt_ant ?? 0.9) - esp : 0;
  const yTope = P.alto + (C.an && C.an.on ? C.an.y0 : -P.e_mad), cab = !conAnillo ? P.e_mad : 0;   // geo-15: el cabezal, también en la ventana; geo-18: debajo de las cintas
  const tanAng = Math.tan(P.ang * Math.PI / 180), zTr = C.r_trei - RTI, zCab = zTr + P.e_mad / tanAng;
  // La arista donde apoyan las perchas sigue el radio de la cara de afuera del trei (como sus cabezas):
  // el cabezal es recto, pero ese canto se cepilla en curva para que cada percha apoye a la misma altura.
  const zTrX = (x) => Math.sqrt(Math.max(0, C.r_trei ** 2 - x * x)) - O, zCabX = (x) => zTrX(x) + P.e_mad / tanAng;
  const tapaExt = P.tapa_ext_anc ?? 0.06;
  return { tipo: g.tipo, k, ancho, W, e, a, tn, grados: a * 180 / Math.PI, O, ME, MF, nariz, te, lat, tE, zIn, Ra, zArc, esp, tope, caida, h, hc, zi,
    yBase, yTope, cab, tanAng, zTr, zCab, zTrX, zCabX, conAnillo, tapaExt, ranura: [ME + 0.005, nariz],
    fondoCentro: f0 - zIn, fondoPunta: zArc(tE) - zIn, largoSuelo: 2 * tE,
    // geo-15: el montante y la tapa exterior van del piso al tope (puerta y ventana iguales); la tapa interior
    // sólo cubre el vano: del alféizar (o del suelo, en la puerta) hasta el cabezal.
    largoMon: yTope - hc, largoCab: cab ? 2 * (e + ME) : 0,
    largoTapaInt: yTope + cab - (yBase + esp), largoTapaExt: yTope - hc,
    antepecho: yBase + esp, hVano: yTope - (yBase + esp) };
}

// ── LOS VANOS: la madera de cada chasis (geo-10, rehecho en geo-14). Por grupo: un suelo, k + 1
// montantes (de piso a tope, también en la ventana), el cabezal (en la simple sin anillo, puerta y
// ventana: la ventana llega al tope del muro), dos tapas interiores y dos exteriores.
export function vanos(P, C) {
  const grupos = C.mon ? C.mon.grupos : [];
  const out = { pisos: [], montantes: [], cabezales: [], tapas: [], tapas_ext: [], chasis: [], vol: 0 };
  for (const g of grupos) {
    const K = chasis(P, C, g);
    out.chasis.push(K);
    out.pisos.push({ tipo: g.tipo, largo: K.largoSuelo, prof: K.fondoCentro, esp: K.esp });
    for (let i = 0; i <= K.k; i++) out.montantes.push({ tipo: g.tipo, largo: K.largoMon, ancho: K.MF, esp: K.ME, grados: K.grados });
    if (K.cab) out.cabezales.push({ tipo: g.tipo, largo: K.largoCab, ancho: K.MF, esp: K.cab });
    for (let i = 0; i < 2; i++) {
      out.tapas.push({ tipo: g.tipo, largo: K.largoTapaInt, ancho: P.tapa_anc ?? 0.12, esp: K.te });
      out.tapas_ext.push({ tipo: g.tipo, largo: K.largoTapaExt, ancho: K.tapaExt, esp: K.te });
    }
  }
  const v = (xs, f) => xs.reduce((s, x) => s + f(x), 0);
  out.vol = v(out.pisos, (p) => p.largo * p.prof * p.esp) + v(out.montantes, (m) => m.largo * m.ancho * m.esp)
    + v(out.cabezales, (c) => c.largo * c.ancho * c.esp) + v([...out.tapas, ...out.tapas_ext], (t) => t.largo * t.ancho * t.esp);
  return out;
}

// ── EL SOBREALTO, pieza por pieza (geo-13): un prisma de n caras sobre el aro (radio
// r_aro): solera y cabezal de 50 × 50 por cara, un parante por vértice, una limatesa por
// vértice (de la sección de la percha) y en cada cara una ventana: marco de 35 × 30 y vidrio.
// Las medidas son las del 3D (calculo-3d.js): marco = cara − parante − 1 cm de juego.
export function sobrealtoPiezas(P, C) {
  const A = C.sobrealto, n = A.n_vent, e = 0.05, fr = 0.035, fe = 0.03;
  const cuerda = 2 * A.r_aro * Math.sin(Math.PI / n);
  const w = cuerda - e - 0.01, h = A.alto - 0.01;
  const vidrio = [Math.max(0, w - 2 * fr + 0.01), Math.max(0, h - 2 * fr + 0.01)];   // 5 mm dentro del marco de cada lado
  const vol = 2 * n * cuerda * e * e + n * A.alto * e * e + n * A.slant_techito * P.p_anc * P.p_alt + n * 2 * (w + h) * fr * fe;
  return { n, cuerda, marco: [w, h], vidrio, vol, e, fr, fe };
}

// Los nombres de la lista, en castellano (los otros idiomas, en propuesta.html).
export const NOMBRES_MAT = {
  grupos: { piso: "El piso", muro: "El muro", techo: "El techo", toono: "El toono", telas: "Telas y capas", herrajes: "Herrajes" },
  pilares: "Pilares", vigas: "Vigas", tirantes: "Tirantes", anillo_piso: "Anillo del piso, colado", anillo_piso_lis: "Anillo del piso: listones curvados y colados, en una ranura de los tirantes", osb: "Placas de OSB", celulosa: "Celulosa (aislación del piso)",
  trei: "Listones del trei", bulones: "Bulones del trei", zocalos: "Zócalos", anillo: "Anillo periférico, colado", montantes: "Montantes",
  tapas: "Tapas interiores", tapas_ext: "Tapas exteriores, con ranura", cabezales: "Cabezales de los vanos",
  montantes_sueltos: "Montantes sueltos del muro", pisos_ab: "Suelos de los vanos", puertas: "Puertas", ventanas: "Ventanas",
  perchas: "Perchas", cable: "Cable de acero", triangulos: "Triángulos de la primera capa", radiales: "Perchas radiales", cal: "Cales",
  cinta: "Doble cinta del muro", cinta_alero: "Cinta del alero", toono: "Toono, colado", sobrealto: "Sobrealto: ventanas", vidrio: "Vidrios del sobrealto",
  sob_solera: "Sobrealto: solera y cabezal", sob_parantes: "Sobrealto: parantes", sob_limatesas: "Sobrealto: limatesas del techito",
  sob_marcos: "Sobrealto: marcos de las ventanas", techito_capas: "Techito: algodón, aislación y lona", bisagras: "Bisagras (ventanas que abren)",
  compases: "Compases (ventanas que abren)", domo: "Domo geodésico", policarbonato: "Policarbonato del domo", lona_techo: "Lona de PVC del techo",
  tela_muro: "Tela del muro", algodon: "Algodón (techo y muro)", freno: "Freno de vapor (techo y muro)", aislacion_techo: "Aislación del techo",
  aislacion_muro: "Aislación del muro", tyvek: "Tyvek del techo", escuadras: "Escuadras metálicas", tornillos_640: "Tornillos 6 × 40",
  tornillos_690: "Tornillos 6 × 90",
  anillo_cintas: "Anillo periférico: cintas abulonadas al trei", anillo_listones: "Listones para las cintas del anillo",
  bulones_anillo: "Bulones del anillo (zócalo + trei + cintas)",
  ojales_lona: "Ojales de la lona (bandas A y B, remachados)", cordon_lona: "Cordón del lazado de la lona", soga_lona: "Soga de la banda de cierre de la lona",
  u: { u: "u", pz: "piezas", capas: "capas", vueltas: "vueltas", placas: "placas", m: "m", m2: "m²", m3: "m³" },
  palabras: { cu: "c/u", total: "en total", abren: "se abren", compra: "se compran hechas", aprox: "≈" },
};
// Un renglón de la lista, en texto, con los nombres que se le pasen (N) y el formato de número (f).
export function renglonMat(x, N, f) {
  const d = [];
  if (x.sec) d.push(`${x.sec[0]} × ${x.sec[1]} mm`);
  if (x.esp) d.push(x.esp.map(e => e + " mm").join(" + "));
  if (x.diam) d.push(`Ø ${f(x.diam, 2)} m`);
  if (x.medida) d.push(`${f(x.medida[0], 2)} × ${f(x.medida[1], 2)} m`);
  if (x.largo) d.push(`${f(x.largo, 2)} m ${N.palabras.cu}`);
  if (x.ml) d.push(`${f(x.ml, 1)} m ${N.palabras.total}`);
  if (x.frec) d.push(`${x.frec}V`);
  if (x.abiertas != null) d.push(`${N.palabras.abren} ${x.abiertas}`);
  if (x.compra) d.push(N.palabras.compra);
  if (x.txt) d.push(x.txt);
  const dec = ["m", "m2", "m3"].includes(x.u) ? (x.u === "m3" ? 2 : 1) : 0;
  return { nombre: N[x.k] || x.k, cant: (x.aprox ? N.palabras.aprox + " " : "") + f(x.n, dec) + " " + (N.u[x.u] || x.u), detalle: d.join(" · ") };
}

// ── LA LISTA DE MATERIALES (geo-12, Mauro: «haz ahora la lista debajo, sin poner precios,
// de los materiales que componen esta construcción por defecto, de acuerdo al modelo»).
// Sale de las mismas cuentas; cada renglón lleva una clave (`k`, el nombre lo pone quien
// la muestra, en su idioma), la cantidad y su unidad, y si hace falta la sección (mm) y
// los largos (m). Lo que es aproximado lleva `aprox`. Sin precios.
export function materiales(P, C) {
  const simple = P.tipo === 2, conAnillo = conAnilloDe(P), sobre = P.tono_tipo === 2;
  const L = [], mm = (a, b) => [Math.round(a * 1000), Math.round(b * 1000)];
  const add = (g, k, n, u, extra = {}) => { if (n > 0 && isFinite(n)) L.push({ g, k, n, u, ...extra }); };
  // EL PISO
  add("piso", "pilares", C.n_pil, "u");
  add("piso", "vigas", C.n_vig, "pz", { sec: mm(P.viga_alt, P.viga_anc), ml: C.m_vig });
  add("piso", "tirantes", C.n_tir, "pz", { sec: mm(P.tir_alt, P.tir_anc), ml: C.m_tir });
  if (C.ap.on) add("piso", "anillo_piso_lis", C.ap.vueltas, "vueltas", { sec: mm(C.ap.alto, C.ap.esp), ml: C.ap.largo });   // geo-16
  else add("piso", "anillo_piso", P.n_cap, "capas", { sec: mm(P.E, P.e_mad), ml: P.n_cap * C.per_med_E });
  add("piso", "osb", C.capas_osb * C.placas_capa, "placas", { esp: C.piso_doble ? [Math.round(P.osb_inf * 1000), Math.round(P.osb_sup * 1000)] : [Math.round(P.osb_sup * 1000)] });
  if (C.piso_doble) add("piso", "celulosa", C.cel_neto, "m3");
  // EL MURO
  add("muro", "trei", C.n_lito_trei, "pz", { sec: mm(P.anc_trei, P.e_trei), largo: C.largo_lito_trei });
  const bul = Math.round(C.n_lito_trei * (Math.floor(C.largo_lito_trei / P.bul) + 1) / 2);
  add("muro", "bulones", bul, "u", { aprox: true });
  add("muro", "zocalos", 2, "pz", { sec: mm(P.anc_int, P.e_int), ml: 2 * C.zocalo });
  if (conAnillo && C.an.on) {                                  // geo-18: las cintas abulonadas, del largo comercial
    const DA = despieceAnillo(P, C);
    add("muro", "anillo_cintas", C.an.vueltas, "vueltas", { sec: mm(C.an.alto, C.an.esp), ml: DA.ml });
    add("muro", "anillo_listones", DA.listonesCintas, "pz", { sec: mm(C.an.alto, C.an.esp), largo: DA.largoComercial });
  } else if (conAnillo) add("muro", "anillo", P.n_cap, "capas", { sec: mm(P.E, P.e_mad), ml: P.n_cap * C.per_med });
  const V = vanos(P, C), nSueltos = C.mon ? C.mon.sueltos.length : 0;
  const sum = (xs) => xs.reduce((s, x) => s + x.largo, 0);
  // geo-14: el chasis de cada vano
  if (V.montantes.length) add("muro", "montantes", V.montantes.length, "pz", { sec: mm(V.montantes[0].ancho, V.montantes[0].esp), ml: sum(V.montantes) });
  add("muro", "montantes_sueltos", nSueltos, "pz", { sec: mm(C.mon_ancho, P.esp_mon || 0), ml: nSueltos * (P.alto - P.e_mad) });
  if (V.cabezales.length) add("muro", "cabezales", V.cabezales.length, "pz", { sec: mm(V.cabezales[0].ancho, V.cabezales[0].esp), ml: sum(V.cabezales) });
  if (V.tapas.length) add("muro", "tapas", V.tapas.length, "pz", { sec: mm(P.tapa_anc ?? 0.12, P.tapa_esp ?? 0.02), ml: sum(V.tapas) });
  if (V.tapas_ext.length) add("muro", "tapas_ext", V.tapas_ext.length, "pz", { sec: mm(V.tapas_ext[0].ancho, V.tapas_ext[0].esp), ml: sum(V.tapas_ext) });
  if (V.pisos.length) add("muro", "pisos_ab", V.pisos.length, "pz", { sec: mm(Math.max(...V.pisos.map(p => p.prof)), V.pisos[0].esp), ml: sum(V.pisos) });
  add("muro", "puertas", Math.round(P.n_ab || 0), "u", { compra: true });
  add("muro", "ventanas", Math.round(P.n_vt || 0), "u", { compra: true });
  // EL TECHO
  if (simple) {
    add("techo", "perchas", C.simple.n_perchas, "pz", { sec: mm(P.p_anc, P.p_alt), largo: C.simple.largo });
    if (!conAnillo) add("techo", "cable", C.simple.cable, "m");
  } else {
    add("techo", "triangulos", C.nt, "u", { sec: mm(P.tri_anc, P.tri_esp), ml: C.nt * (2 * C.lado_tri + C.cuerda), aprox: true });
    if (C.con_radial) add("techo", "radiales", C.nt, "pz", { sec: mm(P.tri_anc, P.tri_esp), largo: C.largo_radial });
    add("techo", "perchas", P.n_per_r, "pz", { sec: mm(P.p_anc, P.p_alt), largo: C.slant });
    add("techo", "cal", P.n_per_r, "u");
    add("techo", "cinta", 2, "pz", { sec: mm(P.anc_per, P.e_per), ml: C.per_lito_ext });
  }
  add("techo", "cinta_alero", 2, "pz", { sec: mm(P.anc_per, P.e_per), ml: 2 * 2 * Math.PI * C.Rp });
  // EL TOONO
  add("toono", "toono", 2, "capas", { diam: 2 * P.r_toono, sec: mm(0.10, P.e_mad) });
  if (sobre) {
    const S = sobrealtoPiezas(P, C);
    add("toono", "sobrealto", S.n, "u", { abiertas: C.sobrealto.n_abiertas, alto: C.sobrealto.alto });
    add("toono", "sob_solera", 2 * S.n, "pz", { sec: mm(S.e, S.e), largo: S.cuerda });
    add("toono", "sob_parantes", S.n, "pz", { sec: mm(S.e, S.e), largo: C.sobrealto.alto });
    add("toono", "sob_limatesas", S.n, "pz", { sec: mm(P.p_anc, P.p_alt), largo: C.sobrealto.slant_techito });
    add("toono", "sob_marcos", S.n, "u", { sec: mm(S.fr, S.fe), medida: S.marco });
    add("toono", "vidrio", S.n, "u", { medida: S.vidrio });
  } else {
    const r = P.r_toono + (P.tapa_vuelo ?? 0.05), phi = (P.dom_ang ?? 60) * Math.PI / 180, Rd = r / Math.sin(phi);
    add("toono", "domo", 1, "u", { diam: 2 * r, frec: Math.round(P.dom_frec ?? 3) });
    add("toono", "policarbonato", 2 * Math.PI * Rd * Rd * (1 - Math.cos(phi)), "m2", { aprox: true });
  }
  // LAS TELAS Y LAS CAPAS
  add("telas", "lona_techo", C.lona_area, "m2", C.lona ? { txt: N_LONA(C.lona) } : {});
  add("telas", "tela_muro", 2 * Math.PI * C.R * (P.alto + C.alto_piso + 0.1), "m2");
  for (const k of ["algodon", "freno"]) add("telas", k, C.area_techo + C.area_muro, "m2");
  add("telas", "aislacion_techo", C.area_techo, "m2", { esp: [Math.round((simple ? (P.s_ais ?? 0.04) : C.H) * 1000)] });
  add("telas", "aislacion_muro", C.area_muro, "m2", { esp: [Math.round(C.A * 1000)] });
  add("telas", "tyvek", C.area_techo, "m2");
  if (sobre) add("telas", "techito_capas", C.sobrealto.area_techito, "m2");
  // LOS HERRAJES
  add("herrajes", "escuadras", C.n_pts * (simple ? 2 : 1), "u");
  add("herrajes", "tornillos_640", C.n_pts * (simple ? 2 : 1), "u");
  if (conAnillo && C.an.on) add("herrajes", "bulones_anillo", C.n_pts, "u", { txt: despieceAnillo(P, C).bulon.nombre });
  else if (conAnillo) add("herrajes", "tornillos_690", C.n_pts, "u");
  if (sobre) { add("herrajes", "bisagras", 2 * C.sobrealto.n_abiertas, "u"); add("herrajes", "compases", C.sobrealto.n_abiertas, "u"); }
  if (C.lona) {                                                // geo-20: el lazado y la banda de cierre de la lona de una pieza
    add("herrajes", "ojales_lona", 2 * C.lona.n_ojales, "u");
    add("herrajes", "cordon_lona", C.lona.cordon, "m", { aprox: true });
    add("herrajes", "soga_lona", C.lona.soga, "m", { aprox: true });
  }
  return L;
}

// ── EL RESUMEN DE MATERIALES (geo-9), lo que ve el cliente: la madera en m³ por
// parte de la obra, las placas, la lona del techo y la tela del muro. Sale de
// las mismas cuentas de calc(); no tiene precios. ──
export function resumen(P, C) {
  const simple = P.tipo === 2, conAnillo = conAnilloDe(P);
  const v = (x) => (isFinite(x) && x > 0 ? x : 0);
  const sobre = P.tono_tipo === 2;
  // el toono: dos capas coladas del alto de la percha, 10 cm de ancho (como en el pedido)
  const toono = Math.PI * (P.r_toono ** 2 - Math.max(0, P.r_toono - 0.10) ** 2) * Math.max(P.p_anc, 2 * (P.e_mad || 0.04));
  const V = vanos(P, C);
  const sueltos = (C.mon ? C.mon.sueltos.length : 0) * C.mon_ancho * P.alto * (P.esp_mon || 0);
  const montantes = V.vol + sueltos;
  const piso = v(C.vol_tir) + v(C.vol_vig) + v(C.vol_anillo_piso);
  const muro = v(C.vol_trei) + v(montantes) + v(2 * C.zocalo * P.anc_int * P.e_int) + (conAnillo ? v(C.vol_an) : 0);
  const techo = simple ? v(C.simple.vol_perchas)
    : v(C.vol_perchas) + v(C.vol_tri) + (C.con_radial ? v(C.nt * C.largo_radial * P.tri_anc * P.tri_esp) : 0) + v(P.n_per_r * C.tri_base * (C.h0 + C.tri_tr) / 2 * P.p_alt);   // la cal: un trapecio por percha
  const S = sobrealtoPiezas(P, C);
  const remate = toono + (sobre ? S.vol : 0);
  const madera = { piso, muro, techo, toono: remate };
  return {
    madera, madera_total: piso + muro + techo + remate,
    placas: C.capas_osb * C.placas_capa,
    lona_techo: C.lona_area,                                   // la pieza plana entera
    tela_muro: 2 * Math.PI * C.R * (P.alto + C.alto_piso + 0.1), // del borde del piso a la cabeza, más el solape abajo
    puertas: Math.max(0, Math.round(P.n_ab || 0)), ventanas: Math.max(0, Math.round(P.n_vt || 0)),
  };
}

export function calc(P) {
  const rad = P.ang * Math.PI / 180;
  const cos = Math.cos(rad), sen = Math.sin(rad), tan = Math.tan(rad);
  const R = P.D / 2;
  const A = P.ais_nom * P.rel;            // espacio del aislante del muro
  const H = P.ais_techo * P.rel;          // ⊥ a la pendiente del techo
  const c = 2 * P.e_per;                  // doble cinta
  const Rint = R - A, Rext_E = Rint + P.E;  // el anillo colado (y el del piso, de sándwich)
  const r_trei = Rint - P.T, r_trei_int = r_trei - 2 * P.e_trei;
  // geo-18: el anillo de arriba en cintas: n vueltas de listón por fuera del trei, al ras de su cabeza
  const an_on = P.an_tipo === 2 && conAnilloDe(P), an_v = Math.max(1, Math.round(P.an_vueltas ?? 3));
  const an_e = P.an_esp ?? 0.01, an_h = P.an_alto ?? 0.04;
  const Rext = an_on ? r_trei + an_v * an_e : Rext_E;
  const alto_col = P.e_mad * P.n_cap;
  const r_int_lito = r_trei_int - P.e_int;      // el zócalo interior
  // La cal: alto contra el trei (a plomo) y en la punta truncada, que está a
  // A − c del trei. Encima apoya la percha; la cinta va arriba, en la parte de
  // arriba de la cal, debajo de la percha.
  const h0 = H / cos;
  const tri_ap = h0;
  const tri_tr = h0 - (A - c) * tan;
  const cinta_max = h0 - A * tan;               // percha en el borde exterior
  const barrido = c * tan;
  const per_med_E = 2 * Math.PI * (Rint + P.E / 2);
  const per_med = an_on ? 2 * Math.PI * (r_trei + an_v * an_e / 2) : per_med_E;
  const alto_an = an_on ? an_h : alto_col;
  const an = { on: an_on, vueltas: an_v, esp: an_e, alto: an_h, r1: r_trei, r2: r_trei + an_v * an_e,
    y0: an_on ? -an_h : -P.e_mad, y1: an_on ? 0 : alto_col - P.e_mad };   // alturas desde la cabeza del trei
  // geo-16: el anillo del piso de listones curvados (ap_tipo 2): n vueltas de ap_alto × ap_esp, bajo el pie del trei
  const ap_on = P.ap_tipo === 2, ap_vueltas = Math.max(1, Math.round(P.ap_vueltas ?? 3));
  const ap_esp = P.ap_esp ?? 0.01, ap_alto = P.ap_alto ?? 0.04, ap_ancho = ap_vueltas * ap_esp;
  const ap_r_med = r_trei - P.e_trei, ap_per = 2 * Math.PI * ap_r_med;
  const ap = { on: ap_on, vueltas: ap_vueltas, esp: ap_esp, alto: ap_alto, ancho: ap_ancho, r_med: ap_r_med, per: ap_per,
    r1: ap_r_med - ap_ancho / 2, r2: ap_r_med + ap_ancho / 2, largo: ap_vueltas * ap_per, ranura: [ap_ancho, ap_alto] };
  const r_trei_med = r_trei - P.e_trei;
  const alfa = 2 * Math.asin(Math.min(1, P.bul / (2 * r_trei_med)));
  const n_pts = Math.round(2 * Math.PI / alfa);  // puntos de abajo (y de arriba) del trei
  const desb_e = P.tipo === 2 ? (P.desb_s ?? 0.20) : P.desb;   // geo-12: la simple tiene el suyo
  const Rp = R + desb_e;

  // ── PRIMERA capa · los triángulos (ver el comentario largo en la versión
  //    anterior de calculo.html: β = δ − asen((r toono / R int) · sen δ)).
  const nt = P.n_tri;
  const delta = Math.PI / nt;
  const beta = delta - Math.asin(Math.min(1, (P.r_toono / Rint) * Math.sin(delta)));
  const bx = Rint * Math.cos(beta), by = Rint * Math.sin(beta);
  const plan_lado = Math.hypot(bx - P.r_toono, by);
  const h_vert = plan_lado * tan;
  const lado_tri = plan_lado / cos;
  const sep_tri = 2 * P.r_toono * Math.sin(delta);
  const n_nec = Math.ceil(Math.PI / Math.asin(Math.min(1, P.sep_max / (2 * P.r_toono))));
  // Si el canal entre dos triángulos pasa del límite para el aislante, va una
  // percha radial en el medio (Mauro, 1-nov): el canal es simétrico respecto
  // del radio que pasa entre los dos, así que su línea media ES radial.
  const con_radial = sep_tri > P.sep_max;
  const largo_radial = (Rint - P.r_toono) / cos;
  const hueco_radial = (sep_tri - P.tri_esp) / 2;
  const sep_capas = H / cos;
  const slant = (Rp - P.r_toono) / cos;

  // ── EL PLANCHER en obra (versión Christine) ──
  const tirantes = cuerdas(R, P.paso_t);
  const n_tir = tirantes.reduce((s, t) => s + t.n, 0);
  const m_tir = tirantes.reduce((s, t) => s + t.n * t.L, 0);
  const vigas = cuerdas(R, P.paso_v).map(v => ({ ...v, ...pilares(v.L, P.pil_borde, P.pil_max) }));
  const n_vig = vigas.reduce((s, v) => s + v.n, 0);
  const m_vig = vigas.reduce((s, v) => s + v.n * v.L, 0);
  const n_pil = vigas.reduce((s, v) => s + v.n * v.pilares, 0);
  const area = Math.PI * R * R;
  const placa = P.placa_a * P.placa_l;
  const placas_capa = placa > 0 ? Math.ceil(area * P.desp / placa - 1e-9) : 0;
  const vol_anillo_piso = ap_on ? ap_per * ap_ancho * ap_alto : per_med_E * P.E * alto_col;
  // geo-6: el piso de UNA capa no lleva el OSB de abajo ni la celulosa.
  // geo-8: la doble capa va SIEMPRE con aislación, y su espesor es el alto del tirante.
  const piso_doble = P.piso_tipo !== 2, osb_inf_e = piso_doble ? P.osb_inf : 0;
  const piso_aislado = piso_doble;
  const capas_osb = piso_doble ? 2 : 1;
  const cel_bruto = piso_aislado ? area * P.tir_alt : 0;
  const cel_neto = piso_aislado ? cel_bruto - m_tir * P.tir_alt * P.tir_anc - vol_anillo_piso : 0;
  const alto_piso = osb_inf_e + P.tir_alt + P.osb_sup;
  const por_placa = P.paso_t > 0 ? P.placa_a / P.paso_t : 0;
  const placa_ok = Math.abs(por_placa - Math.round(por_placa)) < 0.01;
  const encastre = ap_on ? ap_alto : alto_col;  // el anillo del piso, al ras del tirante
  const bajo_encastre = P.tir_alt - encastre;

  // ── EL TREI · herrajes y zócalos ──
  const zocalo = 2 * Math.PI * (r_trei_int - P.e_int / 2);
  const grip_cruce = 2 * P.e_trei;
  const grip_abajo = 2 * P.e_trei + P.e_int;   // la escuadra (< 2 mm) no se cuenta

  // ── LOS MONTANTES y las aberturas ──
  const mon = montaje(P, R, r_trei_int);

  // ── LA LONA DEL TECHO, cortada plana (Mauro, 2-nov-2026): un círculo con el
  //    agujero del toono, cortado en un radio y acordonado en zigzag como una
  //    zapatilla; la lengüeta que queda lleva todo el sobrante del cono. Cada
  //    punto del techo a r del centro queda, en la pieza plana, a r ÷ cos del
  //    centro; el cono cerrado ocupa 360° × cos, y la lengüeta se queda con
  //    TODO el resto del círculo (geo-4, Mauro: «deja el total del material para
  //    la lengüeta»): la pieza es el círculo entero, sin recorte. Pasa la cinta del alero (c) y baja `lona_baja` para el
  //    urlete con el cordón que la cierra debajo del alero y la tensa.
  //    geo-20 (29-nov-2026): el cono TERMINA en la cinta del alero (ya no baja: lo que baja es la banda de cierre).
  const lona_r_ext = (Rp + c) / cos;
  const lona_r_int = Math.max(0, P.r_toono - 0.05) / cos;
  const lona_ang_cono = 360 * cos;
  const lona_ang = 360;
  const lona_disco = Math.PI * (lona_r_ext ** 2 - lona_r_int ** 2);
  const lona = P.lona_tipo === 2 ? null : lonaLazada(P, { cos, R, Rp, c, simple: P.tipo === 2, rExt: lona_r_ext, rInt: lona_r_int, cono: lona_ang_cono });
  const lona_area = lona_disco + (lona ? lona.area : 0);

  return { R, A, H, c, Rint, Rext, r_trei, r_trei_int, r_int_lito,
    h0, tri_base: A - c, tri_ap, tri_tr, cinta_max, barrido,
    tri_hip: Math.hypot(A - c, tri_ap - tri_tr),
    vuelo: R - Rext, per_med, per_med_E, alto_an, alto_col, Rext_E, an,
    vol_an: an_on ? Array.from({ length: an_v }, (_, i) => 2 * Math.PI * (r_trei + an_e * (i + 0.5))).reduce((a, b) => a + b, 0) * an_e * an_h : per_med * P.E * alto_an,
    largo_parte: per_med / P.n_partes,
    alfa: alfa * 180 / Math.PI, n_lados: 2 * Math.PI / alfa, n_pts,
    largo_lito_trei: Math.hypot(P.alto, P.alto / Math.tan(Math.PI / 3)),
    n_lito_trei: n_pts * 2,
    vol_trei: n_pts * 2 * Math.hypot(P.alto, P.alto / Math.tan(Math.PI / 3)) * P.anc_trei * P.e_trei,
    Rp, p_largo: slant, paso_p: 2 * Math.PI * R / P.n_per_r,
    nt, beta: beta * 180 / Math.PI, delta: delta * 180 / Math.PI,
    r_med: bx, cuerda: 2 * Rint * Math.sin(beta), flecha: Rint - bx,
    h_vert, lado_tri, sep_tri, n_nec, sep_capas, con_radial, largo_radial, hueco_radial,
    mediana: Math.hypot(bx - P.r_toono, h_vert),
    dip: Math.atan(h_vert / (bx - P.r_toono)) * 180 / Math.PI,
    vol_tri: nt * (2 * lado_tri + 2 * Rint * Math.sin(beta)) * P.tri_anc * P.tri_esp,
    desb_e, slant, area_techo: Math.PI * (Rp + P.r_toono) * slant,
    area_muro: 2 * Math.PI * R * P.alto,
    mon, n_mon: mon.n_mon, n_mon_ab: mon.de_ab, n_mon_sueltos: mon.sueltos.length, mon_max_sep: mon.max_sep,
    lona_r_ext, lona_r_int, lona_ang_cono, lona_ang, lona_area, lona_disco, lona,
    sobrante_cono: 2 * Math.PI * lona_r_ext * (1 - cos),       // la lengüeta, medida en el borde
    lengueta_ang: 360 - lona_ang_cono,
    mon_ancho: A + 2 * P.e_trei,
    vol_perchas: P.n_per_r * slant * P.p_anc * P.p_alt,
    per_lito_ext: 2 * Math.PI * R * 2,
    per_lito_int: 2 * Math.PI * r_int_lito,
    // plancher
    tirantes, n_tir, m_tir, vol_tir: m_tir * P.tir_alt * P.tir_anc,
    vigas, n_vig, m_vig, n_pil, vol_vig: m_vig * P.viga_alt * P.viga_anc,
    area, placas_capa, vol_anillo_piso, cel_bruto, cel_neto, alto_piso, piso_doble, piso_aislado, osb_inf_e, capas_osb,
    por_placa, placa_ok, encastre, bajo_encastre, ap,
    circ_trazo: 2 * Math.PI * r_trei,
    // trei
    zocalo, grip_cruce, grip_abajo,
    // ── geo-5 · LA VERSIÓN SIMPLE (Mauro, 16-nov-2026: «en cada cruce final,
    //    donde estaría el último bulón, una escuadra y una percha del mismo
    //    tamaño de la segunda capa del techo, aproximadamente a 33 cm según la
    //    configuración del trei»). El paso ES el de los bulones: una percha por
    //    punto de arriba del trei, de la cabeza al toono y con el desborde. Se
    //    calcula siempre; la página lo muestra cuando P.tipo = 2.
    simple: (() => {
      const E = escuadraSimple(P, { alto_an, Rext, r_trei, Rp, an });
      const paso_toono = 2 * Math.PI * P.r_toono / n_pts;
      return {
        n_perchas: n_pts,
        paso: 2 * Math.PI * r_trei / n_pts,          // ≈ bulón (la cuerda real en la cabeza)
        paso_toono,                                   // lo que queda entre dos perchas en el toono
        aprieta: paso_toono < 1.5 * P.p_alt,          // no entran: hay que agrandar el toono
        largo: slant,                                 // (Rp − r toono) ÷ cos, como la 2.ª capa
        vol_perchas: n_pts * slant * P.p_anc * P.p_alt,
        // geo-6: la escuadra metálica, una por percha, con su tornillo 6×40
        escuadras: n_pts, tornillos: n_pts, lado: E.e, doblez: E.doblez, con_anillo: E.conAnillo,
        // el cable de acero, si no va el anillo: por una perforación de cada percha
        r_cable: E.conAnillo ? 0 : E.rCable,
        cable: E.conAnillo ? 0 : 2 * Math.PI * E.rCable,
      };
    })(),
    // ── geo-5 · EL TOONO EN SOBREALTO (Mauro, 17-nov-2026: «un techo en
    //    sobrealto en el tonoo con un pequeño desborde y ventanas alrededor…
    //    de unos 30 cm de alto, unas 8, que se abren hacia arriba hacia
    //    afuera»). La alternativa al domo; P.tono_tipo = 2 lo elige. Es un
    //    prisma de n lados sobre el anillo del remate (radio r toono + vuelo):
    //    solera, un parante en cada vértice, cabezal, una ventana por cara
    //    abisagrada arriba, y el techito piramidal con su desborde.
    sobrealto: (() => {
      const n = Math.max(3, Math.round(P.sa_vent ?? 8)), alto = Math.max(0.1, P.sa_alto ?? 0.30);
      const r_aro = P.r_toono + (P.tapa_vuelo ?? 0.05) - 0.02, r_techito = r_aro + (P.sa_desb ?? 0.15);
      const a = (P.sa_ang ?? 25) * Math.PI / 180;
      const ancho_vent = 2 * r_aro * Math.sin(Math.PI / n) - 0.05;   // entre parantes de 5 cm
      return { n_vent: n, alto, r_aro, r_techito, ancho_vent, n_abiertas: Math.max(0, Math.min(n, Math.round(P.sa_abiertas ?? 2))),
        area_vidrio: n * ancho_vent * alto,
        cumbrera: r_aro * Math.tan(a),                // del cabezal a la punta
        slant_techito: r_techito / Math.cos(a) / Math.cos(Math.PI / n),   // la limatesa, del vértice a la punta
        area_techito: n * r_techito * Math.sin(Math.PI / n) * r_techito * Math.cos(Math.PI / n) / Math.cos(a) };
    })(),
  };
}

// ── LA ESCUADRA DE LA YURTA SIMPLE (geo-6, Mauro, 17-nov-2026: «es una escuadra
// metálica como la que tiene el piso, que va en la parte exterior hacia el
// pequeño desborde… de 90 grados curvada al ángulo necesario, agarrada del bulón
// del último agujero del trei y atornillada por un tornillo de carpintería 6×40»).
// La percha apoya en la CABEZA del trei, en su canto de afuera. La escuadra
// tiene una PATA contra la cara de afuera del trei, que baja `esc` y la toma el
// bulón del último agujero, y un ALA que sale hacia el desborde por debajo de la
// percha, doblada al ángulo del techo (90° − ángulo), con el tornillo 6×40 a
// 35 mm del doblez, como la del piso. Con el anillo periférico (P.s_anillo = 1,
// que reemplaza al cable) la percha apoya en el canto de afuera del anillo y la
// escuadra va contra la cara de afuera del anillo.
// Alturas desde la cabeza del trei; radios absolutos.
export function escuadraSimple(P, C) {
  const rad = P.ang * Math.PI / 180, tan = Math.tan(rad), cs = Math.cos(rad), sn = Math.sin(rad);
  const conAnillo = P.s_anillo === 1 || P.an_tipo === 2, cintas = !!(C.an && C.an.on);
  const rb = conAnillo ? C.Rext : C.r_trei, yb = conAnillo ? (C.an ? C.an.y1 : C.alto_an - P.e_mad) : 0;
  const bajo = (r) => yb + (rb - r) * tan;               // cara de abajo de la percha
  const e = Math.max(0.03, P.esc ?? 0.05);
  const enAla = (d) => [rb + d * cs, yb - d * sn];       // un punto del ala, a d del doblez
  // geo-12 (Mauro: «el cable va en el extremo exterior de la percha»): a `cab_dist` de la punta.
  const rCable = Math.max(rb + 0.02, (C.Rp ?? rb + 0.13) - Math.max(0.01, P.cab_dist ?? 0.03));
  return { conAnillo, rb, yb, bajo, e, doblez: 90 - P.ang,
    pata: [[rb, yb - e], [rb, yb]], ala: [[rb, yb], enAla(e)], tornillo: enAla(Math.min(0.035, e * 0.7)),
    // geo-18: con cintas, la escuadra la toma el mismo bulón del anillo (el de cada cruce de arriba)
    bulon: cintas ? -(P.b_borde || 0.02) : conAnillo ? null : yb - (P.b_borde || 0.02), rCable,
    yCable: bajo(rCable) + P.p_anc / 2 / cs };            // a media altura de la percha
}

// ── EL CORTE DEL BORDE, a escala y con los valores cargados ──
// Dos dibujos: la cabeza del muro y el pie. Cada uno con TODAS sus piezas a la
// misma escala, y la escala se calcula para que el dibujo entre en `ancho`
// píxeles: cambiar una medida cambia la forma y se reacomoda solo.
// Devuelve el texto de un <svg>; los colores son variables de estilos.css.
export function corte(P, C, ancho = 680) {
  const tan = Math.tan(P.ang * Math.PI / 180);
  const rt = C.Rint, R = C.R, A = C.A, c = C.c;
  // Supuesto escrito en el manual: la altura del muro va del piso terminado a
  // la cabeza del trei, que tapa la primera capa del anillo.
  const zt = P.alto;                                 // cabeza del trei
  const za = zt + (C.an ? C.an.y1 : C.alto_an - P.e_mad);   // cara de arriba del anillo (geo-18: con cintas, la cabeza del trei)
  // geo-6: en la simple la percha apoya en la cabeza del trei (o en el canto de
  // afuera del anillo, si se eligió) y la toma la escuadra metálica; no hay cal
  // ni doble cinta. En el corte el trei está en rt (T = 0); con T se corre.
  const simple = P.tipo === 2, ES = simple ? escuadraSimple(P, C) : null, dT = P.T || 0;
  const conAnillo = !simple || ES.conAnillo;
  const xb = simple ? (ES.conAnillo ? ES.rb : ES.rb + dT) : 0;        // el doblez de la escuadra, en el corte
  const techo = simple ? r => zt + ES.yb + (xb - r) * tan             // cara de abajo de la percha
                       : r => za + C.h0 - (r - rt) * tan;
  const pv = P.p_anc / Math.cos(P.ang * Math.PI / 180);
  const r0 = rt - 2 * P.e_trei - P.e_int - 0.12, r9 = R + Math.min(C.desb_e ?? P.desb, 0.08);
  const zLo = zt - P.e_mad - 0.06, zHi = techo(r0) + pv + 0.01;
  const izq = 190, der = 250;                        // lugar para los rótulos
  const S = (ancho - izq - der) / (r9 - r0);
  const X = r => izq + (r - r0) * S;
  const f = v => v.toFixed(1);
  const n = v => v.toFixed(3).replace(".", ",");
  const rect = (r1, r2, z1, z2, cls, Y) =>
    `<rect class="${cls}" x="${f(X(r1))}" y="${f(Y(z2))}" width="${f((r2 - r1) * S)}" height="${f((z2 - z1) * S)}"/>`;
  const txt = (x, y, t, anc = "start") => `<text x="${f(x)}" y="${f(y)}" text-anchor="${anc}">${t}</text>`;
  // Rótulos de una columna: se ordenan por altura y se separan, para que no
  // se pisen cuando dos piezas quedan cerca (pasa al cambiar las medidas).
  const columna = (x, filas, anc, yMin, yMax) => {
    const o = filas.slice().sort((p, q) => p[0] - q[0]);
    for (let i = 1; i < o.length; i++) if (o[i][0] < o[i - 1][0] + 19) o[i][0] = o[i - 1][0] + 19;
    const sobra = o.length ? o[o.length - 1][0] - yMax : 0;
    if (sobra > 0) o.forEach(r => { r[0] = Math.max(yMin, r[0] - sobra); });
    return o.map(([y, t]) => txt(x, y, t, anc)).join("");
  };

  // Cabeza del muro
  const h1 = (zHi - zLo) * S + 50;
  const Y = z => 30 + (zHi - z) * S;
  const zc = za + C.cinta_max;
  let s = "";
  s += `<g class="pz">`;
  s += `<polygon class="percha" points="${f(X(r0))},${f(Y(techo(r0)))} ${f(X(r9))},${f(Y(techo(r9)))} ${f(X(r9))},${f(Y(techo(r9) + pv))} ${f(X(r0))},${f(Y(techo(r0) + pv))}"/>`;
  if (!simple) s += `<polygon class="cal" points="${f(X(rt))},${f(Y(za))} ${f(X(R - c))},${f(Y(za))} ${f(X(R - c))},${f(Y(za + C.tri_tr))} ${f(X(rt))},${f(Y(techo(rt)))}"/>`;
  if (conAnillo && C.an && C.an.on) {                // geo-18: las vueltas de cinta, por fuera del trei, y el bulón
    for (let i = 0; i < C.an.vueltas; i++) s += rect(C.an.r1 + i * C.an.esp, C.an.r1 + (i + 1) * C.an.esp, zt + C.an.y0, zt, "anillo", Y);
    s += `<line class="tornillo" x1="${f(X(rt - 2 * P.e_trei - P.e_int - 0.006))}" x2="${f(X(C.an.r2 + 0.012))}" y1="${f(Y(zt - (P.b_borde || 0.02)))}" y2="${f(Y(zt - (P.b_borde || 0.02)))}"/>`;
  } else if (conAnillo) {
    s += rect(rt, C.Rext, za - C.alto_an, za - C.alto_an + P.e_mad, "anillo", Y);
    s += rect(rt, C.Rext, za - C.alto_an + P.e_mad, za, "anillo", Y);
  }
  if (!simple) {
    s += rect(R - c, R - c / 2, zc - P.anc_per, zc, "cinta", Y);
    s += rect(R - c / 2, R, zc - P.anc_per, zc, "cinta", Y);
  } else {
    // La escuadra metálica: la pata contra la cara de afuera, el ala doblada
    // hacia el desborde por debajo de la percha, el bulón y el tornillo 6×40.
    const P_ = (r, y) => `${f(X(r))} ${f(Y(zt + y))}`, dx = xb - ES.rb;
    const [[, ya], [, yb]] = ES.pata, [, [ra2, ya2]] = ES.ala, [rtS, ytS] = ES.tornillo;
    s += `<path class="escuadra" d="M${P_(xb, ya)}V${f(Y(zt + yb))}L${P_(ra2 + dx, ya2)}"/>`;
    if (ES.bulon !== null && !(C.an && C.an.on)) s += `<line class="tornillo" x1="${f(X(rt - 2 * P.e_trei - P.e_int))}" x2="${f(X(xb + 0.006))}" y1="${f(Y(zt + ES.bulon))}" y2="${f(Y(zt + ES.bulon))}"/>`;
    const sn = Math.sin(P.ang * Math.PI / 180), cs = Math.cos(P.ang * Math.PI / 180);
    s += `<line class="tornillo" x1="${f(X(rtS + dx))}" y1="${f(Y(zt + ytS))}" x2="${f(X(rtS + dx + 0.04 * sn))}" y2="${f(Y(zt + ytS + 0.04 * cs))}"/>`;
    if (!ES.conAnillo) s += `<circle class="apoyo-p" cx="${f(X(ES.rCable + dx))}" cy="${f(Y(zt + ES.yCable))}" r="3"/>`;
  }
  s += rect(rt - 2 * P.e_trei, rt, zLo, zt, "trei", Y);
  s += rect(rt - 2 * P.e_trei - P.e_int, rt - 2 * P.e_trei, zt - P.e_mad, zt, "zocalo", Y);
  s += `<line class="tornillo" x1="${f(X(rt - 2 * P.e_trei - P.e_int))}" x2="${f(X(rt - 2 * P.e_trei - P.e_int + 0.09))}" y1="${f(Y(zt - P.e_mad / 2))}" y2="${f(Y(zt - P.e_mad / 2))}"/>`;
  s += `<line class="lona" x1="${f(X(R))}" x2="${f(X(R))}" y1="${f(Y(simple ? techo(R) : zc - P.anc_per))}" y2="${f(Y(zLo))}"/>`;
  const ax = X(rt - P.e_trei), ay = Y(zt);
  if (!simple) s += `<line class="apoyo" x1="${f(ax - 40)}" y1="${f(ay - 46)}" x2="${f(ax)}" y2="${f(ay - 3)}"/><circle class="apoyo-p" cx="${f(ax)}" cy="${f(ay)}" r="3"/>`;
  s += `</g>`;
  s += `<g class="rot">`;
  const xr = ancho - der + 12;
  s += columna(izq - 10, simple
    ? [[Y(zt + (ES.bulon ?? -P.e_mad / 2)) + 5, ES.bulon !== null ? "zócalo · bulón" : "zócalo · 6×90"]]
    : [[ay - 40, "apoyo de los"], [ay - 21, "triángulos"],
       [Y(zt - P.e_mad / 2) + 5, "zócalo · 6×90"]], "end", 20, h1 - 30);
  s += columna(xr, [[Y(techo(r9) + pv) - 6, `percha ${n(P.p_anc)} × ${n(P.p_alt)}`],
    ...(simple ? [[Y(zt + ES.yb - ES.e / 2) + 5, `escuadra metálica · ${Math.round(ES.doblez)}°`],
                  [Y(zt + ES.tornillo[1]) + 5, "tornillo 6×40"],
                  ...(ES.conAnillo ? [] : [[Y(zt + ES.yCable) - 6, "cable de acero 6 mm"]])]
      : [[Y(zc) + 5, `cinta 2×${n(P.e_per)} × ${n(P.anc_per)}`],
         [Y(za + C.tri_tr / 2) + 5, `cal ${n(C.h0)} · punta ${n(C.tri_tr)}`]]),
    ...(conAnillo ? [[Y(za - C.alto_an / 2) + 5, C.an && C.an.on ? `anillo: ${C.an.vueltas} cintas` : `anillo ${n(P.E)} × ${n(C.alto_an)}`]] : []),
    [Y(zLo + 0.03), `trei ${n(2 * P.e_trei)} · r ${n(rt)}`]], "start", 20, h1 - 30);
  s += `</g>`;
  // barra de 0,1 m
  s += `<g class="barra"><line x1="${izq}" x2="${f(izq + 0.1 * S)}" y1="${f(h1 - 12)}" y2="${f(h1 - 12)}"/>${txt(izq + 0.1 * S + 6, h1 - 8, "0,1 m")}</g>`;
  const svg1 = `<svg class="corte" viewBox="0 0 ${ancho} ${f(h1)}" role="img" aria-label="Corte de la cabeza del muro, a escala">${s}</svg>`;

  // Pie del muro y piso
  const osbI = P.piso_tipo === 2 ? 0 : P.osb_inf;                     // geo-6: piso de una capa
  const zb0 = -(osbI + P.tir_alt + P.osb_sup) - 0.03, zb1 = 0.10;
  const h2 = (zb1 - zb0) * S + 50;
  const Y2 = z => 20 + (zb1 - z) * S;
  const zt0 = -P.osb_sup, zt1 = zt0 - P.tir_alt;
  let t = `<g class="pz">`;
  if (osbI) t += rect(r0, R, zt1 - osbI, zt1, "osb", Y2);
  t += rect(r0, R, zt1, zt0, "tirante", Y2);
  if (C.ap && C.ap.on) t += rect(C.ap.r1, C.ap.r2, zt0 - C.ap.alto, zt0, "anillo", Y2);   // geo-18: el del piso, como es
  else {
    t += rect(rt, C.Rext_E, zt0 - C.alto_col, zt0 - C.alto_col + P.e_mad, "anillo", Y2);
    t += rect(rt, C.Rext_E, zt0 - C.alto_col + P.e_mad, zt0, "anillo", Y2);
  }
  t += rect(r0, R, zt0, 0, "osb", Y2);
  t += rect(rt - 2 * P.e_trei, rt, 0, zb1, "trei", Y2);
  t += rect(rt - 2 * P.e_trei - P.e_int, rt - 2 * P.e_trei, 0, P.e_mad, "zocalo", Y2);
  t += `<path class="escuadra" d="M${f(X(rt))} ${f(Y2(0.05))}V${f(Y2(0))}H${f(X(rt + 0.05))}"/>`;
  t += `<line class="tornillo" x1="${f(X(rt - 2 * P.e_trei - P.e_int))}" x2="${f(X(rt + 0.004))}" y1="${f(Y2(P.b_borde))}" y2="${f(Y2(P.b_borde))}"/>`;
  t += `<line class="tornillo" x1="${f(X(rt + 0.035))}" x2="${f(X(rt + 0.035))}" y1="${f(Y2(0))}" y2="${f(Y2(-0.04))}"/>`;
  t += `<line class="lona" x1="${f(X(R))}" x2="${f(X(R))}" y1="${f(Y2(zb1))}" y2="${f(Y2(0))}"/>`;
  t += `</g><g class="rot">`;
  t += columna(izq - 10, [[Y2(P.b_borde) + 5, "zócalo · bulón"]], "end", 20, h2 - 30);
  t += columna(xr, [[Y2(0.04), "escuadra · 6×40"],
    [Y2(-P.osb_sup / 2) + 5, `OSB ${Math.round(P.osb_sup * 1000)} mm`],
    [Y2(zt0 - C.encastre / 2) + 5, `anillo encastrado ${n(C.encastre)}`],
    [Y2(zt1 + 0.03), `tirante ${n(P.tir_alt)} × ${n(P.tir_anc)}`],
    ...(osbI ? [[Y2(zt1 - osbI / 2) + 5, `OSB ${Math.round(osbI * 1000)} mm`]] : [])], "start", 20, h2 - 30);
  t += `</g><g class="barra"><line x1="${izq}" x2="${f(izq + 0.1 * S)}" y1="${f(h2 - 10)}" y2="${f(h2 - 10)}"/>${txt(izq + 0.1 * S + 6, h2 - 6, "0,1 m")}</g>`;
  const svg2 = `<svg class="corte" viewBox="0 0 ${ancho} ${f(h2)}" role="img" aria-label="Corte del pie del muro y el piso, a escala">${t}</svg>`;

  return { svg1, svg2, escala: S };
}


// ── LA LONA DEL TECHO LAZADA (geo-20, 29-nov-2026, Mauro, discutido sobre el plano «Lona del techo lazada») ──
// La pieza del cono es el círculo entero (la lengüeta, pegada debajo); se cierra lazando DOS BANDAS DE OJALES:
//   · A es el propio radio del corte; B es una PARALELA al radio de cierre (donde cae A al cerrar), no un radio: así,
//     cerradas, quedan paralelas, con los ojales a `lona_gap` (20 cm). «Desde la punta de A en el borde se mide la
//     cuerda»: ahí pasa el radio de cierre.
//   · Las bandas se cortan aparte (Mauro: «conviene cortar bandas… para usar la máquina remachadora»): se dobla
//     `lona_dob` (5 cm) para tener doble espesor, se remachan los ojales (cada `lona_paso`, 35 cm) y quedan `lona_sol`
//     (5 cm) para termosoldarla a la lona en el piso. En A el doblez sale afuera del corte; en B mira hacia A.
//   · El cono termina en la cinta del alero. La BANDA DE CIERRE es otra pieza plana (recta: no se suelda con el cono en
//     plano, sino ya cerrado): se suelda 5 cm por debajo del borde, baja el alto de la madera, entra hacia el centro y
//     termina en un dobladillo (pasante de 5 cm + 5 de soldadura) con la soga. Da TODA la vuelta y se superpone en el
//     lazado (`lona_cierre_sol`); la soga sale por los dos extremos y se ata a la estructura, tensando y cerrando el anillo.
//   · En la simple la lona va sobre el aislante: la banda baja además su espesor comprimido (s_ais × 3/4) y entra hasta
//     tocar el muro y 5 cm más, para apretar (Mauro: «tiene que llegar hasta el muro y apretarse»).
//   · Los paños: tiras de la bobina (`lona_bob`), solapadas `lona_sol`; en cada costura va encima el más cercano al centro.
export function lonaLazada(P, k) {
  const v = (x, d) => (Number.isFinite(P[x]) ? P[x] : d);
  const sol = v("lona_sol", 0.05), gap = v("lona_gap", 0.20), dob = v("lona_dob", 0.05), paso = v("lona_paso", 0.35);
  const pas = v("lona_pas", 0.05), bob = v("lona_bob", 1.42), solC = v("lona_cierre_sol", 0.40);
  const Re = k.Rp + k.c, hm = (P.p_anc ?? 0.08) / k.cos;                  // el alto de la madera en la punta de la percha, a plomo
  const aisC = k.simple ? (P.s_ais ?? 0.04) * 0.75 : 0;                     // el aislante comprimido, como en el resto (× 3/4)
  const bajada = hm + aisC / k.cos, entra = k.simple ? (Re - k.R) + 0.05 : v("lona_entra", 0.10);
  const ancho = sol + bajada + entra + pas + sol, perim = 2 * Math.PI * Re, largo = perim + solC;
  const nTiras = Math.max(1, Math.floor(bob / ancho)), trozo = largo / nTiras + sol;
  const leng = 360 - k.cono, cuerda = 2 * k.rExt * Math.sin(leng / 2 * Math.PI / 180), cuerdaInt = 2 * k.rInt * Math.sin(leng / 2 * Math.PI / 180);
  const banda = { dob, corte: 2 * dob + sol, ancho: dob + sol, largo: Math.ceil((k.rExt - k.rInt + 0.10) * 100) / 100 };
  const dB = gap + dob / 2;                                                 // los ojales de B, desde el radio de cierre
  const s0 = Math.sqrt(Math.max(0, k.rInt ** 2 - dB ** 2)) + 0.06, s1 = Math.sqrt(Math.max(0, k.rExt ** 2 - (gap + dob) ** 2)) - 0.08;
  const n_ojales = Math.max(2, Math.round((s1 - s0) / paso) + 1);
  const nB = Math.max(1, Math.floor(bob / banda.corte));
  return { sol, gap, dob, paso, pas, bob, hm, aisC, bajada, entra, ancho, perim, solape: solC, largo, nTiras, trozo,
    banda, bandaBobina: Math.ceil(2 / nB) * banda.largo, leng, cuerda, cuerdaInt, dB, s0, s1, n_ojales,
    cordon: (n_ojales - 1) * 2 * Math.hypot(paso, gap) + 1.5, soga: largo + 2,
    area: 2 * banda.corte * banda.largo + ancho * largo };
}
const N_LONA = (z) => `con 2 bandas de ojales de ${Math.round(z.banda.corte * 100)} cm y la banda de cierre de ${Math.round(z.ancho * 1000) / 10} cm`;

// ── LAS TELAS DESPLEGADAS (geo-17, 27-nov-2026, Mauro: «el techo en un formato de cono… también en formato
// desplegado en el piso para la confección en el taller, con las medidas»). Cada tela de la lista con su forma
// PLANA, la que se corta en el taller; la clave es la parte del 3D (`g` de PARTES en calculo-3d.js).
//   · sector: un anillo abierto con el vértice del cono en el origen. Un punto del techo a r del centro queda a
//     r ÷ cos del vértice, y el cono cerrado ocupa 360° × cos (lo mismo que la lona plana de arriba).
//   · rect: el muro desarrollado, 2π R de ancho por el alto.
// La lona del techo de UNA pieza es el círculo entero (`ang` 360, con `cono` el ángulo que cierra y el resto de
// lengüeta); en paños no hay cono que cerrar y se muestra la superficie del techo desarrollada.
export function desplegados(P, C) {
  const cos = Math.cos(P.ang * Math.PI / 180), out = {};
  const sector = (g, nombre, extra = {}) => {
    const d = { g, nombre, forma: "sector", rInt: P.r_toono / cos, rExt: C.Rp / cos, ang: 360 * cos, ...extra };
    d.arcoExt = d.rExt * d.ang * Math.PI / 180;
    return d;
  };
  const rect = (g, nombre, alto) => ({ g, nombre, forma: "rect", ancho: 2 * Math.PI * C.R, alto });
  out.lona_techo = sector("lona_techo", P.lona_tipo === 2 ? "Lona del techo, en paños (superficie desarrollada)" : "Lona del techo, pieza plana",
    P.lona_tipo === 2 ? { rInt: C.lona_r_int, rExt: C.lona_r_ext, ang: C.lona_ang_cono, panos: true }
                      : { rInt: C.lona_r_int, rExt: C.lona_r_ext, ang: C.lona_ang, cono: C.lona_ang_cono, lazado: C.lona });
  out.lona_techo.arcoExt = out.lona_techo.rExt * out.lona_techo.ang * Math.PI / 180;
  out.tyvek = sector("tyvek", "Tyvek del techo");
  out.algodon_techo = sector("algodon_techo", "Algodón del techo");
  out.freno_techo = sector("freno_techo", "Freno de vapor del techo");
  out.aislacion_techo = sector("aislacion_techo", "Aislación del techo");
  out.lona_muro = rect("lona_muro", "Tela del muro", P.alto + C.alto_piso + 0.1);
  out.algodon_muro = rect("algodon_muro", "Algodón del muro", P.alto);
  out.freno_muro = rect("freno_muro", "Freno de vapor del muro", P.alto);
  out.aislacion_muro = rect("aislacion_muro", "Aislación del muro", P.alto);
  return out;
}


// ── EL DESPIECE DEL ANILLO EN CINTAS, para el taller (geo-18, 28-nov-2026, Mauro) ──
// «Los listones se calculan y se ponen intercalados, previendo los cambios en la distancia entre los agujeros y los
// largos de cada una de las cintas por el aumento de radio que genera el espesor de cada una de las piezas que se van
// agregando… se preparan en el taller y se tienen que separar para la primera vuelta, la segunda, la tercera…»
//
// Hay un agujero por cada cruce de arriba del trei (`n_pts`, repartidos parejo). En la vuelta i (de adentro hacia
// afuera) el listón está a r = r_trei + esp × (i + ½) del centro, así que de agujero a agujero hay 2π r ÷ n_pts: un poco
// más en cada vuelta. Un listón lleva k agujeros enteros (los que entran en el largo comercial) y corta a medio camino
// entre dos: arranca y termina a medio paso de su primer y su último agujero. Las uniones de una vuelta caen corridas
// respecto de las de la anterior (k ÷ vueltas agujeros), para que nunca coincidan. Los zócalos (el de abajo y el de
// arriba, iguales) se arman igual, por dentro del trei. El bulón: zócalo + los dos listones del trei + todas las vueltas,
// más arandelas, tuerca y lo que sobra (`an_bul_extra`, 16 mm), redondeado al centímetro de arriba.
export function despieceAnillo(P, C) {
  const N = Math.max(3, C.n_pts), L = P.an_largo ?? 6.10, v = C.an.vueltas, e = C.an.esp;
  const banda = (r, corrimiento) => {
    const paso = 2 * Math.PI * r / N, k = Math.max(1, Math.floor(L / paso));
    const cant = Math.ceil(N / k), resto = N - (cant - 1) * k;
    const lis = Array.from({ length: cant }, (_, j) => { const ag = j < cant - 1 ? k : resto; return { agujeros: ag, largo: ag * paso }; });
    // los iguales, juntos: «6 de 5,93 m con 18 agujeros + 1 de 2,31 m con 7»
    const grupos = [];
    for (const x of lis) { const g = grupos.find((y) => y.agujeros === x.agujeros); if (g) g.n++; else grupos.push({ ...x, n: 1 }); }
    return { r, paso, perimetro: 2 * Math.PI * r, agujeros: N, porListon: k, listones: cant, grupos, corrimiento, primero: paso / 2 };
  };
  const vueltas = Array.from({ length: v }, (_, i) => ({ vuelta: i + 1, ...banda(C.an.r1 + e * (i + 0.5), Math.round(i * Math.max(1, Math.floor(L / (2 * Math.PI * (C.an.r1 + e * (i + 0.5)) / N))) / v)) }));
  const zocalo = banda(C.r_trei_int - (P.e_int || 0) / 2, 0);
  const agarre = (P.e_int || 0) + 2 * P.e_trei + v * e, largoMin = agarre + (P.an_bul_extra ?? 0.016);
  const largo = Math.ceil(largoMin * 100 - 1e-9) / 100;
  return {
    vueltas, zocalo, largoComercial: L, ml: vueltas.reduce((a, x) => a + x.perimetro, 0),
    listones: vueltas.reduce((a, x) => a + x.listones, 0) + 2 * zocalo.listones,
    listonesCintas: vueltas.reduce((a, x) => a + x.listones, 0), listonesZocalos: 2 * zocalo.listones,
    bulon: { n: N, agarre, largoMin, largo, nombre: `M8 × ${Math.round(largo * 1000)} mm, con tuerca y dos arandelas` },
  };
}

