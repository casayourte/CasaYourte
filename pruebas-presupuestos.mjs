// pruebas-presupuestos.mjs — banco de presupuestos.js y de su página.
// Sin npm y sin navegador: `node pruebas-presupuestos.mjs`.
import fs from "node:fs";
import { leerPrecio, materialesDe, comparativa, totalesPorProveedor, sinCotizar,
         estadoTrasHilo, estadoTrasPrecios, mailDePedido, ESTADO_IDS, RUBRO_IDS,
         ultimaRespuesta, esNueva, piezaDe, piezasDe, proveedoresDeMaterial, nuevoComentario, comentariosDe, vigente, nombreCorto, resumenObra, seguimientoDe, GRUPO_PEDIDO, obraDeVariante, cambiosDeCalculo, cambioEnTexto, pedidoHecho, respuestasRecientes, leerRef, costoDeMateriales, MONEDAS, materialDeForm, claseDe, idDeMaterial, leerEnlaces, enlacesEnTexto, CLASES } from "./presupuestos.js";

let bien = 0, mal = 0;
const ok = (n, c) => { if (c) bien++; else { mal++; console.log("  ✗ " + n); } };
const leer = (f) => fs.readFileSync(new URL("./" + f, import.meta.url), "utf8");

const pres = { id: "y5", titulo: "Yurta Ø 5 m", materiales: {
  tir: { rubro: "madera", nombre: "Tirante pino 2×6", cantidad: 13, unidad: "u" },
  osb: { rubro: "tableros", nombre: "OSB 18 mm", cantidad: 9, unidad: "placa" },
  lona: { rubro: "lonas", nombre: "Lona PVC", cantidad: 40, unidad: "m²" },
} };
const provs = [{ id: "a", nombre: "Barraca A" }, { id: "b", nombre: "Barraca B" }];
const peds = [
  { id: "pa", presupuesto: "y5", proveedor: "a", estado: "cotizado", precios: {
      tir: { precio: 500, moneda: "UYU" }, osb: { precio: 40, moneda: "USD", unidad: "placa" } } },
  { id: "pb", presupuesto: "y5", proveedor: "b", estado: "cotizado", precios: {
      tir: { precio: 450, moneda: "UYU", unidad: "u" }, osb: { precio: 1600, moneda: "UYU", unidad: "placa" },
      lona: { precio: 9, moneda: "USD", unidad: "metro lineal" } } },
  { id: "px", presupuesto: "y5", proveedor: "a", estado: "descartado", precios: { tir: { precio: 1, moneda: "UYU" } } },
  { id: "otro", presupuesto: "zz", proveedor: "b", estado: "cotizado", precios: { tir: { precio: 2, moneda: "UYU" } } },
];

console.log("1 · un precio se lee con desconfianza");
ok("número y moneda válidos", leerPrecio({ precio: 10, moneda: "uyu" }).moneda === "UYU");
ok("texto con coma decimal", leerPrecio({ precio: "1.234,5", moneda: "UYU" }).precio === 1234.5);
ok("cero no es un precio", leerPrecio({ precio: 0, moneda: "UYU" }) === null);
ok("negativo no es un precio", leerPrecio({ precio: -3, moneda: "UYU" }) === null);
ok("una moneda desconocida no se adivina", leerPrecio({ precio: 5, moneda: "EUR" }) === null);
ok("IVA desconocido queda en no_dice", leerPrecio({ precio: 5, moneda: "USD", iva: "x" }).iva === "no_dice");

console.log("2 · comparar");
const c = comparativa(pres, peds, provs);
const fila = (id) => c.find((f) => f.material.id === id);
ok("los materiales salen ordenados por rubro", materialesDe(pres).map((m) => m.rubro).join() === "madera,tableros,lonas");
ok("un pedido descartado no entra", !fila("tir").ofertas.some((o) => o.pedido === "px"));
ok("un pedido de otra obra no entra", !fila("tir").ofertas.some((o) => o.pedido === "otro"));
ok("la mejor oferta en UYU es la más barata", fila("tir").mejor.UYU.proveedor === "b");
ok("UYU y USD tienen cada uno su mejor, no se cruzan", fila("osb").mejor.UYU && fila("osb").mejor.USD);
ok("otra unidad se muestra pero no compara", fila("lona").ofertas.length === 1 && !fila("lona").ofertas[0].comparable && !fila("lona").mejor.USD);
const t = totalesPorProveedor(pres, peds, provs);
ok("los totales van por moneda", t.a.porMoneda.UYU === 500 * 13 && t.a.porMoneda.USD === 40 * 9);
ok("y nunca suman UYU con USD", Object.keys(t.b.porMoneda).join() === "UYU" && t.b.porMoneda.UYU === 450 * 13 + 1600 * 9);
ok("lo que falta cotizar es la lona (sólo tiene otra unidad)", sinCotizar(pres, peds, provs).map((m) => m.id).join() === "lona");

