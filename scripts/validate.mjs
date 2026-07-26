import fs from 'node:fs';
import process from 'node:process';

const html = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const app = fs.readFileSync(new URL('../src/app.js', import.meta.url), 'utf8');
const css = fs.readFileSync(new URL('../styles.css', import.meta.url), 'utf8');
const pkg = JSON.parse(fs.readFileSync(new URL('../package.json', import.meta.url), 'utf8'));
const failures = [];

const htmlIds = [...html.matchAll(/id="([^"]+)"/g)].map((match) => match[1]);
const uniqueHtmlIds = new Set(htmlIds);
const duplicateIds = htmlIds.filter((id, index) => htmlIds.indexOf(id) !== index);
if (duplicateIds.length) failures.push(`Duplicate HTML IDs: ${[...new Set(duplicateIds)].join(', ')}`);

const jsIdRefs = new Set([...app.matchAll(/\$\('#([^']+)'\)/g)].map((match) => match[1]));
const missingIds = [...jsIdRefs].filter((id) => !uniqueHtmlIds.has(id));
if (missingIds.length) failures.push(`Missing HTML IDs: ${missingIds.join(', ')}`);

const missionCount = [...app.matchAll(/number: 'MISSION \d\d'/g)].length;
if (missionCount !== 12) failures.push(`Expected 12 missions, found ${missionCount}`);

const htmlInstruments = new Set([...html.matchAll(/data-instrument="([^"]+)"/g)].map((match) => match[1]));
const campaignBlock = app.slice(app.indexOf('const CAMPAIGN'), app.indexOf('const UPGRADES'));
const missionInstruments = new Set([...campaignBlock.matchAll(/instrument: '([^']+)'/g)].map((match) => match[1]));
const missingInstruments = [...missionInstruments].filter((instrument) => !htmlInstruments.has(instrument));
if (missingInstruments.length) failures.push(`Missing instrument buttons: ${missingInstruments.join(', ')}`);
if (htmlInstruments.size !== 12) failures.push(`Expected 12 instrument controls, found ${htmlInstruments.size}`);

const crewBlock = app.slice(app.indexOf('const CREW'), app.indexOf('const SIDE_OPERATIONS'));
const crewCount = [...crewBlock.matchAll(/id: '[^']+'/g)].length;
if (crewCount !== 4) failures.push(`Expected 4 crew specialists, found ${crewCount}`);

const operationBlock = app.slice(app.indexOf('const SIDE_OPERATIONS'), app.indexOf('const CODEX_ENTRIES'));
const operationCount = [...operationBlock.matchAll(/id: '[^']+'/g)].length;
if (operationCount !== 6) failures.push(`Expected 6 side operations, found ${operationCount}`);

const upgradeBlock = app.slice(app.indexOf('const UPGRADES'), app.indexOf('const CREW'));
const upgradeCount = [...upgradeBlock.matchAll(/id: '[^']+'/g)].length;
if (upgradeCount !== 9) failures.push(`Expected 9 R&D upgrades, found ${upgradeCount}`);

for (const requirement of [
  ['PHASE 7', html, 'Phase 7 identity missing from index.html'],
  ['PATHFINDER-07', html, 'Pathfinder-07 identity missing from index.html'],
  ['version: 7', app, 'Phase 7 save schema missing'],
  ['orbitlabs-jovian-frontier-phase6', app, 'Phase 6 migration key missing'],
  ['createPhase5WorldObjects', app, 'Phase 5 world builder missing'],
  ['startGalaxyMusic', app, 'Galaxy soundtrack engine missing'],
  ['updateSingularityEffects', app, 'Singularity hazard system missing'],
  ['Phase 7', css, 'Phase 7 CSS layer missing'],
  ["'third-person'", app, 'Third-person camera mode missing'],
  ['onCameraWheel', app, 'Third-person zoom control missing'],
  ['PATHFINDER-07 THIRD-PERSON MODEL', app, 'Detailed Pathfinder model missing'],
  ['cameraRaycaster', app, 'Third-person camera collision protection missing'],
  ['autopilotTargetVelocity', app, 'Moving-target velocity matching missing'],
  ['brakingSpeed', app, 'Braking-distance autopilot control missing'],
  ['STATION KEEP', app, 'Autopilot station-keeping state missing'],
  ['chaseSpringVelocity', app, 'Damped third-person camera spring missing'],
  ['cameraAppliedShakeOffset', app, 'Non-accumulating camera shake missing'],
  ['resetCamera = options.camera', app, 'Camera shadowing fix missing'],
  ['recoverCameraRig', app, 'Automatic camera recovery missing'],
  ['network-first', fs.readFileSync(new URL('../sw.js', import.meta.url), 'utf8'), 'Network-first service-worker recovery missing'],
  ['TUTORIAL_STEPS', app, 'Interactive flight academy missing'],
  ['applyOrbitalAssist', app, 'Manual orbital assistance missing'],
  ['applyHudMode', app, 'Adaptive HUD modes missing'],
  ['updateProfiler', app, 'Performance profiler missing'],
  ['sw.js', html, 'Service worker registration missing'],
  ['updateAnomalyVisibility', app, 'Mission-aware anomaly visibility missing'],
  ['updateOrbitLineFocus', app, 'Focused orbit-line system missing'],
  ['alienRotorGroups', app, 'Segmented mothership rotors missing'],
  ['--marker-angle', css, 'Directional edge-marker styling missing'],
]) {
  if (!requirement[1].includes(requirement[0])) failures.push(requirement[2]);
}
if (pkg.version !== '7.2.0') failures.push(`Expected package version 7.2.0, found ${pkg.version}`);

if (failures.length) {
  console.error('OrbitLabs validation failed:');
  failures.forEach((failure) => console.error(`- ${failure}`));
  process.exit(1);
}

console.log('OrbitLabs Phase 7.2 Render Recovery validation passed.');
console.log(`Checked ${uniqueHtmlIds.size} HTML IDs, ${jsIdRefs.size} JavaScript references, ${missionCount} missions, ${missionInstruments.size} mission instruments, ${upgradeCount} upgrades, ${crewCount} crew specialists, and ${operationCount} side operations.`);
