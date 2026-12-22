// codigo.js — el código del cálculo se trae de la BASE, no de este repo (que es público).
// SELLO: codigo-3 (22-dic-2026: `pagina()` y las pantallas y módulos de presupuestos en la base). codigo-2 (20-dic-2026: paso 2 de la mudanza: los archivos salieron del repo; sin respaldo). codigo-1 (20-dic-2026). Pedido: «sacar toda la información técnica y de presupuesto del
// repositorio… El repositorio es solo la maqueta para esos datos»; 20-dic: «Pasa los cálculos al
// repositorio privado y coordina todo eso».
//
// El código fuente vive en el repo PRIVADO `casayourtePrivado` (fuentes/) y su herramienta
// `subir-codigo.mjs` lo sube a la base de CasaYourte:
//   codigo/{nombre}                       el equipo (activo())
//   carpetas/{id}/codigo/{nombre}         el cliente de esa carpeta (su mail confirmado)
//   entregas/{token}/codigo/{nombre}      quien tiene el link vigente (sin cuenta, por REST)
// Cada documento: { texto, sello, bytes, actualizadoISO }.
//
// Nombres: calculo-geo, calculo-3d, pieza3d (módulos ES) y octogono (script clásico).
// Los módulos se arman en blobs y se reescriben sus `import "./calculo-geo.js"` para que todos
// usen la MISMA copia. Durante la mudanza, si la base no lo tiene (reglas sin publicar, código sin
// subir), se usa el archivo del sitio (`RESPALDO`); cuando los archivos se saquen del repo, el
// respaldo falla y la página lo dice.
//
// Para las páginas en un iframe (octogono.html, octogono-cliente.html): la página que las contiene
// publica `window.CY_traerCodigo(nombre) → Promise<texto>`; el iframe (mismo origen) la usa.

export const NOMBRES = ["calculo-geo", "calculo-3d", "pieza3d", "octogono", "calculo-pagina", "presupuestos", "proyecto-export", "presupuestos-pagina", "carpeta", "propuesta-pagina", "obra", "fabricacion"];
// codigo-2: los cuatro archivos salieron del repo; el respaldo queda vacío (conRespaldo sólo devuelve el error).
const RESPALDO = {};
const DEPENDE = ["calculo-geo", "calculo-3d", "presupuestos", "proyecto-export", "carpeta"];   // lo que los otros importan con "./<nombre>.js"

const sinTexto = (n) => { const e = new Error("sin código: " + n); e.sinCodigo = true; return e; };

// Con el SDK (páginas con sesión): `base` es la colección, p. ej. "codigo" o "carpetas/<id>/codigo".
export function desdeSDK({ db, doc, getDoc }, base = "codigo") {
  return async (n) => {
    const s = await getDoc(doc(db, ...base.split("/"), n));
    const t = s.exists() ? s.data().texto : null;
    if (typeof t !== "string" || !t) throw sinTexto(n);
    return t;
  };
}

// Sin cuenta, por REST (propuesta.html): `base` es p. ej. "entregas/<token>/codigo".
export function desdeREST(proyecto, clave, base) {
  const raiz = "https://firestore.googleapis.com/v1/projects/" + proyecto + "/databases/(default)/documents/";
  return async (n) => {
    const r = await fetch(raiz + base.split("/").map(encodeURIComponent).join("/") + "/" + encodeURIComponent(n) + "?key=" + clave, { cache: "no-store" });
    if (!r.ok) throw sinTexto(n);
    const j = await r.json();
    const t = j && j.fields && j.fields.texto && j.fields.texto.stringValue;
    if (!t) throw sinTexto(n);
    return t;
  };
}

// Prueba una fuente y después otra (p. ej. la carpeta y, si es del equipo, codigo/).
export const primero = (...fuentes) => async (n) => {
  let err = null;
  for (const f of fuentes) { if (!f) continue; try { return await f(n); } catch (e) { err = e; } }
  throw err || sinTexto(n);
};

// El respaldo de la mudanza: el archivo del sitio, si todavía está.
export const conRespaldo = (traer) => async (n) => {
  try { return await traer(n); } catch (e) {
    if (!RESPALDO[n]) throw e;
    const r = await fetch(RESPALDO[n]).catch(() => null);
    if (!r || !r.ok) throw e;
    const t = await r.text();
    if (!t || /^\s*</.test(t)) throw e;   // una página de error no es código
    return t;
  };
};

export function cargador(traer) {
  const textos = new Map(), urls = new Map();
  const texto = (n) => { if (!textos.has(n)) textos.set(n, traer(n)); return textos.get(n); };
  const url = (n) => {
    if (!urls.has(n)) urls.set(n, (async () => {
      let t = await texto(n);
      for (const d of DEPENDE) if (d !== n && t.includes(`"./${d}.js"`)) t = t.split(`"./${d}.js"`).join(JSON.stringify(await url(d)));
      return URL.createObjectURL(new Blob([t], { type: "text/javascript" }));
    })());
    return urls.get(n);
  };
  return {
    texto,
    modulo: async (n) => import(await url(n)),
    // codigo-3 (22-dic-2026): una PANTALLA entera que vive en la base (calculo-pagina, presupuestos-pagina): sus `import "./x.js"`
    // de módulos de la base van a la misma copia que usan los demás; el resto, a direcciones absolutas del sitio.
    async pagina(n) {
      let t = await texto(n);
      for (const d of DEPENDE) if (t.includes(`"./${d}.js"`)) t = t.split(`"./${d}.js"`).join(JSON.stringify(await url(d)));
      t = t.replace(/(\bfrom\s*|\bimport\s*\(\s*)(["'])(\.\/[^"']+)\2/g, (m, a, q, p) => a + q + new URL(p, location.href).href + q);
      return import(URL.createObjectURL(new Blob([t + "\n//# sourceURL=" + n + ".js"], { type: "text/javascript" })));
    },
    // para los iframes: window.CY_traerCodigo = c.publicar()
    publicar() { window.CY_traerCodigo = texto; return texto; },
  };
}