console.log("3 · el estado no retrocede");
ok("mandar el mail pasa a pedido", estadoTrasHilo("por_pedir", "nosotros") === "pedido");
ok("que conteste pasa a respondido", estadoTrasHilo("pedido", "proveedor") === "respondido");
ok("una nota no cambia nada", estadoTrasHilo("pedido", "nota") === "pedido");
ok("cotizado no vuelve a respondido", estadoTrasHilo("cotizado", "proveedor") === "cotizado");
ok("con un precio válido queda cotizado", estadoTrasPrecios("respondido", { a: { precio: 3, moneda: "UYU" } }) === "cotizado");
ok("sin precios válidos no cambia", estadoTrasPrecios("respondido", { a: { precio: 0, moneda: "UYU" } }) === "respondido");
ok("descartado se queda descartado", estadoTrasPrecios("descartado", { a: { precio: 3, moneda: "UYU" } }) === "descartado");

console.log("4 · el mail");
const m = mailDePedido(pres, provs[0], ["tir", "lona"]);
ok("lleva sólo lo pedido", /Tirante/.test(m.cuerpo) && /Lona/.test(m.cuerpo) && !/OSB/.test(m.cuerpo));
ok("pide IVA, plazo y envío", /IVA/.test(m.cuerpo) && /plazo/.test(m.cuerpo) && /envío/.test(m.cuerpo));
ok("el asunto nombra la obra", /Yurta Ø 5 m/.test(m.asunto));
ok("no promete compra ni da precios nuestros", !/\$|US\$|compramos|confirmamos/.test(m.cuerpo));

console.log("4 bis · las respuestas nuevas se marcan para cada persona");
const pr = (id, hilo, vistoPor) => ({ id, hilo, vistoPor });
const R1 = pr("a", [{ en: "2026-11-03T10:00Z", quien: "nosotros" }, { en: "2026-11-03T15:00Z", quien: "proveedor", texto: "precio" }, { en: "2026-11-03T16:00Z", quien: "nosotros" }]);
const R2 = pr("b", [{ en: "2026-11-03T10:00Z", quien: "nosotros" }, { en: "2026-11-03T12:00Z", quien: "proveedor" }], { u1: "2026-11-03T13:00Z" });
const R3 = pr("c", [{ en: "2026-11-03T10:00Z", quien: "nosotros" }, { en: "2026-11-03T11:00Z", quien: "nota" }]);
const R4 = pr("d", [{ en: "2026-11-03T18:00Z", quien: "proveedor" }], { u1: "2026-11-03T13:00Z" });
ok("la respuesta es lo último del PROVEEDOR, no lo que mandamos después", ultimaRespuesta(R1).en === "2026-11-03T15:00Z");
ok("sin respuesta del proveedor no hay novedad", ultimaRespuesta(R3) === null && !esNueva(R3, "u1"));
ok("nunca abierto: nuevo", esNueva(R1, "u1"));
ok("abierto después de la respuesta: leído", !esNueva(R2, "u1"));
ok("respondió de nuevo después de abrirlo: nuevo otra vez", esNueva(R4, "u1"));
ok("lo leído por una persona sigue nuevo para otra", esNueva(R2, "u2"));
ok("la lista: sin leer arriba, la más nueva primero, sin los que no contestaron",
  respuestasRecientes([R1, R2, R3, R4], "u1").map((x) => x.pedido.id).join() === "d,a,b");
