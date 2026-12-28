import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import { spawnSync } from "node:child_process";
import { encuadres } from "./encuadre.mjs";

const read = (file) => JSON.parse(fs.readFileSync(file, "utf8"));
const write = (file, result) =>
  fs.writeFileSync(file, JSON.stringify(result, null, 2) + "\n");

function fingerprint() {
  const hash = createHash("sha256");
  function add(file) {
    if (fs.statSync(file).isDirectory()) {
      for (const child of fs.readdirSync(file).sort()) {
        add(path.join(file, child));
      }
    } else {
      hash.update(file + "\0");
      hash.update(fs.readFileSync(file));
    }
  }
  for (const file of [
    "dist",
    "src",
    "originales",
    ".agents/skills",
    "herramientas",
    "pruebas",
    "package.json",
    "package-lock.json",
    "AGENTS.md",
    "DESIGN.md",
    "PRODUCT.md",
    "GAUNTLET.md",
  ])
    add(file);
  return hash.digest("hex");
}

function verdict(directory) {
  const errors = [];
  const pending = [];
  const require = (condition, message) => {
    if (!condition) errors.push(message);
  };
  const load = (name) => {
    try {
      return read(path.join(directory, name));
    } catch {
      pending.push("Falta un informe válido: " + name);
      return null;
    }
  };
  const build = fs.readFileSync("dist/build.txt", "utf8");
  const run = load("ejecucion.json");
  const currentHash = fingerprint();
  if (run) {
    require(run.build === build &&
      run.huella ===
        currentHash, "La evidencia pertenece a otros archivos o criterios; genera una nueva ronda.");
    for (const name of ["capturas", "chrome", "motores", "lighthouse"])
      require(run.pasos?.[name] === 0, "Ejecución incompleta o fallida: " +
        name);
  }

  const chrome = load("resultados.json");
  if (chrome) {
    require(chrome.build === build, "Compilación Chrome distinta");
    require(chrome.errors?.length === 0 &&
      chrome.tests?.length >= 517 &&
      chrome.tests.every(
        (t) => t.ok === true,
      ), "Suite Chrome incompleta o con fallos");
    for (const name of [
      "matriz completa",
      ...encuadres.map(([w, h, dpr]) => `encuadre ${w}x${h} @${dpr}`),
      "bolsa conserva diseño",
      "bolsa conserva foto",
      "bolsa abre selección correcta",
      "bolsa prepara consulta correcta",
      "migración favoritos a bolsa",
      "espaciado 390x844 100%",
      "espaciado 390x1100 100%",
      "espaciado 768x1024 200%",
      "espaciado 1024x1024 200%",
      "espaciado 1440x1024 200%",
    ]) {
      require(chrome.tests?.some(
        (t) => t.name === name && t.ok === true,
      ), "Falta el control crítico: " + name);
    }
    require(chrome.layouts?.length === 112 &&
      chrome.layouts.every(
        (t) => t.issues?.length === 0,
      ), "Matriz responsive incompleta o con fallos");
    require(chrome.axe?.length >= 13 &&
      chrome.axe.every(
        (t) => t.errors?.length === 0,
      ), "Accesibilidad automatizada incompleta o con fallos");
    require(chrome.contrasts?.length === 60 &&
      chrome.contrasts.every(
        (t) =>
          ["h1", ".lead", ".spot"].every(
            (k) =>
              Number.isFinite(t.values[k]) &&
              t.values[k] >= (k === "h1" ? 3 : 4.5),
          ) &&
          Object.entries(t.values).every(
            ([k, v]) => Number.isFinite(v) && v >= (k === "h1" ? 3 : 4.5),
          ),
      ), "Contraste de portada incompleto o insuficiente");
  }

  const motors = load("motores.json");
  if (motors) {
    require(motors.build === build &&
      motors.errors?.length === 0, "Motores con fallos o de otra compilación");
    for (const name of ["webkit", "firefox"]) {
      const engine = motors.engines?.find((e) => e.name === name);
      require(engine?.screens?.length === 18 &&
        engine.screens.every((s) => s.issues?.length === 0) &&
        new Set(engine.journeys).size === 6, "Recorrido incompleto en " + name);
      require(engine?.videos?.length === 4 &&
        ["movil", "tableta", "laptop", "escritorio"].every((format) =>
          engine.videos.some((v) => v.format === format && v.ok === true)),
        "Reproducción de video incompleta en " + name);
      require(engine?.encuadres?.length === encuadres.length &&
        encuadres.every(([width, height, dpr, profile]) => engine.encuadres.some((e) =>
          e.width === width && e.height === height && e.dpr === dpr && e.profile === profile && e.ok === true)),
        "Encuadre panorámico incompleto en " + name);
    }
  }

  const lighthouse = load("lighthouse/resumen.json");
  if (lighthouse) {
    require(lighthouse.build === build &&
      lighthouse.summary?.length ===
        6, "Lighthouse incompleto o de otra compilación");
    for (const page of ["inicio", "catalogo", "pieza"]) {
      for (const mode of ["mobile", "desktop"]) {
        const row = lighthouse.summary?.find(
          (r) => r.name === page && r.mode === mode,
        );
        require(row?.scores?.performance >= 95 &&
          row.scores.accessibility === 100 &&
          row.scores["best-practices"] === 100 &&
          row.scores.seo === 100 &&
          Number.isFinite(row.values?.lcpMs) &&
          row.values.lcpMs <= 2500 &&
          Number.isFinite(row.values?.cls) &&
          row.values.cls <= 0.1 &&
          Number.isFinite(row.values?.tbtMs) &&
          row.values.tbtMs <= 200, "Lighthouse por debajo del mínimo: " +
          page +
          " " +
          mode);
      }
    }
  }

  const visual = load("visual.json");
  let score = null;
  const screenshot = (file) =>
    typeof file === "string" &&
    path.basename(file) === file &&
    file.endsWith(".jpg") &&
    fs.existsSync(path.join(directory, file)) &&
    fs.statSync(path.join(directory, file)).size > 0;
  if (visual) {
    require(visual.build === build &&
      visual.independiente === true &&
      typeof visual.auditor === "string" &&
      visual.auditor.trim().length >
        0, "Dictamen visual sin identificación independiente o de otra compilación");
    const keys = [
      "identidad",
      "jerarquia",
      "composicion",
      "compra",
      "responsive",
      "estados",
    ];
    const scores = [];
    for (const key of keys) {
      const item = visual.criterios?.[key];
      require(Number.isInteger(item?.puntos) &&
        item.puntos >= 4 &&
        item.puntos <= 5 &&
        typeof item.observacion === "string" &&
        item.observacion.trim().length >= 20 &&
        Array.isArray(item.capturas) &&
        item.capturas.length > 0 &&
        item.capturas.every(
          screenshot,
        ), "Criterio visual insuficiente o sin evidencia: " + key);
      scores.push(item?.puntos);
    }
    score = scores.every(Number.isFinite)
      ? scores.reduce((a, b) => a + b, 0)
      : null;
    require(score !== null &&
      score >= 27, "Puntuación visual inferior a 27/30");
    require(Array.isArray(visual.hallazgos) &&
      visual.hallazgos.every(
        (h) =>
          ["P0", "P1", "P2", "P3"].includes(h.gravedad) &&
          typeof h.descripcion === "string" &&
          h.descripcion.trim().length > 0 &&
          screenshot(h.captura) &&
          ["abierto", "resuelto"].includes(h.estado) &&
          (h.gravedad === "P3" || h.estado === "resuelto"),
      ), "Existen defectos P0–P2 abiertos o hallazgos sin evidencia");
  }
  for (const file of [
    "1440-inicio.jpg",
    "1920-inicio.jpg",
    "1440-editorial.jpg",
    "1920-editorial.jpg",
    "390-inicio.jpg",
    "768-inicio.jpg",
    "1440-pagina.jpg",
    "390-catalogo.jpg",
    "390-ficha.jpg",
    "320-inicio-doble.jpg",
    "390-bolsa.jpg",
  ])
    require(screenshot(file), "Falta captura requerida: " + file);

  const state = errors.length
    ? "REQUIERE CORRECCIÓN"
    : pending.length
      ? "PENDIENTE"
      : "APROBADO";
  const result = {
    build,
    huella: currentHash,
    estado: state,
    puntosVisuales: score,
    errors,
    pending,
  };
  write(path.join(directory, "veredicto.json"), result);
  console.log(JSON.stringify(result, null, 2));
  process.exitCode = errors.length ? 1 : pending.length ? 2 : 0;
}

