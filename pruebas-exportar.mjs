// pruebas-exportar.mjs — proyecto-export.js (sin npm ni navegador). Datos inventados: acá no se sube ningún dato real.
import * as X from "./proyecto-export.js";
let bien = 0, mal = 0;
const ok = (c, m) => { if (c) bien++; else { mal++; console.log("  MAL:", m); } };
const igual = (a, b, m) => ok(JSON.stringify(a) === JSON.stringify(b), `${m}: ${JSON.stringify(a)} ≠ ${JSON.stringify(b)}`);

const calculo = { id: "calc-1", nombre: "Yurta de prueba ñandú", forma: "octogono", datos: { st: 0.6 }, variantes: { v2: { nombre: "Otra", datos: { st: 0.5 } } }, vistoPor: { u: 1 } };
const obra = { id: "obra-1", calculo: "calc-1", titulo: "Obra de prueba", actualizadoISO: "2026-12-15T10:00:00.000Z",
  materiales: { a: { nombre: "Pino 2x3", rubro: "madera", cantidad: 10, unidad: "tablas", orden: 1 }, b: { nombre: "Lona usada", rubro: "lonas", cantidad: 1, unidad: "u", orden: 2, aporte: true }, c: { nombre: "Ventana", rubro: "aberturas", cantidad: 2, unidad: "u", orden: 3, opcional: "ventanas" } } };
const otra = { id: "obra-2", calculo: "otro", titulo: "De otro", materiales: { z: { nombre: "Z", rubro: "otros", cantidad: 1, unidad: "u" } } };
const ped = { id: "ped-1", presupuesto: "obra-1", proveedor: "pv-uno", items: ["a"], estado: "pedido", hilo: [], precios: {} };
const pedOtro = { id: "ped-9", presupuesto: "obra-2", proveedor: "pv-dos", items: ["z"], estado: "pedido", hilo: [], precios: {} };
const provs = [{ id: "pv-uno", nombre: "Uno", mail: "a@b.com", rubros: ["madera"] }, { id: "pv-dos", nombre: "Dos" }];
const AHORA = "2026-12-15T12:00:00.000Z";

// ── el zip
{
  const a = { "x.txt": "hola ñ", "d/y.json": '{"a":1}' };
  const z = X.zip(a), v = X.desZip(z);
  igual(v, a, "el zip vuelve igual (UTF-8 y subcarpetas)");
  ok(z[0] === 0x50 && z[1] === 0x4b, "empieza con PK");
  const roto = z.slice(); roto[40] ^= 255; let cae = false; try { X.desZip(roto); } catch { cae = true; } ok(cae, "un byte cambiado se nota (CRC)");
}

// ── el paquete
const P = X.armarPaquete({ calculo, obras: [obra], pedidos: [ped, pedOtro], proveedores: provs, carpeta: { c: 1 }, panel: "calculo-57", ahora: AHORA, quien: "yo" });
const pj = JSON.parse(P.archivos["proyecto.json"]);
ok(Object.keys(P.archivos).sort().join() === "LEEME-GUIA.md,diseno/parametros-y-piezas.json,esquema-de-operaciones.json,intervencion-ejemplo.json,proyecto.json", "los cinco archivos");
ok(P.nombre === "casayourte-yurta-de-prueba-nandu-2026-12-15.zip", "nombre del archivo: " + P.nombre);
ok(pj.pedidos.length === 1 && pj.pedidos[0].id === "ped-1", "sólo los pedidos de las obras del proyecto");
ok(pj.proveedores.length === 1 && pj.proveedores[0].id === "pv-uno", "sólo los proveedores de esos pedidos");
ok(!("vistoPor" in pj.calculo), "no lleva el «visto por»");
ok(pj.carpeta && pj.carpeta.c === 1, "lleva la carpeta del cliente");
ok(pj.manifiesto.formato === X.FORMATO_PAQUETE && pj.manifiesto.obras[0].materiales === 3, "manifiesto");
const g = P.archivos["LEEME-GUIA.md"];
for (const s of ["obra-1", "ped-1", "pv-uno", "`a`", "casayourte-intervencion-1", "UYU, USD y BRL", "no va a un repositorio", "pedido.precio"]) ok(g.includes(s), "la guía menciona " + s);
ok(g.includes("[aporte]") && g.includes("[opcional: ventanas]"), "la guía marca aporte y opcional");
ok(!/api[_-]?key|password|contraseña:|secret\s*[:=]/i.test(Object.values(P.archivos).join("\n").replace(/Ninguna contraseña ni clave/g, "")), "ni una clave en el paquete");
const dis = JSON.parse(P.archivos["diseno/parametros-y-piezas.json"]);
ok(dis.parametros.st === 0.6 && dis.variantes.v2 && dis.piezas[0].rubros.madera, "diseño: parámetros, variantes y piezas");
const ej = JSON.parse(P.archivos["intervencion-ejemplo.json"]);
ok(ej.formato === X.FORMATO_INTERVENCION && ej.proyecto === "calc-1", "el ejemplo tiene la forma");
const est = { calculo, obras: [obra], pedidos: [ped], proveedores: provs };