console.log("5 · la página, las reglas y el menú dicen lo mismo");
const h = leer("presupuestos.html"), r = leer("REGLAS.txt"), n = leer("nucleo.js"), sw = leer("sw.js");
ok("la página entra con el permiso presupuestos", /CY\.arrancar\([^)]*"presupuestos", "presupuestos"\)/.test(h));
for (const col of ["presupuestos", "proveedores", "presupuesto_pedidos"]) {
  ok(`la regla de ${col} pide el permiso`, new RegExp(`match /${col}/\\{id\\} \\{\\s*allow read, create, update, delete: if con\\('presupuestos'\\);\\s*allow create, update: if esAgente\\(\\);`).test(r));
  ok(`la página usa ${col}`, h.includes(`"${col}"`));
}
ok("el agente no borra (ningún delete con esAgente)", !/delete[^;]*esAgente\(\)|esAgente\(\)[^;]*delete/.test(r.split("presupuestos y proveedores (3-nov-2026)")[1].split("// ---------- el sitio")[0]));
ok("el permiso existe en CY.PERMISOS", /id:'presupuestos', label:'Presupuestos y proveedores'/.test(n));
ok("y en el menú, con su permiso", /href:'\.\/presupuestos\.html', grupo:'clientes', permiso:'presupuestos'/.test(n));
ok("los dos archivos están en el SHELL", sw.includes("'./presupuestos.html'") && sw.includes("'./presupuestos.js'"));
ok("los estados de la página salen del módulo", ESTADO_IDS.length === 6 && /ESTADOS\.map/.test(h));
ok("los rubros también", RUBRO_IDS.includes("madera") && /RUBROS\.map/.test(h));
ok("los catálogos y capturas: regla con forma fija, sólo imagen, 900 KB, el agente sólo crea",
  /match \/presupuesto_pedidos\/\{id\} \{[\s\S]*?match \/adjuntos\/\{aid\} \{\s*allow read, delete: if con\('presupuestos'\);\s*allow create: if \(con\('presupuestos'\) \|\| esAgente\(\)\)[\s\S]*?tipo == 'imagen'[\s\S]*?size\(\) <= 900000;/.test(r));
ok("la página guarda los adjuntos donde dice la regla, achicados y con dos inputs",
  h.includes('"presupuesto_pedidos", pedido.id, "adjuntos"') && /capture="environment" id="a-camara"/.test(h) && /id="a-archivo"[^>]*multiple/.test(h) && /const MAXIMO = 900000/.test(h));
ok("el hilo anota por dónde fue (mail, WhatsApp…)", /id="h-canal"/.test(h) && /x\.canal = \$\("h-canal"\)\.value/.test(h));
ok("la página pinta las últimas respuestas arriba y marca leído sólo con vistoPor",
  /id="respuestas"/.test(h) && /respuestasRecientes\(pedidos, yo\.uid\)/.test(h) && /`vistoPor\.\$\{yo\.uid\}`/.test(h));
ok("la ficha del proveedor muestra lo que sabemos (catálogo, contacto…)", /id="pv-sabemos"/.test(h) && /prov\.catalogo/.test(h));
ok("el JS de la página no lleva precios escritos", !/precio:\s*\d/.test(h));

console.log("6 · el costo de materiales por sección (presupuestos-js-4)");
ok("el real es una moneda más", MONEDAS.includes("BRL") && leerPrecio({ precio: 10, moneda: "brl" }).moneda === "BRL");
ok("una referencia se lee con desconfianza", leerRef({ total: 0, moneda: "BRL" }) === null && leerRef({ total: 5, moneda: "EUR" }) === null && leerRef({ total: "1.234,5", moneda: "BRL" }).total === 1234.5);
const obraB = { id: "rb", materiales: {
  tir: { rubro: "madera", nombre: "Tirante", cantidad: 10, unidad: "u", ref: { total: 2000, moneda: "BRL", fuente: "tabla" } },
  per: { rubro: "madera", nombre: "Percha", cantidad: 36, unidad: "u", ref: { total: 1500, moneda: "BRL" } },
  osb: { rubro: "tableros", nombre: "OSB", cantidad: 15, unidad: "placa", ref: { total: 2900, moneda: "BRL" } },
  pil: { rubro: "otros", nombre: "Pilares", cantidad: 23, unidad: "u" },
  lona: { rubro: "lonas", nombre: "Lona", cantidad: 3, unidad: "bobina" },
} };
const pedB = [{ id: "q", presupuesto: "rb", proveedor: "a", estado: "cotizado", precios: {
  osb: { precio: 180, moneda: "BRL", unidad: "placa" }, lona: { precio: 900, moneda: "USD", unidad: "bobina" } } }];
const cmB = costoDeMateriales(obraB, pedB, provs);
const filaB = (id) => cmB.secciones.flatMap((x) => x.filas).find((f) => f.material.id === id);
ok("lo cotizado manda sobre la referencia", filaB("osb").costo.tipo === "cotizado" && filaB("osb").costo.total === 2700);
ok("sin cotización, la referencia", filaB("tir").costo.tipo === "referencia" && filaB("tir").costo.total === 2000);
ok("sin ningún precio: falta, y se lista", filaB("pil").costo.tipo === "falta" && cmB.faltan.map((m) => m.id).join() === "pil");
ok("el subtotal de una sección suma sus materiales", cmB.secciones.find((x) => x.rubro === "madera").total.BRL === 3500);
ok("las monedas no se suman: la lona en USD queda aparte", cmB.total.BRL === 6200 && cmB.total.USD === 2700);
ok("una sección con un faltante lo cuenta", cmB.secciones.find((x) => x.rubro === "otros").faltan === 1);
ok("la cuenta de cotizados, referencias y faltantes", cmB.cuenta.cotizado === 2 && cmB.cuenta.referencia === 2 && cmB.cuenta.falta === 1);
ok("la página muestra el costo de materiales, aclara qué no incluye y resalta lo que falta",
  /costoDeMateriales\(obra, pedidos, proveedores\)/.test(h) && /Costo de materiales · no incluye mano de obra, flete ni herramientas/.test(h)
  && /tr\.falta td\{/.test(h) && /Falta conseguir precio:/.test(h) && /Subtotal /.test(h));
ok("la página escribe el real como R$", /BRL: "R\$ "/.test(h));
console.log("7 · los opcionales no suman (presupuestos-js-5)");
const obraO = { id: "ro", materiales: {
  osb: { rubro: "tableros", nombre: "OSB", cantidad: 15, ref: { total: 2900, moneda: "BRL" } },
  lam: { rubro: "otros", nombre: "Laminado", cantidad: 37, opcional: "A · Parquet flotante", ref: { total: 2800, moneda: "BRL" } },
  man: { rubro: "otros", nombre: "Manta", cantidad: 37, opcional: "A · Parquet flotante", ref: { total: 200, moneda: "BRL" } },
  tab: { rubro: "madera", nombre: "Tablas de piso", cantidad: 37, opcional: "B · Parquet de madera", ref: { total: 9700, moneda: "BRL" } },
  ver: { rubro: "otros", nombre: "Barniz", cantidad: 10, opcional: "B · Parquet de madera" },
} };
const cmO = costoDeMateriales(obraO, [], provs);
ok("el total no lleva los opcionales", cmO.total.BRL === 2900 && cmO.secciones.length === 1);
ok("cada opción tiene su total", cmO.opcionales.length === 2 && cmO.opcionales[0].opcion.startsWith("A") && cmO.opcionales[0].total.BRL === 3000 && cmO.opcionales[1].total.BRL === 9700);
ok("lo que le falta a una opción no entra en lo que falta del presupuesto", cmO.faltan.length === 0 && cmO.opcionales[1].faltan === 1);
ok("la página pinta los opcionales aparte, diciendo que no suman", /Opcionales · no suman al costo de materiales/.test(h) && /cm\.opcionales\.map/.test(h));

console.log("8 · qué pieza del 3D es cada material (presupuestos-js-7)");
{
  const P = (nombre, pieza) => piezasDe({ nombre, pieza });
  const igual = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  ok("tapas interiores: tapas, no montantes", igual(P("Tapas interiores de los montantes 120×20 mm, cepillado"), ["tapas"]));
  ok("tapas exteriores: tapas_ext", igual(P("Tapas exteriores de los montantes (con ranura) 60×20 mm"), ["tapas_ext"]));
  ok("tapas de los montantes, sin decir cuál: las dos", igual(P("Eucalipto 20×120 mm para las tapas de los montantes"), ["tapas", "tapas_ext"]));
  ok("montantes sueltos ≠ montantes de vano", igual(P("Montantes sueltos del muro 220×40 mm"), ["montantes_sueltos"]) && igual(P("Montantes de los vanos (2 puertas y 2 ventanas) 230×40 mm"), ["montantes"]));
  ok("los zócalos no son el trei", igual(P("Listones del borde del trei, abajo y arriba (zócalos) 40×10 mm"), ["zocalos"]) && igual(P("Listones del trei 40×20 mm"), ["trei"]));
  ok("las cales no son perchas", igual(P("Cales (apoyo de las perchas en la cabeza del muro) 220×40 mm"), ["cal"]));
  ok("triángulos y radiales: las dos piezas", igual(P("Triángulos de la primera capa y perchas radiales 70×30 mm"), ["triangulos", "radiales"]));
  ok("doble cinta y cinta del alero: las dos", igual(P("Doble cinta del muro y cinta del alero 20×10 mm").sort(), ["cinta", "cinta_alero"]));
  ok("sobrealto: solera, cabezal y parantes son del sobrealto", igual(P("Sobrealto: solera, cabezal y parantes 50×50 mm"), ["sob_solera", "sob_parantes"]));
  ok("sobrealto: los marcos no son las ventanas del muro", igual(P("Sobrealto: marcos de las 8 ventanas 35×30 mm"), ["sob_marcos"]));
  ok("el vidrio del sobrealto y el de las ventanas del muro, distintos", igual(P("Vidrios de las 8 ventanas del sobrealto"), ["vidrio"]) && igual(P("Vidrio liso 4 mm para las ventanas"), ["ventanas"]));
  ok("el paréntesis no cuenta (el Tyvek no es lona ni lana)", igual(P("Tyvek (protege la lana de la condensación de la lona), rollo de 0,91 m"), ["tyvek"]));
  ok("OSB de 12 abajo y de 18 arriba", igual(P("Placa OSB 12 mm 1,22×2,44"), ["osb_inf"]) && igual(P("Placa OSB 18 mm 1,22×2,44"), ["osb_sup"]));
  ok("la aislación sin decir dónde: muro y techo", igual(P("Lana de PET 100 mm, rollo de 1,20 m"), ["aislacion_muro", "aislacion_techo"]));
  ok("tornillos, bulones, bisagras y lo que se compra hecho: sin dibujo", ["Tornillo de carpintería 6 × 90 mm (trei arriba)", "Bulón M8 × 50 (cruces del trei)",
    "Bisagras de las ventanas del sobrealto", "Puerta exterior 0,80 × 2,10 m", "Barniz marítimo"].every((n) => P(n).length === 0));
  ok("la pieza elegida a mano manda (una, varias o ninguna)", igual(P("Tirantes del piso", "vigas"), ["vigas"]) && igual(P("Tirantes", "cinta,cinta_alero"), ["cinta", "cinta_alero"]) && igual(P("Tirantes", "-"), []) && igual(P("x", ["toono"]), ["toono"]));
  ok("piezaDe sigue dando la primera", piezaDe({ nombre: "Tirantes del piso" }) === "tirantes" && piezaDe({ nombre: "Tornillo" }) === null);
}

console.log("9 · el proveedor de cada material y los comentarios (presupuestos-js-8)");
{
  const pres = { id: "o1", materiales: {
    a: { nombre: "Tirantes", cantidad: 10, unidad: "m", rubro: "madera" },
    b: { nombre: "Vigas", cantidad: 4, unidad: "m", rubro: "madera", proveedor: "pv-caro" },
    c: { nombre: "Perchas", cantidad: 2, unidad: "m", rubro: "madera", proveedor: "pv-nadie" },
    d: { nombre: "OSB", cantidad: 3, unidad: "placa", rubro: "tableros" } } };
  const provs = [{ id: "pv-barato", nombre: "Barato" }, { id: "pv-caro", nombre: "Caro" }, { id: "pv-nadie", nombre: "Nadie" }];
  const peds = [
    { id: "q1", presupuesto: "o1", proveedor: "pv-barato", estado: "cotizado", items: ["a", "b", "c"], precios: { a: { precio: 10, moneda: "BRL", unidad: "m" }, b: { precio: 20, moneda: "BRL", unidad: "m" }, c: { precio: 5, moneda: "BRL", unidad: "m" } } },
    { id: "q2", presupuesto: "o1", proveedor: "pv-caro", estado: "cotizado", items: ["a", "b"], precios: { a: { precio: 12, moneda: "BRL", unidad: "m" }, b: { precio: 30, moneda: "BRL", unidad: "m" } } },
    { id: "q3", presupuesto: "o1", proveedor: "pv-nadie", estado: "pedido", items: ["c", "d"] },
    { id: "q4", presupuesto: "otra", proveedor: "pv-caro", estado: "pedido", items: ["d"] }];
  const cm = costoDeMateriales(pres, peds, provs), fila = (id) => cm.secciones.flatMap((x) => x.filas).find((f) => f.material.id === id);
  ok("sin elegir, el costo es el más barato y dice de quién", fila("a").costo.total === 100 && fila("a").costo.proveedor === "pv-barato" && !fila("a").costo.elegido);
  ok("con el proveedor elegido, manda el suyo aunque sea más caro", fila("b").costo.total === 120 && fila("b").costo.proveedor === "pv-caro" && fila("b").costo.elegido === true);
  ok("elegido sin precio: sigue la cuenta de siempre y lo avisa", fila("c").costo.total === 10 && fila("c").costo.elegidoSinPrecio === "pv-nadie");
  const fa = comparativa(pres, peds, provs).find((f) => f.material.id === "c");
  const lp = proveedoresDeMaterial(fa, peds, "o1");
  ok("los proveedores de un material: los que cotizaron y los que tienen pedido sin precio, una vez cada uno", lp.map((x) => x.proveedor).join() === "pv-barato,pv-nadie" && lp[1].oferta === null && lp[1].pedido === "q3");
  ok("un pedido de otra obra no cuenta", proveedoresDeMaterial(comparativa(pres, peds, provs).find((f) => f.material.id === "d"), peds, "o1").map((x) => x.proveedor).join() === "pv-nadie");
  const c1 = nuevoComentario("  bien de precio  ", "Mauro", "2026-11-28T10:00:00Z");
  ok("un comentario lleva texto, quién y cuándo; vacío no se guarda", c1.texto === "bien de precio" && c1.por === "Mauro" && c1.en && nuevoComentario("   ", "x") === null);
  ok("los comentarios, el más nuevo arriba y sin basura", comentariosDe({ comentarios: [c1, { texto: "después", en: "2026-11-29T00:00:00Z" }, null, { texto: "" }] }).map((c) => c.texto).join("|") === "después|bien de precio" && comentariosDe({}).length === 0);
  ok("lo reemplazado no está vigente", vigente({ id: "x" }) && !vigente({ id: "x", reemplazadoPor: "y" }));
  const html = fs.readFileSync(new URL("./presupuestos.html", import.meta.url), "utf8");
  ok("la página: mostrar proveedor, filtro, usar en el presupuesto y comentar", /id="o-verprov"/.test(html) && /id="o-filtroprov"/.test(html) && /data-usar-prov=/.test(html) && /data-comentar=/.test(html) && /id="pv-comentarios"/.test(html));
  ok("la página oculta lo reemplazado y lleva la dirección vieja a la nueva", /filter\(vigente\)/.test(html) && /reemplazos\[oid\]/.test(html));
}

console.log("10 · el proyecto: archivado, resumen y seguimiento (presupuestos-js-9)");
{
  ok("lo archivado no está vigente", !vigente({ id: "x", archivado: true }) && vigente({ id: "x", archivado: false }));
  ok("el nombre corto saca la explicación y la terminación", nombreCorto("Tyvek (protege la lana de la condensación), rollo de 0,91 m") === "Tyvek"
    && nombreCorto("Vigas del piso 190×40 mm, cepillado") === "Vigas del piso 190×40 mm" && nombreCorto("Tapas exteriores (con ranura) 60×20 mm") === "Tapas exteriores (con ranura) 60×20 mm");
  ok("cada estado de pedido tiene su grupo", ESTADO_IDS.every((e) => ["pendientes", "realizados", "cerrados"].includes(GRUPO_PEDIDO[e])));
  const pres = { id: "o1", materiales: { a: { nombre: "Tirantes, cepillado", cantidad: 10, unidad: "m", rubro: "madera" }, b: { nombre: "Vigas", cantidad: 4, unidad: "m", rubro: "madera", ref: { total: 50, moneda: "BRL", fuente: "SINAPI" } }, c: { nombre: "Lona", cantidad: 1, unidad: "u", rubro: "lonas" } } };
  const peds = [{ id: "q1", presupuesto: "o1", proveedor: "pv-x", estado: "cotizado", items: ["a"], precios: { a: { precio: 7, moneda: "BRL", unidad: "m" } } },
    { id: "q2", presupuesto: "o1", proveedor: "pv-y", estado: "pedido", items: ["c"] }, { id: "q3", presupuesto: "o1", proveedor: "pv-z", estado: "descartado", items: ["c"] },
    { id: "q4", presupuesto: "otra", proveedor: "pv-x", estado: "pedido", items: [] }, { id: "q5", presupuesto: "o1", proveedor: "pv-x", estado: "pedido", items: [], reemplazadoPor: "q1" }];
  const r = resumenObra(pres, peds, [{ id: "pv-x", nombre: "Equis" }]);
  ok("el resumen de una obra: costo, sin precio y pedidos por grupo (sin los de otra obra ni los reemplazados)", r.total.BRL === 120 && r.faltan === 1 && r.materiales === 3
    && r.pedidos.pendientes === 1 && r.pedidos.realizados === 1 && r.pedidos.cerrados === 1);
  const seg = seguimientoDe(pres, peds, [{ id: "pv-x", nombre: "Equis" }]);
  ok("el seguimiento del constructor: nombre corto, cantidad y estado", seg.length === 3 && seg[0].n === "Tirantes" && seg[0].c === "10 m" && seg[0].e === "cotizado" && seg[1].e === "referencia" && seg[2].e === "falta");
  ok("el seguimiento no lleva precios ni proveedores", !/Equis|pv-|precio|total|BRL|SINAPI|\b7\b|\b50\b|120/.test(JSON.stringify(seg)) && seg.every((x) => Object.keys(x).every((k) => ["n", "c", "e", "r"].includes(k))));
}

console.log("11 · la lista de una variante (presupuestos-js-11)");
{
  const N = { perchas: "Perchas", anillo_cintas: "Cintas", anillo_listones: "Listones del anillo", bulones_anillo: "Bulones del anillo", u: { u: "u", pz: "piezas" } };
  const base = { id: "o1", materiales: {
    per: { nombre: "Perchas de la segunda capa 80×40 mm", cantidad: 137, unidad: "m lineales", rubro: "madera", ref: { total: 1000, moneda: "BRL" }, proveedor: "pv-x" },
    tri: { nombre: "Triángulos de la primera capa y perchas radiales 70×30 mm", cantidad: 80, unidad: "m lineales", rubro: "madera" },
    cin: { nombre: "Doble cinta del muro y cinta del alero 20×10 mm", cantidad: 100, unidad: "m lineales", rubro: "madera" },
    ani: { nombre: "Anillo periférico de arriba, dos capas coladas", cantidad: 47, unidad: "m lineales", rubro: "madera" },
    tor: { nombre: "Tornillo de carpintería 6 × 90 mm", cantidad: 70, unidad: "u", rubro: "fijaciones" },
    esc: { nombre: "Escuadra metálica 50 × 50 mm", cantidad: 63, unidad: "u", rubro: "fijaciones" } } };
  const Lb = [{ k: "perchas", g: "techo", n: 36, largo: 3.5, u: "pz" }, { k: "triangulos", g: "techo", n: 8, ml: 60, u: "u" }, { k: "radiales", g: "techo", n: 8, largo: 2.7, u: "pz" },
    { k: "cinta", g: "techo", n: 2, ml: 44, u: "pz" }, { k: "cinta_alero", g: "techo", n: 2, ml: 50, u: "pz" }, { k: "anillo", g: "muro", n: 2, ml: 42, u: "capas" }, { k: "escuadras", g: "herrajes", n: 63, u: "u" }];
  const Lv = [{ k: "perchas", g: "techo", n: 63, largo: 3, u: "pz" }, { k: "cinta_alero", g: "techo", n: 2, ml: 50, u: "pz" },
    { k: "anillo_cintas", g: "muro", n: 3, ml: 63, u: "vueltas", sec: [40, 10] }, { k: "anillo_listones", g: "muro", n: 12, largo: 6.1, u: "pz", sec: [40, 10] },
    { k: "bulones_anillo", g: "herrajes", n: 63, u: "u", txt: "M8 × 100 mm" }, { k: "escuadras", g: "herrajes", n: 126, u: "u" }];
  const r = obraDeVariante(base, Lb, Lv, N), M = r.materiales;
  ok("salen los materiales cuyas piezas la variante no lleva (triángulos y radiales, el anillo colado)", !M.tri && !M.ani && r.salen.length === 2);
  ok("las perchas se ajustan en proporción (36 × 3,5 → 63 × 3) y su referencia también", Math.abs(M.per.cantidad - 137 * 189 / 126) < 0.06 && M.per.ref.total === 1500 && /ajustada/.test(M.per.especificacion));
  ok("un material de dos piezas baja si una no va (doble cinta + cinta del alero → sólo alero)", Math.abs(M.cin.cantidad - 100 * 50 / 94) < 0.06);
  ok("las escuadras se duplican y se redondean hacia arriba", M.esc.cantidad === 126);
  ok("lo que no es pieza se copia igual (tornillos)", M.tor && M.tor.cantidad === 70);
  ok("entran las piezas nuevas, con su pieza y sin precio: listones (no «vueltas») y bulones", M.v_anillo_listones && M.v_anillo_listones.cantidad === 12 && /6,1 m/.test(M.v_anillo_listones.unidad)
    && M.v_bulones_anillo && M.v_bulones_anillo.pieza === "bulones_anillo" && /M8 × 100/.test(M.v_bulones_anillo.nombre) && !M.v_anillo_cintas && M.v_bulones_anillo.rubro === "fijaciones");
  ok("no se copian el proveedor elegido ni los pedidos", !("proveedor" in M.per));
}

console.log("12 · la lista sigue al cálculo (presupuestos-js-12)");
{
  const N = { perchas: "Perchas", bulones_anillo: "Bulones del anillo", u: { u: "u" } };
  const pres = { id: "o1", materiales: {
    per: { nombre: "Perchas 80×40 mm", cantidad: 100, unidad: "m lineales", rubro: "madera", ref: { total: 500, moneda: "BRL" }, especificacion: "Pino." },
    tri: { nombre: "Triángulos de la primera capa", cantidad: 60, unidad: "m lineales", rubro: "madera" },
    tor: { nombre: "Tornillo 6 × 90 mm", cantidad: 70, unidad: "u", rubro: "fijaciones" } } };
  const La = [{ k: "perchas", g: "techo", n: 36, largo: 3, u: "pz" }, { k: "triangulos", g: "techo", n: 8, ml: 60, u: "u" }];
  const Lb = [{ k: "perchas", g: "techo", n: 63, largo: 3, u: "pz" }, { k: "bulones_anillo", g: "herrajes", n: 63, u: "u", txt: "M8 × 110 mm" }];
  const cs = cambiosDeCalculo(pres, La, Lb, N, "28 nov"), por = (id) => cs.find((c) => c.id === id);
  ok("ajusta en proporción, con su referencia, y deja dicho de cuánto era", por("per").tipo === "ajusta" && por("per").nuevo.cantidad === 175 && por("per").nuevo.ref.total === 875 && /antes 100 m lineales/.test(por("per").nuevo.especificacion) && /Pino\./.test(por("per").nuevo.especificacion));
  ok("lo que ya no va queda «fuera» (no se borra)", por("tri").tipo === "sale" && /No va en el cálculo/.test(por("tri").nuevo.fuera) && por("tri").nuevo.cantidad === 60);
  ok("entra lo nuevo, con su pieza y sin precio", por("v_bulones_anillo").tipo === "entra" && por("v_bulones_anillo").nuevo.pieza === "bulones_anillo" && /M8 × 110/.test(por("v_bulones_anillo").nuevo.nombre));
  ok("la tornillería no se toca", !por("tor"));
  ok("cada cambio se cuenta en una línea", cambioEnTexto(por("per")) === "Perchas 80×40 mm: 100 → 175 m lineales" && /ya no va/.test(cambioEnTexto(por("tri"))));
  // aplicado, y de vuelta: lo que salió vuelve, y la marca de ajuste no se acumula
  const pres2 = { id: "o1", materiales: Object.fromEntries(Object.entries(pres.materiales).map(([k, m]) => [k, (por(k) || {}).nuevo || m])) };
  pres2.materiales.v_bulones_anillo = por("v_bulones_anillo").nuevo;
  ok("lo «fuera» no cuenta en la lista ni en el costo", !materialesDe(pres2).some((m) => m.id === "tri") && materialesDe(pres2).length === 3);
  const cs2 = cambiosDeCalculo(pres2, Lb, La, N, "29 nov"), por2 = (id) => cs2.find((c) => c.id === id);
  ok("si la pieza vuelve, el material vuelve", por2("tri") && por2("tri").tipo === "vuelve" && !("fuera" in por2("tri").nuevo));
  ok("volver atrás deja la cantidad de antes, con una sola marca de ajuste", por2("per").nuevo.cantidad === 100 && (por2("per").nuevo.especificacion.match(/Cantidad ajustada/g) || []).length === 1);
  ok("lo nuevo que ya no va, sale", por2("v_bulones_anillo") && por2("v_bulones_anillo").tipo === "sale");
  ok("sin cambio de medidas, sin cambios", cambiosDeCalculo(pres, La, La, N, "x").length === 0);
  ok("un material cuya pieza no estaba ni antes ni ahora no se toca (no lo sacó el cambio)", !cambiosDeCalculo({ id: "o", materiales: { sob: { nombre: "Sobrealto: limatesas del techito", cantidad: 8, unidad: "u" } } }, La, Lb, N, "x").some((c) => c.id === "sob"));
  ok("un pedido «por pedir» o descartado no traba; uno mandado sí", !pedidoHecho({ estado: "por_pedir" }) && !pedidoHecho({}) && !pedidoHecho({ estado: "descartado" }) && pedidoHecho({ estado: "pedido" }) && pedidoHecho({ estado: "cotizado" }));
}

console.log("13 · el aporte y la carga a mano (presupuestos-js-13)");
{
  const pres = { id: "o", introMail: "Les escribo de CasaYourte por una yurta octogonal en Rocha.", materiales: {
    a: { nombre: "Tirante", cantidad: 2, unidad: "u", rubro: "madera", ref: { total: 100, moneda: "UYU" } },
    b: { nombre: "Perchas usadas", cantidad: 24, unidad: "u", rubro: "madera", aporte: true, ref: { total: 300, moneda: "USD" } },
    c: { nombre: "Policarbonato", cantidad: 10, unidad: "m²", rubro: "policarbonato", opcional: "policarbonato" },
    d: { nombre: "Toono usado", cantidad: 1, unidad: "u", rubro: "madera", aporte: true } } };
  const cm = costoDeMateriales(pres, [], []);
  ok("el aporte va aparte, con su total, y no suma al costo", cm.aporte.filas.length === 2 && cm.aporte.total.USD === 300 && !cm.total.USD && cm.total.UYU === 100);
  ok("un aporte sin precio se cuenta como que falta, en el aporte", cm.aporte.faltan === 1 && !cm.faltan.some((m) => m.id === "d"));
  ok("el opcional sigue aparte", cm.opcionales.length === 1);
  // presupuestos-js-14: el aporte SUMA a lo que se cobra en materiales, por moneda y sin mezclar monedas
  ok("lo que se cobra en materiales suma el aporte, cada moneda por su lado", cm.conAporte.UYU === 100 && cm.conAporte.USD === 300 && Object.keys(cm.conAporte).length === 2);
  const pres2 = { id: "o2", materiales: { a: { nombre: "Tirante", cantidad: 2, unidad: "u", rubro: "madera", ref: { total: 100, moneda: "UYU" } },
    b: { nombre: "Lona usada", cantidad: 1, unidad: "u", rubro: "lonas", aporte: true, ref: { total: 400, moneda: "UYU" } } } };
  const r2 = resumenObra(pres2, [], []);
  ok("el resumen de la obra (Cálculos y el link del cliente) trae el total con el aporte, y las dos partes", r2.total.UYU === 500 && r2.compra.UYU === 100 && r2.aporte.UYU === 400);
  ok("en el resumen, un aporte sin precio cuenta como que falta", resumenObra(pres, [], []).faltan === 1);
  ok("el mail usa la presentación de la obra", mailDePedido(pres, { nombre: "X" }, ["a"]).cuerpo.includes("octogonal en Rocha") && !mailDePedido(pres, {}, ["a"]).cuerpo.includes("5 m de diámetro"));
  ok("sin presentación, el texto de siempre", mailDePedido({ id: "z", materiales: pres.materiales }, {}, ["a"]).cuerpo.includes("5 m de diámetro"));
  const f = materialDeForm({ nombre: " OSB 18 mm ", cantidad: "12,5", unidad: "placas", rubro: "tableros", especificacion: "1,20 × 2,40", refTotal: "17.340", refMoneda: "uyu", refFuente: "ML", clase: "costo" },
    { pieza: "osb", comentarios: [{ texto: "x" }], aporte: true, opcional: "q" });
  ok("el formulario se lee: número con coma y miles con punto, moneda en mayúscula", f.material.cantidad === 12.5 && f.material.ref.total === 17340 && f.material.ref.moneda === "UYU" && f.material.nombre === "OSB 18 mm");
  ok("conserva lo que no toca y saca la clase de antes", f.material.pieza === "osb" && f.material.comentarios.length === 1 && !("aporte" in f.material) && !("opcional" in f.material));
  ok("sin nombre o con cantidad rara, error", materialDeForm({ nombre: "" }).error && materialDeForm({ nombre: "a", cantidad: "-1" }).error && materialDeForm({ nombre: "a", cantidad: "x" }).error);
  ok("opcional sin opción, error; con opción, va", materialDeForm({ nombre: "a", clase: "opcional" }).error && materialDeForm({ nombre: "a", clase: "opcional", opcion: "poli" }).material.opcional === "poli");
  ok("aporte", materialDeForm({ nombre: "a", clase: "aporte" }).material.aporte === true && claseDe({ aporte: true }) === "aporte" && claseDe({ opcional: "x" }) === "opcional" && claseDe({}) === "costo");
  ok("rubro desconocido → otros; referencia sin total no queda", materialDeForm({ nombre: "a", rubro: "zz", refMoneda: "UYU" }).material.rubro === "otros" && !("ref" in materialDeForm({ nombre: "a", ref: 1, refMoneda: "UYU" }, { ref: { total: 5, moneda: "UYU" } }).material));
  ok("las clases son tres", CLASES.length === 3);
  ok("id nuevo sin acentos y sin pisar", idDeMaterial("Vidrio 4 mm común") === "m-vidrio-4-mm-comun" && idDeMaterial("Vidrio 4 mm común", ["m-vidrio-4-mm-comun"]) === "m-vidrio-4-mm-comun-2");
  const en = leerEnlaces("Croquis del piso | https://claude.ai/artifact/abc\nhttp://inseguro.com\nhttps://solo.com/x\n  \njavascript:alert(1)");
  ok("enlaces: título | https, sin http ni javascript", en.length === 2 && en[0].titulo === "Croquis del piso" && en[1].url === "https://solo.com/x" && en[1].titulo === "solo.com/x");
  ok("enlaces de ida y vuelta", leerEnlaces(enlacesEnTexto(en)).length === 2 && enlacesEnTexto(null) === "");
  const h = leer("presupuestos.html");
  ok("la página edita materiales, la obra y crea pedidos", /id="v-mat"/.test(h) && /data-editar-mat/.test(h) && /id="v-editobra"/.test(h) && /id="v-nuevoped"/.test(h) && /pd-asunto/.test(h));
  ok("la página muestra el aporte y los enlaces", /cm\.aporte/.test(h) && /o-enlaces/.test(h));
}

console.log(`\n${bien} pasadas, ${mal} fallidas`);
process.exit(mal ? 1 : 0);
