/* ═══════════════════════════════════════════════════════════
   PRUEBAS · la carpeta del cliente y la yurta octogonal (carpeta-1, calculo-53, cliente-1, 13-dic-2026)

       node pruebas-carpeta.mjs

   Sin npm ni navegador. Lo que importa: las formas de la carpeta (acuerdos, documentos, pagos) validan lo que se
   escribe a mano; los pagos nunca suman monedas distintas; el documento del acuerdo sale escapado y con lo acordado,
   lo abierto, lo compartido y los pagos; la regla de `carpetas/` deja al cliente leer DE A UNA con mail confirmado;
   el agente sólo CREA en `calculos/`; y la hoja del octógono (repo público) no lleva precios, proveedores ni nombres.
   ═══════════════════════════════════════════════════════════ */
import assert from "node:assert/strict";
import fs from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import * as C from "./carpeta.js";

const raiz = dirname(fileURLToPath(import.meta.url));
const leer = (f) => fs.readFileSync(join(raiz, f), "utf8");
let ok = 0, mal = 0;
const prueba = (n, f) => { try { f(); ok++; console.log("  ✓ " + n); } catch (e) { mal++; console.log("  ✗ " + n + "\n      " + e.message); } };

prueba("mails: minúsculas, válidos, sin repetir, hasta cinco", () => {
  assert.deepEqual(C.leerMails("Ana@X.com, ana@x.com; malo b@y.uy"), ["ana@x.com", "b@y.uy"]);
  assert.equal(C.leerMails("a@a.a b@b.b c@c.c d@d.d e@e.e f@f.f").length, 5);
});
prueba("importe a mano: coma decimal y punto de miles", () => {
  assert.equal(C.leerImporte("1.250,50"), 1250.5);
  assert.equal(C.leerImporte("1250.5"), 1250.5);
  assert.equal(C.leerImporte("12.000"), 12000);
  assert.equal(C.leerImporte("0"), null);
  assert.equal(C.leerImporte("abc"), null);
});
prueba("acuerdo: pide tema o texto; fecha mala = hoy; estado desconocido = acordado; conserva el id", () => {
  assert.equal(C.acuerdoDeForm({}).ok, false);
  const r = C.acuerdoDeForm({ tema: "Piso", texto: "OSB 18", fecha: "x", estado: "raro" });
  assert.ok(r.ok); assert.equal(r.valor.estado, "acordado"); assert.match(r.valor.fecha, /^\d{4}-\d{2}-\d{2}$/);
  const r2 = C.acuerdoDeForm({ tema: "Piso", estado: "en_discusion" }, r.valor);
  assert.equal(r2.valor.id, r.valor.id); assert.equal(r2.valor.estado, "en_discusion");
});
prueba("documento: enlace sólo https; texto obligatorio si es texto; cambiar de tipo limpia lo otro", () => {
  assert.equal(C.documentoDeForm({ titulo: "x", tipo: "link", url: "http://a.b" }).ok, false);
  assert.equal(C.documentoDeForm({ titulo: "x", tipo: "texto" }).ok, false);
  assert.equal(C.documentoDeForm({ tipo: "link", url: "https://a.b" }).ok, false);
  const l = C.documentoDeForm({ titulo: "Plano", tipo: "link", url: "https://a.b/c" }).valor;
  const t = C.documentoDeForm({ titulo: "Plano", tipo: "texto", texto: "hola" }, l).valor;
  assert.equal(t.url, undefined); assert.equal(t.texto, "hola"); assert.equal(t.id, l.id);
});
prueba("pago: concepto e importe > 0; moneda conocida; estado previsto por defecto", () => {
  assert.equal(C.pagoDeForm({ importe: "10" }).ok, false);
  assert.equal(C.pagoDeForm({ concepto: "Seña", importe: "-3" }).ok, false);
  const p = C.pagoDeForm({ concepto: "Seña", importe: "1.000,5", moneda: "XXX" }).valor;
  assert.equal(p.moneda, "USD"); assert.equal(p.estado, "previsto"); assert.equal(p.importe, 1000.5);
});
prueba("totales de pagos: por moneda, NUNCA se suman UYU y USD", () => {
  const T = C.totalesPagos([{ importe: 100, moneda: "USD", estado: "pagado" }, { importe: 5000, moneda: "UYU", estado: "pagado" },
    { importe: 50, moneda: "USD", estado: "pagado" }, { importe: 200, moneda: "USD", estado: "previsto" }]);
  assert.deepEqual(T.pagado, { USD: 150, UYU: 5000 }); assert.deepEqual(T.previsto, { USD: 200 });
  assert.match(C.totalesEnTexto(T.pagado), /US\$ 150.*\$ 5\.000/);
});
prueba("normalizar: sólo lo conocido, con límites", () => {
  const n = C.normalizar({ titulo: "t", raro: 1, mails: ["A@B.CO"], acuerdos: [null, { id: "a" }, 3] });
  assert.equal(n.raro, undefined); assert.deepEqual(n.mails, ["a@b.co"]); assert.equal(n.acuerdos.length, 1);
});
prueba("textoAHtml: títulos, listas y párrafos, escapado", () => {
  const h = C.textoAHtml("## Etapas\n\n- uno\n- <b>dos</b>\n\nUn párrafo <script>");
  assert.match(h, /<h4>Etapas<\/h4>/); assert.match(h, /<li>&lt;b&gt;dos&lt;\/b&gt;<\/li>/); assert.ok(!h.includes("<script>"));
});
prueba("el documento del acuerdo: acordado, abierto, compartido, propuesta y pagos; escapado", () => {
  const h = C.documentoAcuerdo({ titulo: "Yurta <x>", cliente: "Ana", presentacion: "Ocho lados",
    acuerdos: [{ id: "1", fecha: "2026-12-10", tema: "Piso", texto: "OSB 18", estado: "acordado" },
               { id: "2", fecha: "2026-12-11", tema: "Domo", texto: "¿policarbonato?", estado: "en_discusion" }],
    documentos: [{ id: "d", fecha: "2026-12-12", titulo: "Modalidad de trabajo", tipo: "texto", texto: "x" }],
    pagos: [{ id: "p", fecha: "2026-12-13", concepto: "Seña", importe: 1000, moneda: "USD", estado: "pagado" }] },
    { hoy: "2026-12-13", propuestaUrl: "https://casayourte.com/propuesta.html?p=abc" });
  assert.ok(h.includes("Yurta &lt;x&gt;")); assert.ok(!h.includes("<x>"));
  for (const s of ["El proyecto", "Lo acordado", "En discusión y por definir", "Lo que se compartió", "Pagos", "Modalidad de trabajo", "propuesta.html?p=abc", "US$ 1.000"])
    assert.ok(h.includes(s), s);
  assert.ok(h.indexOf("Piso") < h.indexOf("Domo"));
});
prueba("REGLAS.txt v15: carpetas de a una, mail CONFIRMADO y anotado; el agente sólo CREA en calculos", () => {
  const r = leer("REGLAS.txt");
  const car = r.slice(r.indexOf("match /carpetas/{id}"), r.indexOf("}", r.indexOf("allow get", r.indexOf("match /carpetas/{id}"))));
  assert.match(car, /allow get: if request\.auth != null\s+&& request\.auth\.token\.email_verified == true/);
  assert.match(car, /request\.auth\.token\.email\.lower\(\) in resource\.data\.mails/);
  assert.ok(!/allow (read|list)[^;]*email/.test(car), "el cliente no lista");
  const cal = r.slice(r.indexOf("match /calculos/{id}"), r.indexOf("match /carpetas/{id}"));
  assert.match(cal, /allow create: if esAgente\(\)/); assert.ok(!/esAgente\(\)[^;]*\b(update|read|delete)\b/.test(cal.replace(/\/\/.*$/gm, "")));
  assert.match(cal, /creadoPor == 'Claude'/); assert.match(cal, /autorizado\.size\(\) > 0/);
  assert.match(r, /allow read: if esAgente\(\) && !\(coleccion in \['calculos', 'invitaciones', 'avisos_contacto'\]\)/);
  assert.match(r, /_reglas\/\{v\} \{ allow get: if v == "v15-/);
});
prueba("cliente.html: sólo lee (get de UNA carpeta), pide el mail confirmado y no escribe en la base", () => {
  const h = leer("cliente.html");
  assert.match(h, /getDoc\(doc\(db, "carpetas", id\)\)/);
  assert.match(h, /emailVerified/); assert.match(h, /sendEmailVerification/);
  assert.ok(!/setDoc|updateDoc|addDoc|deleteDoc|getDocs/.test(h));
  assert.match(h, /noindex/);
  assert.match(leer("firebase-init.js"), /sendEmailVerification } = modAuth/);
});
prueba("calculo.html: pestaña Carpeta, rama del octógono y el link del cliente lleva forma: octogono", () => {
  const h = leer("calculo.html");
  assert.match(h, /\["carpeta","Carpeta"\]/); assert.match(h, /setDoc\(doc\(db, "carpetas", proy\.id\)/);
  assert.match(h, /forma: "octogono", \.\.\.conClavesOct\(P\)/); assert.match(h, /if \(esOct\(\)\) \{ pintarOct\(\); return; \}/);
  assert.match(leer("propuesta.html"), /E\.datos\.forma === "octogono"\) \{ pintarOct\(t\); return; \}/);
});
prueba("la hoja del octógono (repo PÚBLICO): sin precios, proveedores, mails ni nombres de clientes", () => {
  for (const f of ["octogono.js", "octogono.html", "octogono-cliente.html"]) {
    const t = leer(f);
    for (const malo of ["PRE[", "compra(", "mails(", "Luissi", "Victory", "Norde", "Coltex", "Paraná", "Lonera", "Dodera", "Poliglass", "Patricio", "Rocha", "Mauro"])
      assert.ok(!t.includes(malo), f + ": " + malo);
  }
  const js = leer("octogono.js");
  assert.match(js, /const DEF=\{ant:0\.85,vh:1\.20,th:30/);
  const def = Object.keys(JSON.parse(js.match(/const DEF=(\{[^}]+\})/)[1].replace(/(\w+):/g, '"$1":')));
  const cal = leer("calculo.html").match(/const DEF_OCT = (\{[\s\S]*?\});/)[1].replace(/\s+/g, " ").replace(/(\w+):/g, '"$1":');
  assert.deepEqual(Object.keys(JSON.parse(cal)), def, "DEF_OCT de calculo.html = DEF de octogono.js");
});

console.log(`\n  ${ok} pasadas, ${mal} fallidas\n`);
process.exit(mal ? 1 : 0);
