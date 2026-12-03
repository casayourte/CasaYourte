/* ═══════════════════════════════════════════════════════════
   PRUEBAS · las páginas por oferta (ofertas-1, 3-dic-2026)

       node pruebas-ofertas.mjs

   Sin npm ni navegador. Lo que importa: cada oferta tiene SU página (título, descripción, canonical y h1 propios), el texto
   fijo no escribe precios (se acuerdan por proyecto), las cuatro comparten cabecera y pie, el sitemap y robots.txt las
   nombran, la portada las enlaza, cada foto que usan existe en el repo, y lo que NO pueden hacer: no llevan JavaScript
   ni tocan Firebase (son páginas fijas), no aparecen en ningún panel.
   ═══════════════════════════════════════════════════════════ */
import assert from "node:assert/strict";
import fs from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const raiz = dirname(fileURLToPath(import.meta.url));
const leer = (f) => fs.readFileSync(join(raiz, f), "utf8");
const DOM = "https://casayourte.com/";
// La MISMA lista que el <nav class="mapa"> de index.html, sitemap.xml y robots.txt.
const PAGINAS = ["yurta-habitable.html", "planos-yurta-autoconstruccion.html", "lonas-para-yurtas.html", "montaje-y-formacion-yurtas.html"];

let ok = 0, mal = 0;
const prueba = (n, f) => { try { f(); ok++; console.log("  ✓ " + n); } catch (e) { mal++; console.log("  ✗ " + n + "\n      " + e.message); } };
const meta = (h, re) => (h.match(re) || [])[1];
const htmls = Object.fromEntries(PAGINAS.map((a) => [a, leer(a)]));

prueba("cada oferta tiene su archivo con su canonical, og:url y hreflang propios", () => {
  for (const a of PAGINAS) {
    const h = htmls[a];
    assert.equal(meta(h, /<link rel="canonical" href="([^"]+)"/), DOM + a, a);
    assert.equal(meta(h, /<meta property="og:url" content="([^"]+)"/), DOM + a, a);
    assert.ok(h.includes(`hreflang="es" href="${DOM + a}"`) && h.includes(`hreflang="x-default" href="${DOM + a}"`), a + ": hreflang");
    assert.match(h, /<html lang="es">/);
  }
});

prueba("título, descripción y h1 son propios de cada página y entran en un resultado de búsqueda", () => {
  const ti = new Set(), de = new Set(), h1 = new Set();
  for (const a of PAGINAS) {
    const h = htmls[a], t = meta(h, /<title>([^<]+)<\/title>/), d = meta(h, /<meta name="description" content="([^"]+)"/);
    assert.ok(t && t.length <= 70 && /CasaYourte/.test(t), a + ": título " + (t || "").length);
    assert.ok(d && d.length >= 90 && d.length <= 175, a + ": descripción " + (d || "").length);
    assert.equal((h.match(/<h1[ >]/g) || []).length, 1, a + ": un solo h1");
    ti.add(t); de.add(d); h1.add(meta(h, /<h1>([^<]+)<\/h1>/));
  }
  assert.equal(ti.size, 4); assert.equal(de.size, 4); assert.equal(h1.size, 4);
});

prueba("el JSON-LD parsea, es un Service de CasaYourte y apunta a la misma dirección", () => {
  for (const a of PAGINAS) {
    const g = JSON.parse(meta(htmls[a], /<script type="application\/ld\+json">\s*([\s\S]*?)<\/script>/))["@graph"];
    assert.equal(g.find((x) => x["@type"] === "BreadcrumbList").itemListElement[1].item, DOM + a);
    const s = g.find((x) => x["@type"] === "Service");
    assert.equal(s.url, DOM + a); assert.equal(s.provider["@id"], DOM + "#casayourte");
    assert.ok(!("offers" in s) && !("price" in s), a + ": se acuerda por proyecto, no se declara un precio");
  }
});

prueba("el texto no escribe precios, plazos ni monedas (se acuerdan por proyecto)", () => {
  for (const a of PAGINAS) {
    const v = htmls[a].replace(/<script[\s\S]*?<\/script>/g, "").replace(/<style[\s\S]*?<\/style>/g, "").replace(/<!--[\s\S]*?-->/g, "");
    assert.ok(!/US\$|U\$S|\bUSD\b|\bUYU\b|\bEUR\b|€|\$\s?\d|\d\s?\$|\bprecio de\b|\bdías hábiles\b|\bsemanas\b/i.test(v), a + ": un precio o un plazo escrito a mano");
  }
});