const reviewOnly = process.argv[2] === "--veredicto";
const requestedDirectory = process.argv[reviewOnly ? 3 : 2];
if (reviewOnly) {
  if (!requestedDirectory) throw new Error("Indica una carpeta de evidencia.");
  verdict(requestedDirectory);
} else {
  const exec = (script, args = [], env = {}) =>
    spawnSync(process.execPath, [script, ...args], {
      stdio: "inherit",
      env: { ...process.env, ...env },
    }).status ?? 1;
  if (
    exec("herramientas/fotos.mjs") !== 0 ||
    exec("herramientas/build.mjs") !== 0
  )
    throw new Error("No se pudo compilar el sitio.");
  const build = fs.readFileSync("dist/build.txt", "utf8");
  const directory =
    requestedDirectory ||
    path.join(
      "evidencia",
      build + "-" + new Date().toISOString().replace(/[:.]/g, "-"),
    );
  if (fs.existsSync(directory) && fs.readdirSync(directory).length)
    throw new Error(
      "Usa una carpeta nueva para conservar la evidencia anterior: " +
        directory,
    );
  fs.mkdirSync(directory, { recursive: true });
  const run = { build, huella: fingerprint(), pasos: {} };
  for (const [name, script, args, env] of [
    ["capturas", "pruebas/visual.mjs", [directory]],
    ["chrome", "pruebas/gauntlet.mjs", [directory]],
    [
      "motores",
      "pruebas/motores.mjs",
      [directory],
      { PLAYWRIGHT_BROWSERS_PATH: "0" },
    ],
    [
      "lighthouse",
      "pruebas/lighthouse.mjs",
      [path.join(directory, "lighthouse")],
    ],
  ]) {
    run.pasos[name] = exec(script, args, env);
    write(path.join(directory, "ejecucion.json"), run);
  }
  verdict(directory);
}