// ── leer la respuesta
{
  const r = X.extraerJSON('Listo, mirá:\n```json\n{"a":1}\n```\nchau');
  ok(r.objeto && r.objeto.a === 1, "saca el bloque json de la prosa");
  ok(X.extraerJSON("sin nada").error, "sin json, error claro");
  ok(X.extraerJSON('{"a": 2}').objeto.a === 2, "sin cerco, un json pelado");
  ok(X.extraerJSON("x".repeat(X.MAX_BYTES + 1)).error, "demasiado largo");
  const base = { formato: X.FORMATO_INTERVENCION, proyecto: "calc-1", exportadoISO: "2026-12-15T09:00:00.000Z", operaciones: [{ op: "nota", texto: "hola" }] };
  const l = X.leerIntervencion(JSON.stringify(base), est);
  ok(l.ok && l.ops.length === 1, "una intervención válida");
  ok(l.avisos.some((a) => a.includes("cambió después")), "avisa si la obra cambió después de la copia");
  ok(!X.leerIntervencion(JSON.stringify({ ...base, proyecto: "otro" }), est).ok, "de otro proyecto no pasa");
  ok(!X.leerIntervencion(JSON.stringify({ ...base, formato: "x" }), est).ok, "otro formato no pasa");
  ok(!X.leerIntervencion(JSON.stringify({ ...base, operaciones: [] }), est).ok, "sin operaciones no pasa");
  ok(!X.leerIntervencion(JSON.stringify({ ...base, operaciones: Array(X.MAX_OPS + 1).fill({ op: "nota", texto: "x" }) }), est).ok, "demasiadas operaciones");
}

