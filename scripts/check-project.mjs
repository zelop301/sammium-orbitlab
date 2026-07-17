import { access, readFile, readdir } from "node:fs/promises";
import { spawnSync } from "node:child_process";
import { dirname, extname, join, relative, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const required = [
  "index.html",
  "styles.css",
  "package.json",
  "vendor/three.module.min.js",
  "vendor/THREE-LICENSE.txt",
  "src/main.js",
  "src/App.js",
  "src/rendering/Renderer.js",
  "src/rendering/ProceduralTextureFactory.js",
  "src/simulation/SolarSystem.js",
  "src/simulation/Spacecraft.js",
  "src/ui/UIController.js",
];

for (const item of required) {
  await access(join(root, item));
}

const sourceFiles = [];
async function walk(directory) {
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) await walk(path);
    else if ([".js", ".mjs"].includes(extname(entry.name))) sourceFiles.push(path);
  }
}
await walk(join(root, "src"));
await walk(join(root, "scripts"));

for (const file of sourceFiles) {
  const syntax = spawnSync(process.execPath, ["--check", file], {
    encoding: "utf8",
  });
  if (syntax.status !== 0) {
    throw new Error(`JavaScript syntax failed for ${relative(root, file)}:\n${syntax.stderr}`);
  }
}

const importPattern = /(?:import|export)\s+(?:[^"']*?\s+from\s+)?["']([^"']+)["']/g;
for (const file of sourceFiles.filter((path) => path.startsWith(join(root, "src")))) {
  const source = await readFile(file, "utf8");
  for (const match of source.matchAll(importPattern)) {
    const specifier = match[1];
    if (specifier === "three") continue;
    if (!specifier.startsWith(".")) continue;
    const target = resolve(dirname(file), specifier);
    await access(target);
  }
}

const html = await readFile(join(root, "index.html"), "utf8");
if (!html.includes('"three": "./vendor/three.module.min.js"')) {
  throw new Error("The HTML import map is not mapped to the local Three.js vendor module.");
}

const htmlIds = new Set(
  [...html.matchAll(/\bid=["']([^"']+)["']/g)].map((match) => match[1]),
);
const domIds = new Set();
for (const file of sourceFiles) {
  const source = await readFile(file, "utf8");
  for (const pattern of [
    /document\.getElementById\(["']([^"']+)["']/g,
    /byId\(["']([^"']+)["']/g,
  ]) {
    for (const match of source.matchAll(pattern)) domIds.add(match[1]);
  }
}
const missingDomIds = [...domIds].filter((id) => !htmlIds.has(id));
if (missingDomIds.length) {
  throw new Error(`Missing HTML elements: ${missingDomIds.join(", ")}`);
}

const [{ EventBus }, { SolarSystem }, { Spacecraft }] = await Promise.all([
  import(pathToFileURL(join(root, "src/core/EventBus.js"))),
  import(pathToFileURL(join(root, "src/simulation/SolarSystem.js"))),
  import(pathToFileURL(join(root, "src/simulation/Spacecraft.js"))),
]);

const solarSystem = new SolarSystem();
for (const body of solarSystem.planets) {
  const position = solarSystem.getBodyPosition(body);
  if (![position.x, position.y, position.z, position.orbitalRadius].every(Number.isFinite)) {
    throw new Error(`Non-finite orbital position for ${body.name}.`);
  }
  if (solarSystem.getOrbitPoints(body, 32).length !== 32) {
    throw new Error(`Orbit sampling failed for ${body.name}.`);
  }
}
if (Math.abs(solarSystem.getBodyPosition("Mercury").z) < 0.0001) {
  throw new Error("Orbital inclination smoke test did not produce vertical displacement.");
}

const gravity = solarSystem.calculateGravity({ x: 210, y: 20, z: 8 });
if (![gravity.x, gravity.y, gravity.z].every(Number.isFinite)) {
  throw new Error("3D gravity calculation returned a non-finite value.");
}

const eventBus = new EventBus();
const spacecraft = new Spacecraft(eventBus);
solarSystem.setGravityEnabled(false);
spacecraft.spawnNearEarth(solarSystem);
const startZ = spacecraft.z;
const startFuel = spacecraft.fuel;
spacecraft.update(
  1,
  {
    left: false,
    right: false,
    thrust: false,
    reverse: false,
    boost: false,
    ascend: true,
    descend: false,
    scan: false,
  },
  solarSystem,
);
if (!(spacecraft.z > startZ && spacecraft.vz > 0)) {
  throw new Error("Vertical spacecraft thrust smoke test failed.");
}
if (!(spacecraft.fuel < startFuel)) {
  throw new Error("Vertical thrust did not consume fuel.");
}

console.log(
  `OrbitLab 4.0 checks passed: ${sourceFiles.length} modules, ${required.length} required assets, ${domIds.size} DOM contracts, 3D orbits, gravity, and vertical flight.`,
);