prueba("las cuatro comparten cabecera, pie y estructura (salen del mismo molde)", () => {
  const pedazo = (h, re) => { const m = h.match(re); assert.ok(m, "falta " + re); return m[0]; };
  const partes = (h) => ({
    top: pedazo(h, /<div class="topbar">[\s\S]*?<\/div>/), pie: pedazo(h, /<footer class="foot wrap">[\s\S]*?<\/footer>/),
    css: meta(h, /<link rel="stylesheet" href="([^"]+)"/),
    secciones: (h.match(/<section class="[^"]*"/g) || []).join("|"),
  });
  const base = partes(htmls[PAGINAS[0]]);
  for (const a of PAGINAS.slice(1)) assert.deepEqual(partes(htmls[a]), base, a);
  assert.match(base.css, /^\.\/ofertas\.css\?v=ofertas-\d+$/);
});

prueba("cada página enlaza a las otras tres, a la portada y al álbum; las rutas propias son relativas", () => {
  for (const a of PAGINAS) {
    const h = htmls[a], cuerpo = h.split("</head>")[1];
    for (const b of PAGINAS) if (b !== a) assert.ok(cuerpo.includes(`href="./${b}"`), `${a} → ${b}`);
    assert.ok(cuerpo.includes('href="./"') && cuerpo.includes('href="./album.html"'), a + ": portada y álbum");
    assert.ok(!/href="https?:\/\/casayourte\.com/.test(cuerpo), a + ": enlaces propios absolutos en el cuerpo");
    assert.ok(/href="https:\/\/wa\.me\/59899696333\?text=/.test(cuerpo), a + ": WhatsApp con el mensaje");
  }
});

prueba("sin JavaScript, sin Firebase: son páginas fijas", () => {
  for (const a of PAGINAS) {
    const h = htmls[a].replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/g, "");
    assert.ok(!/<script/i.test(h), a + ": trae un <script>");
    assert.ok(!/gstatic\.com\/firebasejs|firebase-init|nucleo\.js/.test(h), a);
  }
});

prueba("cada foto que usan existe en el repo y tiene su texto alternativo", () => {
  for (const a of PAGINAS) {
    const imgs = [...htmls[a].matchAll(/<img src="\.\/([^"]+)" alt="([^"]*)"/g)].filter((m) => m[1].startsWith("assets/") && !/logo/.test(m[1]));
    assert.ok(imgs.length >= 2, a + ": al menos dos fotos");
    for (const [, f, alt] of imgs) { assert.ok(fs.existsSync(join(raiz, f)), a + ": no existe " + f); assert.ok(alt.length > 15, a + ": alt corto de " + f); }
  }
});

prueba("sitemap.xml las lista (con su hreflang) y robots.txt las deja pasar", () => {
  const sm = leer("sitemap.xml"), locs = [...sm.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  for (const a of PAGINAS) { assert.ok(locs.includes(DOM + a), "sitemap sin " + a); assert.ok(fs.existsSync(join(raiz, a))); }
  assert.equal(new Set(locs).size, locs.length, "una dirección repetida");
  const rb = leer("robots.txt");
  for (const a of PAGINAS) assert.ok(rb.includes("Allow: /" + a) && !rb.includes("Disallow: /" + a), "robots: " + a);
});

prueba("la portada las enlaza con la misma lista (un <nav class=\"mapa\">)", () => {
  const idx = leer("index.html"), nav = (idx.match(/<nav class="mapa[\s\S]*?<\/nav>/) || [""])[0];
  for (const a of PAGINAS) assert.ok(nav.includes(`href="./${a}"`), "la portada no enlaza " + a);
  assert.equal((nav.match(/<a /g) || []).length, PAGINAS.length);
});

prueba("el archivo suelto hipo.html no vuelve (no tiene nada que ver con el sitio)", () => {
  assert.ok(!fs.existsSync(join(raiz, "hipo.html")));
});

console.log(`\n  ${ok} pasadas, ${mal} fallidas\n`);
process.exit(mal ? 1 : 0);