// ── planear
const pl = (ops) => X.planear(ops, est, { ahora: AHORA, quien: "yo" });
{
  const r = pl([
    { op: "pedido.precio", pedido: "ped-1", item: "a", precio: { precio: "1.234,5", moneda: "uyu", unidad: "tabla", iva: "incluido", en: "2026-12-15" } },
    { op: "pedido.precio", pedido: "ped-1", item: "a", precio: { precio: 0, moneda: "UYU" } },
    { op: "pedido.precio", pedido: "ped-1", item: "zz", precio: { precio: 5, moneda: "UYU" } },
    { op: "pedido.precio", pedido: "ped-9", item: "z", precio: { precio: 5, moneda: "UYU" } },
    { op: "pedido.precio", pedido: "ped-1", item: "a", precio: { precio: 5, moneda: "EUR" } },
    { op: "pedido.hilo", pedido: "ped-1", entrada: { quien: "proveedor", texto: "Contestó" } },
    { op: "pedido.hilo", pedido: "ped-1", entrada: { quien: "otro", texto: "x" } },
    { op: "pedido.estado", pedido: "ped-1", estado: "descartado" },
    { op: "pedido.estado", pedido: "ped-1", estado: "borrado" },
    { op: "borrar.todo" },
    { op: "obra.campos", obra: "obra-2", campos: { titulo: "x" } },
    { op: "obra.campos", obra: "obra-1", campos: { precio_total: 1 } },
  ]);
  const p = r.plan;
  ok(p[0].ok && p[0].escrituras[0].campos["precios.a"].precio === 1234.5 && p[0].escrituras[0].campos["precios.a"].moneda === "UYU", "precio con coma y minúscula se normaliza");
  ok(p[0].escrituras[0].campos.estado === "cotizado", "un precio pasa el pedido a cotizado");
  ok(!p[1].ok && !p[2].ok && !p[3].ok && !p[4].ok, "precio 0, material ajeno, pedido de otro proyecto y moneda rara fallan");
  ok(p[5].ok && p[5].escrituras[0].campos.hilo.length === 1 && p[5].escrituras[0].campos.estado === "cotizado", "hilo: suma una línea (en memoria ya estaba cotizado, no retrocede)");
  ok(!p[6].ok, "quien raro falla");
  ok(p[7].ok && p[7].riesgo === "medio", "descartar es riesgo medio");
  ok(!p[8].ok && !p[9].ok && !p[10].ok && !p[11].ok, "estado raro, operación inexistente, obra ajena y campo no permitido fallan");
  ok(p.every((x) => x.escrituras.every((e) => ["presupuestos", "presupuesto_pedidos", "proveedores"].includes(e.col))), "sólo se escribe en las tres colecciones");
  ok(est.pedidos[0].precios && Object.keys(est.pedidos[0].precios).length === 0, "el estado original no se tocó");
}
{
  const r = pl([
    { op: "material.set", obra: "obra-1", id: "n1", material: { nombre: "Tyvek rollo", rubro: "membranas", cantidad: 2, unidad: "rollos", clase: "costo", ref: { total: 9500, moneda: "UYU", fuente: "ML" } } },
    { op: "material.set", obra: "obra-1", id: "a", material: { nombre: "Pino 2x3", rubro: "madera", cantidad: 12, unidad: "tablas" } },
    { op: "material.set", obra: "obra-1", id: "mal id", material: { nombre: "x" } },
    { op: "material.set", obra: "obra-1", id: "n2", material: { nombre: "x", rubro: "inventado", cantidad: 1 } },
    { op: "material.set", obra: "obra-1", id: "n3", material: { nombre: "Opc", cantidad: 1, clase: "opcional" } },
    { op: "material.fuera", obra: "obra-1", id: "b", fuera: true },
    { op: "material.fuera", obra: "obra-1", id: "no" },
  ]).plan;
  ok(r[0].ok && r[0].escrituras[0].campos["materiales.n1"].orden === 4 && r[0].escrituras[0].campos["materiales.n1"].ref.total === 9500, "material nuevo: orden siguiente y ref");
  ok(r[1].ok && r[1].riesgo === "medio" && r[1].escrituras[0].campos["materiales.a"].cantidad === 12 && r[1].escrituras[0].campos["materiales.a"].orden === 1, "material existente: cambia la cantidad y conserva el orden");
  ok(!r[2].ok && !r[3].ok && !r[4].ok, "id malo, rubro inexistente y opcional sin nombre fallan");
  ok(r[5].ok && r[5].escrituras[0].campos["materiales.b.fuera"] === true, "fuera no borra");
  ok(!r[6].ok, "fuera de un material inexistente falla");
}
{
  const r = pl([
    { op: "obra.estimativo", obra: "obra-1", estimativo: { id: "e1", titulo: "T", renglones: [{ nombre: "x", moneda: "UYU", sin_iva: 100 }, { nombre: "y", moneda: "USD", sin_iva: 5, con_iva: 6 }], total: { UYU: { sin_iva: 100 }, USD: { sin_iva: 5, con_iva: 6 } }, pendiente: ["algo"] } },
    { op: "obra.estimativo", obra: "obra-1", estimativo: { id: "e1", renglones: [{ nombre: "x", moneda: "EUR", sin_iva: 1 }] } },
    { op: "obra.estimativo", obra: "obra-1", estimativo: { id: "e1", titulo: "T2", renglones: [{ nombre: "x", moneda: "UYU", sin_iva: 1 }] } },
    { op: "obra.campos", obra: "obra-1", campos: { titulo: "Nuevo", enlaces: [{ titulo: "Plano", url: "https://a.b/c" }, { titulo: "malo", url: "javascript:1" }] } },
    { op: "proveedor.set", proveedor: { nombre: "Maderas Ñu", whatsapp: "+598 1", rubros: ["madera", "xx"] } },
    { op: "proveedor.set", id: "pv-uno", proveedor: { nombre: "Uno", mail: "" , nota: "ok" } },
    { op: "pedido.crear", obra: "obra-1", proveedor: "pv-uno", items: ["a", "zz"] },
    { op: "pedido.crear", obra: "obra-1", proveedor: "pv-noexiste", items: ["a"] },
    { op: "pedido.crear", obra: "obra-1", proveedor: "pv-uno", items: ["zz"] },
    { op: "nota", texto: "  hola  " },
    { op: "nota" },
  ]);
  const p = r.plan;
  ok(p[0].ok && p[0].escrituras[0].campos.estimativos.length === 1 && p[0].escrituras[0].campos.estimativos[0].total.USD.con_iva === 6, "estimativo nuevo con totales por moneda");
  ok(!p[1].ok, "moneda inexistente en un renglón");
  ok(p[2].ok && p[2].riesgo === "medio" && p[2].escrituras[0].campos.estimativos.length === 1, "mismo id reemplaza, no duplica");
  ok(p[3].ok && p[3].escrituras[0].campos.enlaces.length === 1 && p[3].escrituras[0].campos.enlaces[0].url === "https://a.b/c", "sólo enlaces https");
  ok(p[4].ok && p[4].escrituras[0].id === "pv-maderas-nu" && p[4].escrituras[0].modo === "set" && p[4].escrituras[0].campos.rubros.join() === "madera", "proveedor nuevo: id del nombre, rubros válidos");
  ok(p[5].ok && p[5].escrituras[0].modo === "update" && !("mail" in p[5].escrituras[0].campos) && p[5].escrituras[0].campos.nota === "ok", "proveedor existente: un campo vacío no pisa el que había");
  ok(p[6].ok && p[6].escrituras[0].modo === "set" && p[6].escrituras[0].campos.items.join() === "a" && p[6].escrituras[0].campos.estado === "por_pedir" && p[6].escrituras[0].id === "ped-obra-1-pv-uno", "pedido nuevo: sólo materiales que existen, por pedir, id sin pisar");
  ok(!p[7].ok && !p[8].ok, "pedido a proveedor inexistente o sin materiales válidos");
  ok(p[9].ok && p[9].escrituras.length === 0 && p[9].detalle === "hola", "la nota no escribe nada");
  ok(!p[10].ok, "nota vacía");
  // el estado en memoria: el pedido nuevo de la operación 6 ya existe para una operación posterior
  const r2 = pl([{ op: "pedido.crear", obra: "obra-1", proveedor: "pv-uno", items: ["a"] }, { op: "pedido.crear", obra: "obra-1", proveedor: "pv-uno", items: ["a"] }, { op: "pedido.estado", pedido: "ped-obra-1-pv-uno", estado: "pedido" }]).plan;
  ok(r2[0].ok && r2[1].ok, "una operación ve lo que hizo la anterior");
}
// ninguna operación acepta borrar: no hay modo 'delete' en ningún plan
{
  const todos = pl([{ op: "nota", texto: "x" }, { op: "material.fuera", obra: "obra-1", id: "a" }, { op: "pedido.estado", pedido: "ped-1", estado: "descartado" }]).plan;
  ok(todos.every((x) => x.escrituras.every((e) => e.modo === "update" || e.modo === "set")), "nunca borra");
}
console.log(`${bien} bien · ${mal} mal`);
process.exit(mal ? 1 : 0);
