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
  "vendor/three.core.min.js",
  "vendor/THREE-LICENSE.txt",
  "src/main.js",
  "src/App.js",
  "src/rendering/Renderer.js",
  "src/rendering/ProceduralTextureFactory.js",
  "src/simulation/SolarSystem.js",
  "src/simulation/Spacecraft.js",
  "src/simulation/MiningSystem.js",
  "src/systems/NavigationComputer.js",
  "src/systems/FleetLink.js",
  "src/ui/UIController.js"
];

for (const item of required) await access(join(root, item));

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
  const syntax = spawnSync(process.execPath, ["--check", file], { encoding: "utf8" });
  if (syntax.status !== 0) {
    throw new Error(`JavaScript syntax failed for ${relative(root, file)}:\n${syntax.stderr}`);
  }
}

const importPattern = /(?:import|export)\s+(?:[^"']*?\s+from\s+)?["']([^"']+)["']/g;
for (const file of sourceFiles.filter((path) => path.startsWith(join(root, "src")))) {
  const source = await readFile(file, "utf8");
  for (const match of source.matchAll(importPattern)) {
    const specifier = match[1];
    if (specifier === "three" || !specifier.startsWith(".")) continue;
    await access(resolve(dirname(file), specifier));
  }
}

const html = await readFile(join(root, "index.html"), "utf8");
if (!html.includes('"three": "./vendor/three.module.min.js"')) {
  throw new Error("The import map is not mapped to the local Three.js module.");
}
const threeModule = await readFile(join(root, "vendor/three.module.min.js"), "utf8");
if (!threeModule.includes("three.core.min.js")) {
  throw new Error("The vendored Three.js module no longer references its required core module.");
}

const htmlIds = new Set([...html.matchAll(/\bid=["']([^"']+)["']/g)].map((match) => match[1]));
const domIds = new Set();
for (const file of sourceFiles) {
  const source = await readFile(file, "utf8");
  for (const pattern of [/document\.getElementById\(["']([^"']+)["']/g, /byId\(["']([^"']+)["']/g]) {
    for (const match of source.matchAll(pattern)) domIds.add(match[1]);
  }
}
const missingDomIds = [...domIds].filter((id) => !htmlIds.has(id));
if (missingDomIds.length) throw new Error(`Missing HTML elements: ${missingDomIds.join(", ")}`);

const [
  { EventBus },
  { SolarSystem },
  { Spacecraft },
  { MiningSystem },
  { NavigationComputer },
] = await Promise.all([
  import(pathToFileURL(join(root, "src/core/EventBus.js"))),
  import(pathToFileURL(join(root, "src/simulation/SolarSystem.js"))),
  import(pathToFileURL(join(root, "src/simulation/Spacecraft.js"))),
  import(pathToFileURL(join(root, "src/simulation/MiningSystem.js"))),
  import(pathToFileURL(join(root, "src/systems/NavigationComputer.js"))),
]);

const solarSystem = new SolarSystem();
for (const body of solarSystem.inspectableObjects) {
  const position = solarSystem.getBodyPosition(body);
  if (![position.x, position.y, position.z].every(Number.isFinite)) {
    throw new Error(`Non-finite position for ${body.name}.`);
  }
}
if (solarSystem.deepSpaceObjects.length < 3 || solarSystem.asteroids.length < 3) {
  throw new Error("Deep-space or named mining catalog is incomplete.");
}
if (Math.abs(solarSystem.getBodyPosition("Mercury").z) < 0.0001) {
  throw new Error("Orbital inclination smoke test failed.");
}
const blackHole = solarSystem.getObject("Astra Nox");
if (blackHole.type !== "Stellar-mass black hole" || blackHole.gravity < 1000) {
  throw new Error("Black-hole catalog smoke test failed.");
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
spacecraft.update(1, {
  left: false, right: false, thrust: false, reverse: false, boost: false,
  ascend: true, descend: false, scan: false, mine: false,
}, solarSystem);
if (!(spacecraft.z > startZ && spacecraft.vz > 0 && spacecraft.fuel < startFuel)) {
  throw new Error("Vertical flight smoke test failed.");
}

const mining = new MiningSystem(eventBus, { cargo: {} });
const asteroidPosition = solarSystem.getBodyPosition("Prospector-7");
spacecraft.x = asteroidPosition.x + 18;
spacecraft.y = asteroidPosition.y;
spacecraft.z = asteroidPosition.z;
spacecraft.vx = spacecraft.vy = spacecraft.vz = 0;
for (let index = 0; index < 24; index += 1) {
  mining.update(0.25, {
    ship: spacecraft,
    solarSystem,
    selectedName: "Prospector-7",
    controls: { mine: true },
  });
}
if (mining.getCargoTotal() <= 0) throw new Error("Asteroid mining smoke test failed.");

const navigation = new NavigationComputer(eventBus);
navigation.update(1);
if (!navigation.getState().ready) throw new Error("Jump-drive readiness smoke test failed.");

console.log(
  `OrbitLab 5.0 checks passed: ${sourceFiles.length} modules, ${required.length} required assets, ${domIds.size} DOM contracts, ${solarSystem.inspectableObjects.length} inspectable objects, 3D gravity, mining, jump drive, and deep-space catalogs.`,
);
