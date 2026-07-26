import * as THREE from 'three';

window.__orbitlabsModuleReady = true;

const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => [...document.querySelectorAll(selector)];
const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
const lerp = (a, b, t) => a + (b - a) * t;
const SAVE_KEY = 'orbitlabs-jovian-frontier-phase7';
const LEGACY_SAVE_KEY = 'orbitlabs-jovian-frontier-phase6';
const OLDER_SAVE_KEY = 'orbitlabs-jovian-frontier-phase5';
const ANCIENT_SAVE_KEY = 'orbitlabs-jovian-frontier-phase4';
const ORIGINAL_SAVE_KEY = 'orbitlabs-jovian-frontier-phase3';
const FOUNDING_SAVE_KEY = 'orbitlabs-jovian-frontier-phase2';

const formatTime = (seconds) => {
  const h = String(Math.floor(seconds / 3600)).padStart(2, '0');
  const m = String(Math.floor((seconds % 3600) / 60)).padStart(2, '0');
  const s = String(Math.floor(seconds % 60)).padStart(2, '0');
  return `${h}:${m}:${s}`;
};

const CAMPAIGN = [
  {
    id: 'europa',
    number: 'MISSION 01',
    title: 'EUROPA ICE SURVEY',
    target: 'europa',
    instrument: 'radar',
    scanRange: 7.8,
    deployRange: 6.7,
    reward: 2500,
    discovery: 'ICE LENS E-17',
    payload: 'E-17 CRYOPROBE',
    completionTitle: 'EUROPA DATA RECEIVED',
    completionCopy: 'The E-17 cryoprobe has returned a stable subsurface reflection consistent with a layered ice lens. The science package is now secured in the OrbitLabs discovery archive.',
    summary: 'Map Europa’s ice shell and deploy a cryoprobe into the strongest subsurface return.',
    objectives: [
      { id: 'calibration', text: 'Complete Pathfinder-07 hyperjump calibration', brief: 'Complete the intergalactic jump-core calibration and verify the science bus.' },
      { id: 'select', text: 'Select Europa as the navigation target', brief: 'Select Europa and engage the navigation computer.' },
      { id: 'approach', text: 'Enter Europa scientific survey range', brief: 'Execute a safe transfer and enter Europa survey range.' },
      { id: 'scan', text: 'Complete the ice-radar survey', brief: 'Select ICE RADAR and maintain position during the survey.' },
      { id: 'deploy', text: 'Deploy the E-17 cryoprobe', brief: 'Move inside payload range and deploy the E-17 cryoprobe.' },
      { id: 'transmit', text: 'Maintain a stable probe data link', brief: 'Remain operational until the cryoprobe transmission reaches 100%.' },
    ],
  },
  {
    id: 'io',
    number: 'MISSION 02',
    title: 'IO PLUME INTERCEPT',
    target: 'io',
    instrument: 'spectrometer',
    scanRange: 6.4,
    deployRange: 5.8,
    reward: 3200,
    discovery: 'SULFUR PLUME S-9',
    payload: 'S-9 PLUME SAMPLER',
    completionTitle: 'PLUME SAMPLE SECURED',
    completionCopy: 'The S-9 sampler has captured sulfur-rich particles from an active Io plume and transmitted a complete mass-spectrum package before radiation exposure exceeded its operating limit.',
    summary: 'Intercept an active volcanic plume above Io and recover a high-energy particle spectrum.',
    objectives: [
      { id: 'select', text: 'Select Io as the navigation target', brief: 'Select Io and prepare for a high-radiation transfer.' },
      { id: 'approach', text: 'Enter the Io plume observation corridor', brief: 'Approach Io while preserving shielding for plume operations.' },
      { id: 'scan', text: 'Resolve the plume with the spectrometer', brief: 'Select SPECTROMETER and complete the plume analysis.' },
      { id: 'deploy', text: 'Deploy the S-9 plume sampler', brief: 'Move inside deployment range and release the S-9 sampler.' },
      { id: 'transmit', text: 'Receive the particle-spectrum package', brief: 'Maintain the link until all plume-sample data is received.' },
    ],
  },
  {
    id: 'ganymede',
    number: 'MISSION 03',
    title: 'GANYMEDE RELAY RECOVERY',
    target: 'ganymede',
    instrument: 'magnetometer',
    scanRange: 7.2,
    deployRange: 5.2,
    reward: 4000,
    discovery: 'MAGNETIC SHELTER G-4',
    payload: null,
    serviceAsset: 'relay',
    completionTitle: 'RELAY NETWORK RESTORED',
    completionCopy: 'The Ganymede relay has returned to full power. Magnetometer readings confirm a temporary low-radiation service corridor suitable for future crewed operations.',
    summary: 'Diagnose a damaged Ganymede communications relay and restore the Jovian data network.',
    objectives: [
      { id: 'select', text: 'Select Ganymede as the navigation target', brief: 'Select Ganymede and establish a relay-recovery trajectory.' },
      { id: 'approach', text: 'Rendezvous with the Ganymede relay', brief: 'Approach the relay station and match its orbital velocity.' },
      { id: 'scan', text: 'Map the local magnetic interference', brief: 'Select MAGNETOMETER and diagnose the relay environment.' },
      { id: 'service', text: 'Establish the service link', brief: 'Move within service range and press R to connect Pathfinder-07.' },
      { id: 'restore', text: 'Restore relay power and communications', brief: 'Hold position while the service drones restore the relay.' },
    ],
  },
  {
    id: 'callisto-array',
    number: 'MISSION 04',
    title: 'CALLISTO DEEP-SPACE ARRAY',
    target: 'callisto',
    instrument: 'gravimeter',
    scanRange: 8.5,
    deployRange: 6.4,
    reward: 4800,
    discovery: 'CALLISTO VOID TRACK C-12',
    payload: 'C-12 ARRAY NODE',
    completionTitle: 'DEEP-SPACE ARRAY ONLINE',
    completionCopy: 'The C-12 node has joined the Callisto array. Its first synchronized gravity solution reveals a stable observation corridor beyond Jupiter’s strongest radiation environment.',
    summary: 'Calibrate Callisto’s outer-system sensor array and deploy a new gravity-reference node.',
    objectives: [
      { id: 'select', text: 'Select Callisto as the navigation target', brief: 'Select Callisto and prepare for an outer-system transfer.' },
      { id: 'approach', text: 'Enter the Callisto calibration corridor', brief: 'Approach Callisto and stabilize inside the array corridor.' },
      { id: 'scan', text: 'Complete the gravity-reference survey', brief: 'Select GRAVIMETER and resolve the local gravity field.' },
      { id: 'deploy', text: 'Deploy the C-12 array node', brief: 'Move inside deployment range and release the C-12 node.' },
      { id: 'transmit', text: 'Synchronize the deep-space array', brief: 'Maintain the link until node synchronization reaches 100%.' },
    ],
  },
  {
    id: 'jupiter-storm',
    number: 'MISSION 05',
    title: 'JUPITER STORM DESCENT',
    target: 'jupiter',
    instrument: 'atmoscan',
    scanRange: 14.6,
    deployRange: 12.9,
    reward: 6000,
    discovery: 'RED SPOT PRESSURE WAVE A-3',
    payload: 'A-3 STORM SKIMMER',
    completionTitle: 'STORM TELEMETRY RECOVERED',
    completionCopy: 'The A-3 skimmer survived the upper cloud deck long enough to transmit a complete pressure-wave profile from the Great Red Spot approach corridor.',
    summary: 'Approach Jupiter’s upper atmosphere, map a storm corridor, and deploy a disposable atmospheric skimmer.',
    objectives: [
      { id: 'select', text: 'Select Jupiter as the navigation target', brief: 'Select Jupiter and configure Pathfinder-07 for atmospheric operations.' },
      { id: 'approach', text: 'Hold the upper-atmosphere survey corridor', brief: 'Approach Jupiter without crossing the atmospheric safety boundary.' },
      { id: 'scan', text: 'Map the Great Red Spot pressure field', brief: 'Select ATMOSCAN and maintain the storm observation corridor.' },
      { id: 'deploy', text: 'Deploy the A-3 storm skimmer', brief: 'Move inside deployment range and release the A-3 skimmer.' },
      { id: 'transmit', text: 'Receive atmospheric telemetry', brief: 'Preserve the Jovian link until the skimmer transmission completes.' },
    ],
  },
  {
    id: 'europa-abyss',
    number: 'MISSION 06',
    title: 'EUROPA ABYSSAL ECHO',
    target: 'europa',
    instrument: 'biosonar',
    scanRange: 7.4,
    deployRange: 6.4,
    reward: 8000,
    discovery: 'EUROPA ABYSSAL ECHO N-7',
    payload: 'N-7 HYDRODRONE',
    completionTitle: 'ABYSSAL SIGNAL CLASSIFIED',
    completionCopy: 'The N-7 hydrodrone has classified the repeating subsurface echo as a complex interaction between brine channels, tidal stress, and an unresolved mobile reflector.',
    summary: 'Return to Europa with an upgraded biosonar package and investigate the campaign’s deepest subsurface anomaly.',
    objectives: [
      { id: 'select', text: 'Return to Europa', brief: 'Select Europa and configure the deep-ocean communications package.' },
      { id: 'approach', text: 'Enter the abyssal relay corridor', brief: 'Establish a stable orbit above the N-7 deployment zone.' },
      { id: 'scan', text: 'Resolve the abyssal echo with biosonar', brief: 'Select BIOSONAR and isolate the repeating subsurface reflection.' },
      { id: 'deploy', text: 'Deploy the N-7 hydrodrone', brief: 'Move inside deployment range and release the N-7 hydrodrone.' },
      { id: 'transmit', text: 'Recover the abyssal data package', brief: 'Maintain maximum link quality until all hydrodrone data is received.' },
    ],
  },

  {
    id: 'ganymede-outpost',
    number: 'MISSION 07',
    title: 'GANYMEDE OUTPOST AWAKENING',
    target: 'ganymede',
    instrument: 'thermograph',
    scanRange: 7.7,
    deployRange: 5.9,
    reward: 9200,
    discovery: 'AURORA OUTPOST THERMAL GRID O-4',
    payload: null,
    serviceAsset: 'outpost',
    completionTitle: 'AURORA OUTPOST ONLINE',
    completionCopy: 'Pathfinder-07 has restored the Aurora outpost thermal grid, habitat rotation, and shielded command core. Ganymede can now support sustained Jovian operations.',
    summary: 'Survey and reactivate the dormant Aurora crew outpost in Ganymede orbit.',
    objectives: [
      { id: 'select', text: 'Select Ganymede as the navigation target', brief: 'Return to Ganymede and locate the dormant Aurora outpost.' },
      { id: 'approach', text: 'Enter the Aurora outpost corridor', brief: 'Approach Ganymede and stabilize beside the outpost.' },
      { id: 'scan', text: 'Map the outpost thermal network', brief: 'Select THERMOGRAPH and identify the failed thermal junctions.' },
      { id: 'service', text: 'Establish the command-service link', brief: 'Move within service range and connect Pathfinder-07 to Aurora.' },
      { id: 'restore', text: 'Reactivate the Aurora outpost', brief: 'Hold formation while repair drones restore the habitat systems.' },
    ],
  },
  {
    id: 'io-rescue',
    number: 'MISSION 08',
    title: 'IO RESCUE CORRIDOR',
    target: 'io',
    instrument: 'lidar',
    scanRange: 7.1,
    deployRange: 6.2,
    reward: 11000,
    discovery: 'IO SURVIVAL CAPSULE R-4',
    payload: 'R-4 RESCUE TUG',
    completionTitle: 'RESCUE CAPSULE RECOVERED',
    completionCopy: 'The R-4 autonomous tug has recovered the disabled survey capsule and transferred its crew telemetry through the high-radiation corridor. All emergency beacons are accounted for.',
    summary: 'Locate a disabled survey capsule above Io and guide an autonomous rescue tug through the plume field.',
    objectives: [
      { id: 'select', text: 'Select Io as the navigation target', brief: 'Select Io and configure Pathfinder-07 for rescue operations.' },
      { id: 'approach', text: 'Enter the rescue-search corridor', brief: 'Approach Io while preserving shielding and communications.' },
      { id: 'scan', text: 'Locate the capsule with navigation lidar', brief: 'Select NAV LIDAR and resolve the emergency beacon among volcanic plumes.' },
      { id: 'deploy', text: 'Deploy the R-4 rescue tug', brief: 'Move inside deployment range and release the autonomous rescue tug.' },
      { id: 'transmit', text: 'Confirm capsule recovery telemetry', brief: 'Maintain the link until the rescue tug reports a secure capture.' },
    ],
  },
  {
    id: 'jupiter-crown',
    number: 'MISSION 09',
    title: 'JOVIAN MAGNETOSPHERE CROWN',
    target: 'jupiter',
    instrument: 'plasma',
    scanRange: 16.2,
    deployRange: 14.2,
    reward: 14000,
    discovery: 'MAGNETOSPHERE CROWN M-9',
    payload: 'M-9 FIELD BUOY',
    completionTitle: 'JOVIAN CROWN ESTABLISHED',
    completionCopy: 'The final M-9 buoy has synchronized with the distributed field network. OrbitLabs now maintains a live three-dimensional model of Jupiter’s radiation and plasma environment.',
    summary: 'Complete the Pathfinder campaign by establishing a distributed plasma-monitoring crown around Jupiter.',
    objectives: [
      { id: 'select', text: 'Select Jupiter as the navigation target', brief: 'Select Jupiter and prepare the M-9 field package.' },
      { id: 'approach', text: 'Enter the magnetosphere deployment shell', brief: 'Hold a stable orbit beyond the atmospheric exclusion boundary.' },
      { id: 'scan', text: 'Resolve the plasma-field topology', brief: 'Select PLASMA ARRAY and map the active magnetosphere sector.' },
      { id: 'deploy', text: 'Deploy the final M-9 field buoy', brief: 'Move into the deployment shell and release the final crown node.' },
      { id: 'transmit', text: 'Synchronize the magnetosphere crown', brief: 'Maintain communications until the full field model is received.' },
    ],
  },

  {
    id: 'singularity-lens',
    number: 'MISSION 10',
    title: 'SINGULARITY LENS SURVEY',
    target: 'singularity',
    instrument: 'chronometer',
    scanRange: 18.5,
    deployRange: 15.2,
    reward: 18000,
    discovery: 'JOVIAN SINGULARITY LENS B-10',
    payload: 'B-10 EVENT-HORIZON BEACON',
    completionTitle: 'SINGULARITY CLOCK ARRAY ONLINE',
    completionCopy: 'The B-10 beacon has measured a stable simulated time-dilation gradient outside the exclusion shell. Pathfinder-07 now holds the first complete navigation solution for the anomalous black hole near Jupiter.',
    summary: 'Approach the anomalous black hole, measure its time-dilation field, and deploy an event-horizon beacon outside the exclusion shell.',
    objectives: [
      { id: 'select', text: 'Select the Jovian black hole', brief: 'Lock navigation onto the anomalous singularity beyond Callisto.' },
      { id: 'approach', text: 'Enter the gravitational lens corridor', brief: 'Approach the singularity without crossing the exclusion boundary.' },
      { id: 'scan', text: 'Measure the time-dilation gradient', brief: 'Select CHRONOMETER and stabilize inside the lens corridor.' },
      { id: 'deploy', text: 'Deploy the B-10 horizon beacon', brief: 'Move inside deployment range and release the B-10 beacon.' },
      { id: 'transmit', text: 'Recover the singularity clock solution', brief: 'Hold position until the beacon returns the full clock array.' },
    ],
  },
  {
    id: 'mothership-contact',
    number: 'MISSION 11',
    title: 'MOTHERSHIP CONTACT PROTOCOL',
    target: 'mothership',
    instrument: 'xenoscanner',
    scanRange: 13.8,
    deployRange: 10.8,
    reward: 22000,
    discovery: 'AEON MOTHERSHIP SIGNAL X-11',
    payload: 'X-11 TRANSLATION RELAY',
    completionTitle: 'FIRST CONTACT CHANNEL STABILIZED',
    completionCopy: 'The X-11 relay has synchronized with the rotating alien carrier. Its transmission is mathematical, non-hostile, and structured around the same singularity harmonics detected by Pathfinder-07.',
    summary: 'Study the alien mothership orbiting the black hole and establish a cautious mathematical communication channel.',
    objectives: [
      { id: 'select', text: 'Select the alien mothership', brief: 'Acquire the rotating carrier and maintain a non-aggressive approach.' },
      { id: 'approach', text: 'Enter the contact observation envelope', brief: 'Match the mothership’s orbit outside its defensive perimeter.' },
      { id: 'scan', text: 'Resolve the alien signal architecture', brief: 'Select XENO SCANNER and map the carrier’s harmonic broadcast.' },
      { id: 'deploy', text: 'Deploy the X-11 translation relay', brief: 'Release the translation relay from a stable contact position.' },
      { id: 'transmit', text: 'Complete the mathematical handshake', brief: 'Maintain formation until the first-contact packet is authenticated.' },
    ],
  },
  {
    id: 'hyperjump-finale',
    number: 'MISSION 12',
    title: 'INTERGALACTIC HYPERJUMP',
    target: 'singularity',
    instrument: 'quantum',
    scanRange: 20.0,
    deployRange: 16.8,
    reward: 30000,
    discovery: 'AEON–PATHFINDER JUMP VECTOR H-12',
    payload: 'H-12 QUANTUM CALIBRATOR',
    completionTitle: 'JOVIAN FRONTIER FINALIZED',
    completionCopy: 'Pathfinder-07 and the Aeon mothership have aligned a safe simulated hyperjump vector through the singularity lens. The complete OrbitLabs Jovian campaign is archived and the final frontier is open.',
    summary: 'Combine the singularity clock solution and alien harmonic key to execute the final intergalactic hyperjump calibration.',
    objectives: [
      { id: 'select', text: 'Return to the Jovian singularity', brief: 'Select the black hole and prepare the Pathfinder-07 jump core.' },
      { id: 'approach', text: 'Hold the H-12 calibration shell', brief: 'Stabilize in the safe lens corridor while the mothership mirrors your orbit.' },
      { id: 'scan', text: 'Align the quantum jump lattice', brief: 'Select QUANTUM ARRAY and resolve the combined human–alien jump vector.' },
      { id: 'deploy', text: 'Deploy the H-12 quantum calibrator', brief: 'Release the calibrator into the synchronized lens corridor.' },
      { id: 'transmit', text: 'Finalize the intergalactic jump solution', brief: 'Maintain full systems until the final vector reaches 100% coherence.' },
    ],
  },
];

const UPGRADES = [
  { id: 'shieldMatrix', name: 'Aegis Shield Matrix', cost: 3000, effect: '35% lower radiation shield drain; stabilizer restores more shielding.', description: 'A layered superconducting field controller designed for sustained operation inside Jupiter’s radiation belts.' },
  { id: 'ionDrive', name: 'Helios Ion Drive', cost: 4200, effect: '18% faster flight; 24% lower fuel consumption.', description: 'A high-efficiency propulsion control package for longer transfers and faster emergency repositioning.' },
  { id: 'quantumLink', name: 'High-Gain Quantum Link', cost: 3800, effect: 'Stronger communications and 30% faster payload transmission.', description: 'An adaptive phased-array communications suite that maintains data flow through Jovian interference.' },
  { id: 'scienceCore', name: 'Athena Science Core', cost: 5000, effect: '35% faster scans and 10% bonus mission science.', description: 'A dedicated analysis core that accelerates sensor fusion and converts raw telemetry into usable discoveries.' },
  { id: 'repairDrones', name: 'Daedalus Repair Drones', cost: 5400, effect: 'Passive hull repair near Ganymede; reduced collision and debris damage.', description: 'A pair of autonomous hull crawlers that patch micrometeoroid damage and assist orbital infrastructure servicing.' },
  { id: 'reactorCore', name: 'Prometheus Reactor Core', cost: 6800, effect: 'Faster power recovery and 30% lower thermal accumulation.', description: 'A high-stability reactor controller that increases sustained science and propulsion output without exceeding thermal limits.' },
  { id: 'graviticDampers', name: 'Orion Gravitic Dampers', cost: 9000, effect: 'Reduces black-hole pull, gravity-shear heat, and singularity collision damage.', description: 'Counter-rotating mass-field rings designed to preserve maneuver authority near extreme simulated gravity gradients.' },
  { id: 'xenoCore', name: 'Xenolinguistic Harmonic Core', cost: 12000, effect: 'Faster alien-signal scans and stronger mothership communication links.', description: 'A pattern-analysis engine trained on mathematical harmonics recovered from the Aeon carrier.' },
  { id: 'jumpDrive', name: 'Aetherion Hyperjump Core', cost: 16000, effect: 'Higher boost speed, lower drive heat, and enhanced final-mission transmission.', description: 'The final Pathfinder-07 propulsion architecture, calibrated against the singularity lens and alien harmonic key.' },
];

const CREW = [
  { id: 'commander', name: 'COMMANDER MAYA REYES', role: 'Mission Commander', specialty: 'emergency', bonus: 'Emergency events cost fewer resources and crew morale recovers faster.', initials: 'MR' },
  { id: 'pilot', name: 'LT. ELIAS PARK', role: 'Flight Specialist', specialty: 'engines', bonus: '12% stronger propulsion with lower transfer fuel consumption.', initials: 'EP' },
  { id: 'engineer', name: 'DR. AMARA OKAFOR', role: 'Systems Engineer', specialty: 'repair', bonus: 'Stronger stabilizer, faster service links, and improved passive repairs.', initials: 'AO' },
  { id: 'scientist', name: 'DR. LINA SANTOS', role: 'Jovian Scientist', specialty: 'science', bonus: '18% faster scans and increased science from side operations.', initials: 'LS' },
];

const SIDE_OPERATIONS = [
  { id: 'europa-radiation', title: 'EUROPA RADIATION TRANSECT', target: 'europa', instrument: 'magnetometer', range: 8.1, reward: 900, morale: 2, description: 'Map a short-lived radiation shadow behind Europa.' },
  { id: 'io-plume-watch', title: 'IO PLUME WATCH', target: 'io', instrument: 'spectrometer', range: 6.9, reward: 1100, morale: 3, description: 'Capture a supplemental volcanic-plume spectrum for the hazard archive.' },
  { id: 'callisto-navigation', title: 'CALLISTO NAVIGATION FIX', target: 'callisto', instrument: 'gravimeter', range: 9.0, reward: 1250, morale: 2, description: 'Refine the Callisto deep-space navigation reference solution.' },
  { id: 'jupiter-aurora', title: 'JUPITER AURORA PATROL', target: 'jupiter', instrument: 'plasma', range: 17.2, reward: 1500, morale: 4, description: 'Observe a changing auroral arc and update the plasma forecast.' },
  { id: 'singularity-pulse', title: 'SINGULARITY PULSE TIMING', target: 'singularity', instrument: 'chronometer', range: 20.5, reward: 2200, morale: 4, description: 'Measure a transient gravitational pulse outside the exclusion shell.' },
  { id: 'aeon-harmonics', title: 'AEON HARMONIC LISTEN', target: 'mothership', instrument: 'xenoscanner', range: 15.2, reward: 2600, morale: 5, description: 'Archive a supplemental mathematical carrier sequence from the alien mothership.' },
];

const CODEX_ENTRIES = [
  { id: 'jupiter', title: 'JUPITER', category: 'PLANET', unlock: () => true, copy: 'A rapidly rotating gas giant whose deep atmosphere, powerful magnetic field, storms, and radiation belts define every mission in the Jovian system.' },
  { id: 'io', title: 'IO', category: 'MOON', unlock: () => true, copy: 'The innermost Galilean moon in this simulation, represented as a volcanic world with active sulfur-rich plumes and severe radiation exposure.' },
  { id: 'europa', title: 'EUROPA', category: 'MOON', unlock: () => true, copy: 'An ice-covered ocean world investigated through radar, cryoprobe, and biosonar missions. Unresolved signals remain classified as simulated discoveries.' },
  { id: 'ganymede', title: 'GANYMEDE', category: 'MOON', unlock: () => true, copy: 'The largest Galilean moon and the operational center of the campaign, hosting the relay network and Aurora outpost.' },
  { id: 'callisto', title: 'CALLISTO', category: 'MOON', unlock: () => true, copy: 'The outer logistics and deep-space observation region, with lower modeled radiation and a gravity-reference array.' },
  { id: 'pathfinder', title: 'PATHFINDER-07', category: 'SPACECRAFT', unlock: () => true, copy: 'A modular Jovian command vessel equipped for orbital science, payload deployment, infrastructure servicing, emergency response, and crew-directed operations.' },
  { id: 'europa-discovery', title: 'EUROPA SUBSURFACE ARCHIVE', category: 'DISCOVERY', unlock: (st) => st.completedMissions.includes('europa-abyss'), copy: 'Radar and biosonar returns indicate layered ice, brine channels, tidal stress, and an unresolved mobile reflector within the fictional campaign model.' },
  { id: 'aurora', title: 'AURORA OUTPOST', category: 'INFRASTRUCTURE', unlock: (st) => st.completedMissions.includes('ganymede-outpost'), copy: 'A shielded rotating outpost restored by Pathfinder-07 to support sustained science, crew recovery, and Jovian traffic control.' },
  { id: 'crown', title: 'MAGNETOSPHERE CROWN', category: 'INFRASTRUCTURE', unlock: (st) => st.completedMissions.includes('jupiter-crown'), copy: 'A distributed network of field buoys that builds a live model of the simulated Jovian plasma and radiation environment.' },
  { id: 'singularity', title: 'JOVIAN SINGULARITY', category: 'ANOMALY', unlock: (st) => st.unlockedMissions >= 10, copy: 'A fictional black-hole anomaly positioned beyond the Galilean system for the Phase 7 campaign. It produces lensing, gravity shear, time-dilation gameplay, and a strict exclusion shell.' },
  { id: 'mothership', title: 'AEON MOTHERSHIP', category: 'ALIEN CONTACT', unlock: (st) => st.unlockedMissions >= 11, copy: 'A rotating non-human carrier maintaining orbit around the singularity. Its visual design and mathematical transmissions are original fictional elements of Jovian Frontier.' },
  { id: 'hyperjump', title: 'H-12 HYPERJUMP VECTOR', category: 'FINAL DISCOVERY', unlock: (st) => st.completedMissions.includes('hyperjump-finale'), copy: 'The final simulated navigation solution created by combining Pathfinder chronometry with the Aeon harmonic key.' },
];

const ACHIEVEMENTS = [
  { id: 'first-light', title: 'FIRST LIGHT', test: (st) => st.completedMissions.length >= 1, copy: 'Complete the first campaign mission.' },
  { id: 'frontier-veteran', title: 'FRONTIER VETERAN', test: (st) => st.completedMissions.length >= 6, copy: 'Complete the original six-mission frontier campaign.' },
  { id: 'jovian-commander', title: 'JOVIAN COMMANDER', test: (st) => st.completedMissions.length >= 9, copy: 'Complete the nine-mission Jovian Command campaign.' },
  { id: 'field-scientist', title: 'FIELD SCIENTIST', test: (st) => st.sideOpsCompleted >= 3, copy: 'Complete three repeatable side operations.' },
  { id: 'pathfinder-max', title: 'PATHFINDER MAX', test: (st) => st.purchasedUpgrades.length >= UPGRADES.length, copy: 'Install every Pathfinder R&D upgrade.' },
  { id: 'singularity-survivor', title: 'SINGULARITY SURVIVOR', test: (st) => st.completedMissions.includes('singularity-lens'), copy: 'Complete the event-horizon lens survey.' },
  { id: 'first-contact', title: 'FIRST CONTACT', test: (st) => st.completedMissions.includes('mothership-contact'), copy: 'Stabilize the Aeon mathematical communication channel.' },
  { id: 'final-frontier', title: 'FINAL FRONTIER', test: (st) => st.completedMissions.length >= 12, copy: 'Complete the entire twelve-mission Phase 7 campaign.' },
];

const savedPreferences = (() => {
  try {
    return JSON.parse(localStorage.getItem(SAVE_KEY) || localStorage.getItem(LEGACY_SAVE_KEY) || localStorage.getItem(OLDER_SAVE_KEY) || localStorage.getItem(ANCIENT_SAVE_KEY) || localStorage.getItem(ORIGINAL_SAVE_KEY) || localStorage.getItem(FOUNDING_SAVE_KEY) || '{}');
  } catch {
    return {};
  }
})();

const state = {
  started: false,
  elapsed: 0,
  selectedTarget: null,
  selectedTargetName: 'FREE FLIGHT',
  autopilot: false,
  pointerLocked: false,
  mapOpen: false,
  campaignOpen: false,
  researchOpen: false,
  crewOpen: false,
  operationsOpen: false,
  codexOpen: false,
  photoMode: false,
  scanProgress: 0,
  scanActive: false,
  scanContext: 'mission',
  sideOperationProgress: 0,
  payloadDeployed: false,
  transmission: 0,
  serviceActive: false,
  serviceProgress: 0,
  missionComplete: false,
  activeInstrument: 'radar',
  activeMissionIndex: 0,
  unlockedMissions: Math.max(1, savedPreferences.unlockedMissions || 1),
  completedMissions: Array.isArray(savedPreferences.completedMissions) ? savedPreferences.completedMissions : [],
  objectiveStates: {},
  scienceScore: savedPreferences.scienceScore || 0,
  discoveries: Array.isArray(savedPreferences.discoveries) ? savedPreferences.discoveries : [],
  purchasedUpgrades: Array.isArray(savedPreferences.purchasedUpgrades) ? savedPreferences.purchasedUpgrades : [],
  activeCrew: CREW.some((member) => member.id === savedPreferences.activeCrew) ? savedPreferences.activeCrew : 'commander',
  crewMetrics: { morale: clamp(savedPreferences.crewMetrics?.morale ?? 92, 0, 100), fatigue: clamp(savedPreferences.crewMetrics?.fatigue ?? 8, 0, 100) },
  activeSideOperation: SIDE_OPERATIONS.find((operation) => operation.id === savedPreferences.activeSideOperationId) || null,
  sideOpsCompleted: savedPreferences.sideOpsCompleted || 0,
  achievements: Array.isArray(savedPreferences.achievements) ? savedPreferences.achievements : [],
  powerMode: ['balanced', 'engines', 'shields', 'science'].includes(savedPreferences.powerMode) ? savedPreferences.powerMode : 'balanced',
  systems: { hull: 100, shield: 100, power: 100, fuel: 100, heat: 18 },
  keys: new Set(),
  shipVelocity: new THREE.Vector3(),
  targetDistance: Infinity,
  stationDistance: Infinity,
  commandDistance: Infinity,
  radiation: 8,
  connection: 100,
  logs: [],
  cameraMode: ['cockpit', 'third-person', 'command'].includes(savedPreferences.cameraMode) ? savedPreferences.cameraMode : 'third-person',
  cameraIndex: Math.max(0, ['cockpit', 'third-person', 'command'].indexOf(savedPreferences.cameraMode || 'third-person')), 
  thirdPersonDistance: clamp(savedPreferences.thirdPersonDistance ?? 8.6, 5.4, 15.5),
  thirdPersonHeight: clamp(savedPreferences.thirdPersonHeight ?? 2.6, 1.4, 5.0),
  thirdPersonCameraLag: 0,
  autopilotArrivalTimer: 0,
  autopilotHolding: false,
  quality: ['low', 'optimized', 'high', 'cinematic'].includes(savedPreferences.quality) ? savedPreferences.quality : 'optimized',
  audioEnabled: savedPreferences.audioEnabled !== false,
  musicEnabled: savedPreferences.musicEnabled !== false,
  musicVolume: clamp(savedPreferences.musicVolume ?? 0.48, 0, 1),
  adaptivePerformance: savedPreferences.adaptivePerformance !== false,
  renderScale: clamp(savedPreferences.renderScale ?? 1, 0.65, 1),
  performanceTimer: 0,
  performanceStableTicks: 0,
  viewportTimer: 0,
  gravityShear: 0,
  jumpTransition: false,
  motionEnabled: savedPreferences.motionEnabled !== false,
  cameraShake: savedPreferences.cameraShake !== false,
  invertY: savedPreferences.invertY === true,
  mouseSensitivity: clamp(savedPreferences.mouseSensitivity ?? 1, 0.5, 1.8),
  uiScale: clamp(savedPreferences.uiScale ?? 1, 0.8, 1.25),
  hudMode: ['exploration', 'science', 'command'].includes(savedPreferences.hudMode) ? savedPreferences.hudMode : 'exploration',
  hudModeIndex: Math.max(0, ['exploration', 'science', 'command'].indexOf(savedPreferences.hudMode || 'exploration')),
  orbitalAssist: Boolean(savedPreferences.orbitalAssist),
  profilerOpen: false,
  tutorialCompleted: Boolean(savedPreferences.tutorialCompleted),
  tutorialActive: false,
  tutorialStep: 0,
  lookVelocityX: 0,
  lookVelocityY: 0,
  lastLookX: 0,
  lastLookY: 0,
  freeLookYaw: 0,
  freeLookPitch: 0,
  bankVisual: 0,
  approachRate: 0,
  lastTargetDistance: Infinity,
  effectBudget: 'FULL',
  profilerTimer: 0,
  storm: { active: false, remaining: 0, nextAt: 68 },
  anomaly: { active: false, type: null, remaining: 0, nextAt: 48 },
  stabilizerCooldown: 0,
  autosaveTimer: 0,
  crewUiTimer: 0,
  failed: false,
  thrusting: false,
  boostActive: false,
  fps: 60,
  fpsAccumulator: 0,
  fpsFrames: 0,
  lastBoundaryLog: -10,
  missionUiSignature: '',
};

let scene;
let camera;
let renderer;
let clock;
let ship;
let shipBody;
let exhaustGroup;
let shipEngineCores = [];
let shipRunningLights = [];
let shipDetailGroup;
let rcsJets = [];
let payload;
let payloadLight;
let station;
let stationCore;
let stationSignal;
let stationRepairRing;
let ioPlume;
let ioPlumeMaterial;
let jupiter;
let jupiterClouds;
let jupiterGlow;
let jupiterAuroraNorth;
let jupiterAuroraSouth;
let stars;
let orbitLines;
let debrisField;
let ganymedeOutpost;
let outpostSignal;
let outpostRepairRing;
let rescueBeacon;
let magnetosphereBuoys;
let commandAsset;
let galaxyBackdrop;
let blackHoleGroup;
let blackHoleCore;
let accretionDisks;
let singularityParticles;
let alienOrbitPivot;
let alienMothership;
let alienCoreLight;
let alienSignalRings;
let alienRotorGroups = [];
let alienEscortGroup;
let blackHoleLensArcs;
let shipFillLight;
let shipEngineLight;
let audioContext;
let masterGain;
let sfxGain;
let musicGain;
let musicFilter;
let musicNodes = [];
let musicTimer = null;
let musicStep = 0;
let renderSurfaceObserver;
let resizeFrame = 0;
const renderViewport = { width: 0, height: 0 };

const celestial = {};
const projection = new THREE.Vector3();
const tempVec = new THREE.Vector3();
const tempVec2 = new THREE.Vector3();
const tempVec3 = new THREE.Vector3();
const tempQuat = new THREE.Quaternion();
const tempQuat2 = new THREE.Quaternion();
const tempMatrix = new THREE.Matrix4();
const cameraTarget = new THREE.Vector3();
const cameraRaycaster = new THREE.Raycaster();
const cameraCollisionTargets = [];
const desiredCameraPosition = new THREE.Vector3();

// Phase 7.1 flight-stability buffers. These are intentionally reused every frame
// to avoid garbage-collection spikes while autopilot or the chase camera is active.
const LOCAL_FORWARD = new THREE.Vector3(0, 0, -1);
const LOCAL_UP = new THREE.Vector3(0, 1, 0);
const WORLD_UP = new THREE.Vector3(0, 1, 0);
const autopilotTargetPosition = new THREE.Vector3();
const autopilotPreviousTargetPosition = new THREE.Vector3();
const autopilotTargetVelocity = new THREE.Vector3();
const autopilotDesiredVelocity = new THREE.Vector3();
const autopilotVelocityDelta = new THREE.Vector3();
const autopilotAimDirection = new THREE.Vector3(0, 0, -1);
const chaseRigQuaternion = new THREE.Quaternion();
const chaseViewQuaternion = new THREE.Quaternion();
const chaseDesiredQuaternion = new THREE.Quaternion();
const chaseFreeLookQuaternion = new THREE.Quaternion();
const chaseRollQuaternion = new THREE.Quaternion();
const chaseSpringVelocity = new THREE.Vector3();
const chaseLookPoint = new THREE.Vector3();
const chasePredictedPosition = new THREE.Vector3();
const chaseUpDirection = new THREE.Vector3(0, 1, 0);
const cameraShakeOffset = new THREE.Vector3();
const cameraAppliedShakeOffset = new THREE.Vector3();
let autopilotTrackingInitialized = false;
let chaseCameraInitialized = false;
let chaseCollisionDistance = 8.6;
const orbitRadial = new THREE.Vector3();
const orbitTangent = new THREE.Vector3();
const orbitDesiredVelocity = new THREE.Vector3();
const mapCanvas = $('#map-canvas');
const mapCtx = mapCanvas.getContext('2d');

function currentMission() {
  return CAMPAIGN[state.activeMissionIndex];
}

const INSTRUMENT_LABELS = {
  radar: 'ICE RADAR',
  spectrometer: 'SPECTROMETER',
  magnetometer: 'MAGNETOMETER',
  gravimeter: 'GRAVIMETER',
  atmoscan: 'ATMOSCAN',
  biosonar: 'BIOSONAR',
  thermograph: 'THERMOGRAPH',
  lidar: 'NAV LIDAR',
  plasma: 'PLASMA ARRAY',
  chronometer: 'CHRONOMETER',
  xenoscanner: 'XENO SCANNER',
  quantum: 'QUANTUM ARRAY',
};

function activeCrewMember() {
  return CREW.find((member) => member.id === state.activeCrew) || CREW[0];
}

function crewMultiplier(channel) {
  const fatigueFactor = lerp(1, 0.72, state.crewMetrics.fatigue / 100);
  const moraleFactor = lerp(0.75, 1, state.crewMetrics.morale / 100);
  const member = activeCrewMember();
  const bonuses = { engines: member.id === 'pilot' ? 1.12 : 1, science: member.id === 'scientist' ? 1.18 : 1, repair: member.id === 'engineer' ? 1.25 : 1, emergency: member.id === 'commander' ? 1.25 : 1 };
  return 1 + (bonuses[channel] - 1) * fatigueFactor * moraleFactor;
}

function getServiceAsset(mission = currentMission()) {
  return mission.serviceAsset === 'outpost' ? ganymedeOutpost : station;
}

function getServiceDistance(mission = currentMission()) {
  return mission.serviceAsset === 'outpost' ? state.commandDistance : state.stationDistance;
}

function hasUpgrade(id) {
  return state.purchasedUpgrades.includes(id);
}

function powerMultiplier(channel) {
  const table = {
    balanced: { engines: 1, shields: 1, science: 1 },
    engines: { engines: 1.24, shields: 0.82, science: 0.86 },
    shields: { engines: 0.88, shields: 1.36, science: 0.88 },
    science: { engines: 0.84, shields: 0.9, science: 1.42 },
  };
  return table[state.powerMode][channel];
}


const HUD_MODES = ['exploration', 'science', 'command'];
const TUTORIAL_STEPS = [
  { title: 'TAKE MANUAL CONTROL', copy: 'Click the simulation, then press W to apply forward thrust. Pathfinder-07 now uses inertia-aware steering and visible engine response.', ready: () => state.shipVelocity.length() > 0.25 },
  { title: 'LOCK EUROPA', copy: 'Press 2 or select Europa in Navigation. Target markers and orbital telemetry will update immediately.', ready: () => state.selectedTarget?.id === 'europa' },
  { title: 'ENGAGE TRANSFER', copy: 'Press G to engage autopilot, or press Enter for manual orbital guidance. Autopilot performs the transfer while orbital guidance helps you fly it yourself.', ready: () => state.autopilot || state.orbitalAssist },
  { title: 'ENTER SURVEY RANGE', copy: 'Remain on course until the Europa approach objective completes. Use the approach-rate readout to avoid overshooting in manual flight.', ready: () => Boolean(state.objectiveStates.approach) },
  { title: 'BEGIN THE ICE SURVEY', copy: 'Press Tab to enter Science HUD, select ICE RADAR, then press X when in range. The academy will close when the scan begins.', ready: () => state.scanActive || state.scanProgress > 1 },
];

function applyHudMode(mode = state.hudMode, announce = false) {
  if (!HUD_MODES.includes(mode)) mode = 'exploration';
  state.hudMode = mode;
  state.hudModeIndex = HUD_MODES.indexOf(mode);
  HUD_MODES.forEach((entry) => document.body.classList.toggle(`hud-${entry}`, entry === mode));
  $('#hud-mode-button').textContent = `HUD: ${mode.toUpperCase()}`;
  $('#hud-mode-value').textContent = mode.toUpperCase();
  if (announce) {
    log(`${mode.toUpperCase()} HUD active.`);
    saveGame(false);
  }
}

function cycleHudMode() {
  state.hudModeIndex = (state.hudModeIndex + 1) % HUD_MODES.length;
  applyHudMode(HUD_MODES[state.hudModeIndex], true);
}

function toggleOrbitalAssist(force) {
  const desired = typeof force === 'boolean' ? force : !state.orbitalAssist;
  if (desired && !state.selectedTarget) {
    log('Select a celestial target before enabling orbital guidance.', 'warning');
    return;
  }
  state.orbitalAssist = desired;
  if (state.orbitalAssist && state.autopilot) {
    state.autopilot = false;
    updateAutopilotUI();
  }
  $('#orbit-assist-button').textContent = `ORBIT: ${state.orbitalAssist ? 'ASSIST' : 'OFF'}`;
  $('#orbit-assist-button').classList.toggle('active', state.orbitalAssist);
  $('#orbit-guidance').classList.toggle('hidden', !state.orbitalAssist);
  if (state.orbitalAssist) log('Manual orbital guidance online. Flight controls remain with the commander.', 'success');
  else log('Manual orbital guidance disengaged.');
  saveGame(false);
}

function toggleProfiler(force) {
  state.profilerOpen = typeof force === 'boolean' ? force : !state.profilerOpen;
  $('#performance-profiler').classList.toggle('hidden', !state.profilerOpen);
}

function setUiScale(value, persist = true) {
  state.uiScale = clamp(Number(value), 0.8, 1.25);
  document.documentElement.style.setProperty('--ui-scale', state.uiScale.toFixed(2));
  $('#ui-scale').value = Math.round(state.uiScale * 100);
  $('#ui-scale-label').textContent = `${Math.round(state.uiScale * 100)}%`;
  if (persist) saveGame(false);
}

function renderTutorial() {
  const step = TUTORIAL_STEPS[state.tutorialStep];
  if (!step) return finishTutorial();
  $('#tutorial-progress').textContent = `${state.tutorialStep + 1} / ${TUTORIAL_STEPS.length}`;
  $('#tutorial-title').textContent = step.title;
  $('#tutorial-copy').textContent = step.copy;
  const ready = step.ready();
  $('#tutorial-next').textContent = 'CONTINUE';
  $('#tutorial-next').classList.toggle('hidden', !ready);
}

function startTutorial(force = false) {
  if (state.tutorialCompleted && !force) return;
  state.tutorialActive = true;
  state.tutorialStep = 0;
  document.body.classList.add('tutorial-active');
  $('#tutorial-card').classList.remove('hidden');
  renderTutorial();
}

function advanceTutorial() {
  if (!state.tutorialActive) return;
  state.tutorialStep += 1;
  if (state.tutorialStep >= TUTORIAL_STEPS.length) finishTutorial();
  else renderTutorial();
}

function finishTutorial() {
  state.tutorialActive = false;
  state.tutorialCompleted = true;
  document.body.classList.remove('tutorial-active');
  $('#tutorial-card').classList.add('hidden');
  saveGame(false);
  log('Pathfinder Flight Academy complete. Full command authority granted.', 'success');
}

function updateTutorial(dt) {
  if (!state.tutorialActive) return;
  state.tutorialTimer = (state.tutorialTimer || 0) + dt;
  const step = TUTORIAL_STEPS[state.tutorialStep];
  if (step?.ready() && state.tutorialTimer > 0.55) {
    state.tutorialTimer = 0;
    advanceTutorial();
  }
}

function applyOrbitalAssist(dt) {
  if (!state.orbitalAssist || state.autopilot || !state.selectedTarget || state.thrusting) return;
  state.selectedTarget.object.getWorldPosition(tempVec);
  orbitRadial.copy(ship.position).sub(tempVec);
  const radius = Math.max(0.001, orbitRadial.length());
  orbitRadial.normalize();
  orbitTangent.crossVectors(ship.up, orbitRadial).normalize();
  if (!Number.isFinite(orbitTangent.x)) return;
  const safeDistance = state.selectedTarget.safeDistance || state.selectedTarget.radius + 3.6;
  const radialError = radius - safeDistance;
  const orbitalSpeed = state.selectedTarget.id === 'jupiter' ? 2.8 : state.selectedTarget.id === 'singularity' ? 4.2 : 1.75;
  orbitDesiredVelocity.copy(orbitTangent).multiplyScalar(orbitalSpeed);
  orbitDesiredVelocity.addScaledVector(orbitRadial, clamp(-radialError * 0.42, -2.2, 2.2));
  state.shipVelocity.lerp(orbitDesiredVelocity, 1 - Math.exp(-dt * 0.42));
}

function updateOrbitalGuidance(dt) {
  const panel = $('#orbit-guidance');
  panel.classList.toggle('hidden', !state.orbitalAssist);
  if (!state.selectedTarget) {
    $('#orbit-status').textContent = 'NO TARGET';
    return;
  }
  const distance = state.targetDistance;
  const safeDistance = state.selectedTarget.safeDistance || state.selectedTarget.radius + 3.6;
  const radialError = Number.isFinite(distance) ? distance - safeDistance : 0;
  if (Number.isFinite(state.lastTargetDistance) && dt > 0) state.approachRate = (state.lastTargetDistance - distance) / dt;
  state.lastTargetDistance = distance;
  $('#approach-rate-value').textContent = `${(state.approachRate * 7.9).toFixed(1)} km/s`;
  $('#orbit-radial-error').textContent = `${(radialError * 1000).toFixed(0)} km`;
  $('#orbit-relative-speed').textContent = `${(state.shipVelocity.length() * 7.9).toFixed(1)} km/s`;
  $('#orbit-tangent-cue').textContent = Math.abs(radialError) < 0.7 ? 'HOLD PROGRADE' : radialError > 0 ? 'BURN INWARD' : 'BURN OUTWARD';
  const status = Math.abs(radialError) < 0.45 ? 'ORBIT STABLE' : Math.abs(radialError) < 2.5 ? 'CAPTURE WINDOW' : 'TRANSFER';
  $('#orbit-status').textContent = status;
  $('#orbit-guidance-copy').textContent = state.orbitalAssist ? 'ASSIST ACTIVE' : 'MANUAL';
}

function applyEffectBudget(budget) {
  state.effectBudget = budget;
  document.body.classList.toggle('effect-budget-reduced', budget === 'REDUCED');
  document.body.classList.toggle('effect-budget-minimal', budget === 'MINIMAL');
  if (galaxyBackdrop) galaxyBackdrop.visible = state.quality !== 'low' && budget !== 'MINIMAL';
  if (singularityParticles) singularityParticles.visible = state.quality !== 'low' && budget === 'FULL';
  if (alienEscortGroup) alienEscortGroup.visible = state.quality !== 'low' && budget === 'FULL';
  if (debrisField) debrisField.visible = state.quality !== 'low' && budget !== 'MINIMAL';
  if (jupiterAuroraNorth) {
    const visible = state.quality !== 'low' && budget !== 'MINIMAL';
    jupiterAuroraNorth.visible = visible;
    jupiterAuroraSouth.visible = visible;
  }
}

function updateProfiler(dt) {
  state.profilerTimer += dt;
  if (state.profilerTimer < 0.35) return;
  state.profilerTimer = 0;
  const info = renderer.info.render;
  $('#profiler-fps').textContent = String(state.fps);
  $('#profiler-frame').textContent = `${(1000 / Math.max(1, state.fps)).toFixed(1)} ms`;
  $('#profiler-calls').textContent = info.calls.toLocaleString();
  $('#profiler-triangles').textContent = info.triangles.toLocaleString();
  $('#profiler-points').textContent = info.points.toLocaleString();
  $('#profiler-scale').textContent = `${Math.round(state.renderScale * 100)}%`;
  $('#profiler-quality').textContent = state.quality.toUpperCase();
  $('#profiler-budget').textContent = state.effectBudget;
}

function createProceduralJupiterTexture(width = 1536, height = 768, cloudLayer = false) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  const gradient = ctx.createLinearGradient(0, 0, 0, height);
  const bands = cloudLayer
    ? [[0, '#ffffff00'], [.08, '#f3e6ce22'], [.16, '#b8815133'], [.23, '#fff1d333'], [.32, '#87533135'], [.42, '#ead5b833'], [.5, '#6d3f2830'], [.61, '#e7c9a731'], [.72, '#98634432'], [.82, '#f1dcc134'], [1, '#ffffff00']]
    : [[0, '#75523c'], [.06, '#d8b895'], [.12, '#976540'], [.18, '#ead8bd'], [.26, '#ad774c'], [.34, '#efd7b5'], [.42, '#895334'], [.50, '#d8ae89'], [.58, '#f1ddbe'], [.66, '#965f40'], [.74, '#d8ab80'], [.82, '#f0dcc1'], [.91, '#9f6948'], [1, '#6d4d39']];
  bands.forEach(([stop, color]) => gradient.addColorStop(stop, color));
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, width, height);

  ctx.globalAlpha = cloudLayer ? 0.15 : 0.22;
  const streakCount = state.quality === 'low' ? 120 : state.quality === 'cinematic' ? 480 : state.quality === 'high' ? 340 : 220;
  for (let i = 0; i < streakCount; i += 1) {
    const y = Math.random() * height;
    const bandHeight = 2 + Math.random() * 17;
    const x = Math.random() * width;
    const length = 70 + Math.random() * 390;
    ctx.fillStyle = i % 3 === 0 ? '#fff0dc' : i % 3 === 1 ? '#643a29' : '#d89265';
    ctx.beginPath();
    ctx.ellipse(x, y, length, bandHeight, (Math.random() - 0.5) * 0.05, 0, Math.PI * 2);
    ctx.fill();
  }

  if (!cloudLayer) {
    const spotX = width * 0.72;
    const spotY = height * 0.62;
    const spot = ctx.createRadialGradient(spotX, spotY, 8, spotX, spotY, 132);
    spot.addColorStop(0, '#f0b28d');
    spot.addColorStop(0.45, '#c76648');
    spot.addColorStop(0.78, '#8f3b31');
    spot.addColorStop(1, '#87392a00');
    ctx.globalAlpha = 0.94;
    ctx.fillStyle = spot;
    ctx.beginPath();
    ctx.ellipse(spotX, spotY, 132, 54, -0.08, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 0.24;
    ctx.strokeStyle = '#ffe7d1';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.ellipse(spotX, spotY, 94, 30, -0.08, 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.globalAlpha = 1;
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = state.quality === 'cinematic' ? 12 : state.quality === 'high' ? 8 : 4;
  texture.wrapS = THREE.RepeatWrapping;
  return texture;
}

function createRockTexture(base, accent, seed = 1, iceCracks = false) {
  const canvas = document.createElement('canvas');
  canvas.width = state.quality === 'low' ? 256 : state.quality === 'cinematic' ? 1024 : 512;
  canvas.height = canvas.width / 2;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  let n = seed * 12345;
  const random = () => {
    n = (n * 16807) % 2147483647;
    return (n - 1) / 2147483646;
  };
  for (let i = 0; i < 280; i += 1) {
    const x = random() * canvas.width;
    const y = random() * canvas.height;
    const r = 1 + random() * 16;
    ctx.globalAlpha = 0.05 + random() * 0.22;
    ctx.fillStyle = random() > 0.5 ? accent : '#ffffff';
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  if (iceCracks) {
    ctx.globalAlpha = 0.34;
    ctx.strokeStyle = '#755544';
    ctx.lineWidth = 1.3;
    for (let i = 0; i < 26; i += 1) {
      let x = random() * canvas.width;
      let y = random() * canvas.height;
      ctx.beginPath();
      ctx.moveTo(x, y);
      for (let j = 0; j < 7; j += 1) {
        x += (random() - 0.5) * 40;
        y += (random() - 0.5) * 24;
        ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
  }
  ctx.globalAlpha = 1;
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function initThree() {
  scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x02050b, state.quality === 'low' ? 0.00145 : 0.00112);

  camera = new THREE.PerspectiveCamera(68, 1, 0.05, 2200);
  renderer = new THREE.WebGLRenderer({
    canvas: $('#sim-canvas'),
    antialias: state.quality !== 'low',
    powerPreference: 'high-performance',
    preserveDrawingBuffer: false,
  });
  renderer.setClearColor(0x02050b, 1);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;
  syncRenderSurface(true);
  applyQuality(state.quality, false);

  scene.add(new THREE.HemisphereLight(0x7eb9d8, 0x08040a, 0.43));
  const sun = new THREE.DirectionalLight(0xffead4, 3.75);
  sun.position.set(-120, 46, 90);
  scene.add(sun);
  const jovianBounce = new THREE.DirectionalLight(0x6ebdff, 0.82);
  jovianBounce.position.set(40, -12, -30);
  scene.add(jovianBounce);

  createStarfield();
  createGalaxyBackdrop();
  createJovianSystem();
  createShip();
  createPayload();
  createStation();
  createIoPlume();
  createPhase3WorldObjects();
  createPhase4WorldObjects();
  createPhase5WorldObjects();
  clock = new THREE.Clock();

  window.addEventListener('resize', onResize, { passive: true });
  window.visualViewport?.addEventListener('resize', onResize, { passive: true });
  if ('ResizeObserver' in window) {
    renderSurfaceObserver = new ResizeObserver(onResize);
    renderSurfaceObserver.observe(document.documentElement);
  }
}

function createStarfield() {
  const count = state.quality === 'low' ? 4000 : state.quality === 'cinematic' ? 16000 : state.quality === 'high' ? 12000 : 7600;
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  for (let i = 0; i < count; i += 1) {
    const r = 180 + Math.random() * 820;
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    positions[i * 3 + 1] = r * Math.cos(phi);
    positions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
    const shade = 0.62 + Math.random() * 0.38;
    colors[i * 3] = shade * (0.8 + Math.random() * 0.2);
    colors[i * 3 + 1] = shade * (0.86 + Math.random() * 0.14);
    colors[i * 3 + 2] = shade;
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  const material = new THREE.PointsMaterial({ size: 0.65, sizeAttenuation: true, vertexColors: true, transparent: true, opacity: 0.9 });
  stars = new THREE.Points(geometry, material);
  scene.add(stars);
}


function createGalaxyBackdrop() {
  galaxyBackdrop = new THREE.Group();
  const makeNebulaTexture = (inner, middle, outer) => {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, 512, 512);
    const gradient = ctx.createRadialGradient(256, 256, 8, 256, 256, 250);
    gradient.addColorStop(0, inner);
    gradient.addColorStop(0.28, middle);
    gradient.addColorStop(1, outer);
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 512, 512);
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.premultiplyAlpha = true;
    texture.wrapS = THREE.ClampToEdgeWrapping;
    texture.wrapT = THREE.ClampToEdgeWrapping;
    texture.minFilter = THREE.LinearFilter;
    texture.magFilter = THREE.LinearFilter;
    texture.needsUpdate = true;
    return texture;
  };
  const nebulae = [
    { p: [-240, 115, -520], s: 420, c: ['rgba(112,200,255,.72)', 'rgba(24,79,138,.32)', 'rgba(0,0,0,0)'] },
    { p: [310, -95, -610], s: 520, c: ['rgba(193,121,255,.60)', 'rgba(90,27,116,.28)', 'rgba(0,0,0,0)'] },
    { p: [-50, -260, -720], s: 610, c: ['rgba(84,255,210,.54)', 'rgba(11,82,96,.27)', 'rgba(0,0,0,0)'] },
  ];
  nebulae.forEach(({ p, s: size, c }) => {
    const sprite = new THREE.Sprite(new THREE.SpriteMaterial({
      map: makeNebulaTexture(...c),
      transparent: true,
      opacity: 0.58,
      depthWrite: false,
      depthTest: false,
      blending: THREE.AdditiveBlending,
      toneMapped: false,
    }));
    sprite.renderOrder = -1000;
    sprite.position.set(...p);
    sprite.scale.set(size, size, 1);
    galaxyBackdrop.add(sprite);
  });

  const count = state.quality === 'low' ? 900 : state.quality === 'cinematic' ? 4200 : state.quality === 'high' ? 3000 : 1800;
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  for (let i = 0; i < count; i += 1) {
    const arm = i % 4;
    const radius = 90 + Math.pow(Math.random(), 0.58) * 620;
    const angle = arm * Math.PI / 2 + radius * 0.012 + (Math.random() - 0.5) * 0.85;
    positions[i * 3] = Math.cos(angle) * radius;
    positions[i * 3 + 1] = (Math.random() - 0.5) * (20 + radius * 0.12);
    positions[i * 3 + 2] = -340 + Math.sin(angle) * radius;
    const tint = Math.random();
    colors[i * 3] = 0.45 + tint * 0.5;
    colors[i * 3 + 1] = 0.62 + Math.random() * 0.35;
    colors[i * 3 + 2] = 0.9 + Math.random() * 0.1;
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  const spiral = new THREE.Points(geometry, new THREE.PointsMaterial({ size: state.quality === 'cinematic' ? 1.25 : 0.9, vertexColors: true, transparent: true, opacity: 0.5, depthWrite: false, blending: THREE.AdditiveBlending }));
  galaxyBackdrop.add(spiral);
  scene.add(galaxyBackdrop);
}

function createJovianSystem() {
  const segments = state.quality === 'low' ? 56 : state.quality === 'cinematic' ? 128 : state.quality === 'high' ? 112 : 80;
  jupiter = new THREE.Mesh(
    new THREE.SphereGeometry(9, segments, Math.floor(segments * 0.68)),
    new THREE.MeshStandardMaterial({ map: createProceduralJupiterTexture(), roughness: 0.84, metalness: 0 })
  );
  jupiter.rotation.z = THREE.MathUtils.degToRad(3.1);
  scene.add(jupiter);

  jupiterClouds = new THREE.Mesh(
    new THREE.SphereGeometry(9.08, segments, Math.floor(segments * 0.68)),
    new THREE.MeshStandardMaterial({ map: createProceduralJupiterTexture(1536, 768, true), transparent: true, opacity: 0.48, depthWrite: false, roughness: 1 })
  );
  jupiterClouds.rotation.z = jupiter.rotation.z;
  scene.add(jupiterClouds);

  jupiterGlow = new THREE.Mesh(
    new THREE.SphereGeometry(9.36, 64, 44),
    new THREE.MeshBasicMaterial({ color: 0xd6b78e, transparent: true, opacity: 0.095, side: THREE.BackSide, blending: THREE.AdditiveBlending })
  );
  scene.add(jupiterGlow);

  const auroraMaterial = new THREE.MeshBasicMaterial({ color: 0x62e8d0, transparent: true, opacity: 0.17, blending: THREE.AdditiveBlending, depthWrite: false });
  jupiterAuroraNorth = new THREE.Mesh(new THREE.TorusGeometry(4.1, 0.14, 8, 80), auroraMaterial);
  jupiterAuroraNorth.rotation.x = Math.PI / 2;
  jupiterAuroraNorth.position.y = 8.4;
  scene.add(jupiterAuroraNorth);
  jupiterAuroraSouth = jupiterAuroraNorth.clone();
  jupiterAuroraSouth.position.y = -8.4;
  scene.add(jupiterAuroraSouth);

  celestial.jupiter = { id: 'jupiter', name: 'JUPITER', object: jupiter, radius: 9, safeDistance: 17, color: '#d7ae88' };

  createMoon('io', 'IO', 18, 1.05, 0.22, '#d3ae55', '#6a3d16', 13);
  createMoon('europa', 'EUROPA', 25.5, 0.92, 0.13, '#d7d0b2', '#7e6245', 29, true);
  createMoon('ganymede', 'GANYMEDE', 34, 1.35, 0.087, '#8a8174', '#322f31', 47);
  createMoon('callisto', 'CALLISTO', 44, 1.26, 0.062, '#4f4a42', '#b0a384', 71);

  orbitLines = new THREE.Group();
  const orbitTargets = [
    ['io', 18], ['europa', 25.5], ['ganymede', 34], ['callisto', 44],
  ];
  orbitTargets.forEach(([targetId, radius]) => {
    const points = [];
    for (let i = 0; i <= 180; i += 1) {
      const angle = (i / 180) * Math.PI * 2;
      points.push(new THREE.Vector3(Math.cos(angle) * radius, 0, Math.sin(angle) * radius));
    }
    const material = new THREE.LineBasicMaterial({ color: 0x55bde6, transparent: true, opacity: 0.055 });
    const line = new THREE.Line(new THREE.BufferGeometry().setFromPoints(points), material);
    line.userData.targetId = targetId;
    orbitLines.add(line);
  });
  scene.add(orbitLines);
}

function createMoon(id, name, orbitRadius, radius, speed, base, accent, seed, iceCracks = false) {
  const pivot = new THREE.Group();
  scene.add(pivot);
  const mesh = new THREE.Mesh(
    new THREE.SphereGeometry(radius, state.quality === 'low' ? 30 : state.quality === 'cinematic' ? 64 : 48, state.quality === 'low' ? 20 : state.quality === 'cinematic' ? 44 : 32),
    new THREE.MeshStandardMaterial({ map: createRockTexture(base, accent, seed, iceCracks), roughness: 1 })
  );
  mesh.position.set(orbitRadius, 0, 0);
  mesh.rotation.z = (seed % 7) * 0.017;
  pivot.rotation.y = (seed * 0.77) % (Math.PI * 2);
  pivot.add(mesh);
  celestial[id] = { id, name, object: mesh, pivot, orbitRadius, radius, speed, safeDistance: radius + 3.6, color: base };
}

function createShip() {
  ship = new THREE.Group();
  ship.position.set(0, 2.4, 38.5);
  ship.rotation.y = 0;

  shipBody = new THREE.Group();
  shipBody.name = 'PATHFINDER-07 THIRD-PERSON MODEL';
  shipEngineCores = [];
  shipRunningLights = [];
  rcsJets = [];

  const hullMat = new THREE.MeshStandardMaterial({ color: 0xb8cbd4, metalness: 0.78, roughness: 0.27 });
  const armorMat = new THREE.MeshStandardMaterial({ color: 0x203746, metalness: 0.82, roughness: 0.31 });
  const armorDark = new THREE.MeshStandardMaterial({ color: 0x07131c, metalness: 0.76, roughness: 0.24 });
  const ceramicMat = new THREE.MeshStandardMaterial({ color: 0xe6edf0, metalness: 0.34, roughness: 0.38 });
  const trimMat = new THREE.MeshStandardMaterial({ color: 0x2d89aa, emissive: 0x0a3548, emissiveIntensity: 0.62, metalness: 0.74, roughness: 0.2 });
  const glassMat = new THREE.MeshStandardMaterial({ color: 0x061622, emissive: 0x176384, emissiveIntensity: 1.22, metalness: 0.48, roughness: 0.08 });
  const engineMat = new THREE.MeshBasicMaterial({ color: 0x7cecff, transparent: true, opacity: 0.98, blending: THREE.AdditiveBlending, depthWrite: false });
  const exhaustMat = new THREE.MeshBasicMaterial({ color: 0x328fff, transparent: true, opacity: 0.32, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });

  // Tapered command fuselage with layered armor instead of a single primitive.
  const core = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.76, 4.25, 24), hullMat);
  core.rotation.x = Math.PI / 2;
  core.position.z = -0.05;
  shipBody.add(core);

  const forwardCollar = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.48, 0.46, 24), ceramicMat);
  forwardCollar.rotation.x = Math.PI / 2;
  forwardCollar.position.z = -2.28;
  shipBody.add(forwardCollar);

  const nose = new THREE.Mesh(new THREE.ConeGeometry(0.5, 1.48, 24), ceramicMat);
  nose.rotation.x = -Math.PI / 2;
  nose.position.z = -3.22;
  shipBody.add(nose);

  const noseSensor = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.56, 16), trimMat);
  noseSensor.rotation.x = -Math.PI / 2;
  noseSensor.position.z = -4.18;
  shipBody.add(noseSensor);

  const cockpit = new THREE.Mesh(new THREE.SphereGeometry(0.43, 24, 14, 0, Math.PI * 2, 0, Math.PI / 2), glassMat);
  cockpit.scale.set(1.12, 0.54, 1.62);
  cockpit.rotation.x = Math.PI / 2;
  cockpit.position.set(0, 0.46, -1.58);
  shipBody.add(cockpit);

  // Segmented dorsal spine and ventral command keel.
  for (let i = 0; i < 5; i += 1) {
    const panel = new THREE.Mesh(new THREE.BoxGeometry(0.76 - i * 0.045, 0.12, 0.58), i % 2 ? armorMat : hullMat);
    panel.position.set(0, 0.52, -0.75 + i * 0.7);
    panel.rotation.x = -0.03;
    shipBody.add(panel);
  }
  const keel = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.38, 3.15), armorDark);
  keel.position.set(0, -0.5, 0.2);
  shipBody.add(keel);

  // Swept lifting surfaces with bright identification edges.
  const wingShape = new THREE.Shape();
  wingShape.moveTo(0, -1.15);
  wingShape.lineTo(2.85, -0.08);
  wingShape.lineTo(2.05, 0.78);
  wingShape.lineTo(0.18, 0.54);
  wingShape.closePath();
  const wingGeometry = new THREE.ExtrudeGeometry(wingShape, { depth: 0.11, bevelEnabled: false });
  wingGeometry.rotateX(Math.PI / 2);
  const leftWing = new THREE.Mesh(wingGeometry, armorMat);
  leftWing.position.set(-0.32, -0.02, 0.38);
  leftWing.rotation.y = Math.PI;
  shipBody.add(leftWing);
  const rightWing = leftWing.clone();
  rightWing.scale.x = -1;
  rightWing.position.x = 0.32;
  shipBody.add(rightWing);

  for (const x of [-1, 1]) {
    const edge = new THREE.Mesh(new THREE.BoxGeometry(2.45, 0.045, 0.12), trimMat);
    edge.position.set(x * 1.72, 0.08, 0.72);
    edge.rotation.y = x * -0.18;
    shipBody.add(edge);
    const winglet = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.62, 0.72), armorMat);
    winglet.position.set(x * 2.68, 0.28, 0.18);
    winglet.rotation.z = x * -0.22;
    shipBody.add(winglet);
  }

  // Rear reactor architecture and engine nacelles.
  const reactorHousing = new THREE.Mesh(new THREE.CylinderGeometry(0.82, 0.7, 0.72, 24), armorDark);
  reactorHousing.rotation.x = Math.PI / 2;
  reactorHousing.position.z = 2.36;
  shipBody.add(reactorHousing);
  const reactorRing = new THREE.Mesh(new THREE.TorusGeometry(0.68, 0.08, 10, 32), trimMat);
  reactorRing.position.z = 2.72;
  shipBody.add(reactorRing);

  exhaustGroup = new THREE.Group();
  for (const x of [-1.08, 1.08]) {
    const pylon = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.2, 1.35), armorMat);
    pylon.position.set(x * 0.58, -0.02, 1.38);
    pylon.rotation.y = x * 0.08;
    shipBody.add(pylon);

    const nacelle = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.37, 1.82, 18), armorDark);
    nacelle.rotation.x = Math.PI / 2;
    nacelle.position.set(x, -0.02, 1.7);
    shipBody.add(nacelle);

    const band = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.045, 8, 28), trimMat);
    band.position.set(x, -0.02, 2.62);
    shipBody.add(band);

    const coreDisk = new THREE.Mesh(new THREE.CircleGeometry(0.255, 24), engineMat.clone());
    coreDisk.position.set(x, -0.02, 2.69);
    coreDisk.rotation.x = Math.PI;
    shipBody.add(coreDisk);
    shipEngineCores.push(coreDisk);

    const exhaust = new THREE.Mesh(new THREE.ConeGeometry(0.25, 2.15, 18, 1, true), exhaustMat.clone());
    exhaust.rotation.x = Math.PI / 2;
    exhaust.position.set(x, -0.02, 3.62);
    exhaust.userData.baseLength = 1;
    exhaustGroup.add(exhaust);
    const inner = new THREE.Mesh(new THREE.ConeGeometry(0.12, 1.35, 14, 1, true), engineMat.clone());
    inner.rotation.x = Math.PI / 2;
    inner.position.set(x, -0.02, 3.2);
    inner.userData.baseLength = 0.7;
    exhaustGroup.add(inner);
  }
  shipBody.add(exhaustGroup);

  const tailFin = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.18, 1.22), armorMat);
  tailFin.position.set(0, 0.72, 1.25);
  tailFin.rotation.x = -0.28;
  shipBody.add(tailFin);
  const tailEdge = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.1, 1.02), trimMat);
  tailEdge.position.set(0, 1.31, 1.38);
  tailEdge.rotation.x = -0.28;
  shipBody.add(tailEdge);

  // Procedural Pathfinder identification plate.
  const decalCanvas = document.createElement('canvas');
  decalCanvas.width = 512; decalCanvas.height = 128;
  const dctx = decalCanvas.getContext('2d');
  dctx.clearRect(0, 0, 512, 128);
  dctx.fillStyle = 'rgba(5,22,31,.76)'; dctx.fillRect(0, 0, 512, 128);
  dctx.strokeStyle = '#65d8ff'; dctx.lineWidth = 5; dctx.strokeRect(5, 5, 502, 118);
  dctx.fillStyle = '#dff8ff'; dctx.font = '700 50px monospace'; dctx.fillText('PATHFINDER-07', 28, 76);
  dctx.fillStyle = '#73f3c0'; dctx.font = '22px monospace'; dctx.fillText('ORBITLABS // JOVIAN COMMAND', 30, 108);
  const decalTexture = new THREE.CanvasTexture(decalCanvas); decalTexture.colorSpace = THREE.SRGBColorSpace;
  const decalMat = new THREE.MeshBasicMaterial({ map: decalTexture, transparent: true, depthWrite: false, side: THREE.DoubleSide });
  for (const side of [-1, 1]) {
    const decal = new THREE.Mesh(new THREE.PlaneGeometry(1.65, 0.41), decalMat);
    decal.position.set(side * 0.69, 0.08, -0.05);
    decal.rotation.y = side * Math.PI / 2;
    shipBody.add(decal);
  }

  const portLight = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 8), new THREE.MeshBasicMaterial({ color: 0xff455d }));
  portLight.position.set(-2.76, 0.12, 0.22);
  shipBody.add(portLight);
  const starboardLight = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 8), new THREE.MeshBasicMaterial({ color: 0x4dffc4 }));
  starboardLight.position.set(2.76, 0.12, 0.22);
  shipBody.add(starboardLight);
  shipRunningLights.push(portLight, starboardLight);

  shipDetailGroup = new THREE.Group();
  const antenna = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.86, 8), trimMat);
  antenna.position.set(0, 0.94, 0.15);
  shipDetailGroup.add(antenna);
  const dish = new THREE.Mesh(new THREE.SphereGeometry(0.25, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), trimMat);
  dish.scale.y = 0.22; dish.rotation.x = Math.PI; dish.position.set(0, 1.39, 0.15);
  shipDetailGroup.add(dish);
  for (const x of [-0.48, 0.48]) {
    const radiator = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.035, 1.5), armorDark);
    radiator.position.set(x, 0.39, 0.72);
    shipDetailGroup.add(radiator);
  }
  shipBody.add(shipDetailGroup);

  const rcsMaterial = new THREE.MeshBasicMaterial({ color: 0x82efff, transparent: true, opacity: 0.74, blending: THREE.AdditiveBlending, depthWrite: false });
  const rcsDefinitions = [
    { key: 'left', position: [-2.52, 0, 0.15], rotation: [0, 0, -Math.PI / 2] },
    { key: 'right', position: [2.52, 0, 0.15], rotation: [0, 0, Math.PI / 2] },
    { key: 'up', position: [0, 0.82, 0.15], rotation: [0, 0, Math.PI] },
    { key: 'down', position: [0, -0.72, 0.15], rotation: [0, 0, 0] },
  ];
  rcsDefinitions.forEach((definition) => {
    const jet = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.55, 10, 1, true), rcsMaterial.clone());
    jet.position.set(...definition.position); jet.rotation.set(...definition.rotation); jet.visible = false;
    jet.userData.channel = definition.key; shipBody.add(jet); rcsJets.push(jet);
  });

  // Low-cost local illumination improves hull readability without shadows.
  shipFillLight = new THREE.PointLight(0x77cfff, state.quality === 'low' ? 0 : 1.6, 10, 2);
  shipFillLight.position.set(0, 2.2, -1.5);
  shipBody.add(shipFillLight);
  shipEngineLight = new THREE.PointLight(0x45cfff, state.quality === 'low' ? 0 : 2.4, 9, 2);
  shipEngineLight.position.set(0, 0, 2.9);
  shipBody.add(shipEngineLight);

  ship.add(shipBody);
  scene.add(ship);
  camera.position.copy(ship.position);
}

function createPayload() {
  payload = new THREE.Group();
  const capsule = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18, 0.28, 0.82, 10),
    new THREE.MeshStandardMaterial({ color: 0xd4e1e6, metalness: 0.64, roughness: 0.28 })
  );
  payload.add(capsule);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.035, 6, 20), new THREE.MeshBasicMaterial({ color: 0x65d8ff }));
  ring.rotation.x = Math.PI / 2;
  payload.add(ring);
  payloadLight = new THREE.PointLight(0x65d8ff, 2.4, 4);
  payload.add(payloadLight);
  payload.visible = false;
  scene.add(payload);
}

function createStation() {
  station = new THREE.Group();
  const metal = new THREE.MeshStandardMaterial({ color: 0x8097a3, metalness: 0.84, roughness: 0.22 });
  const dark = new THREE.MeshStandardMaterial({ color: 0x11222d, metalness: 0.72, roughness: 0.25 });
  const solar = new THREE.MeshStandardMaterial({ color: 0x17395b, emissive: 0x0b2d4a, emissiveIntensity: 0.7, metalness: 0.48, roughness: 0.2 });

  stationCore = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 2.5, 12), metal);
  stationCore.rotation.z = Math.PI / 2;
  station.add(stationCore);

  const hub = new THREE.Mesh(new THREE.SphereGeometry(0.48, 16, 12), dark);
  station.add(hub);
  for (const y of [-1, 1]) {
    const panel = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.05, 0.9), solar);
    panel.position.y = y * 1.05;
    station.add(panel);
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.2, 0.08), metal);
    arm.position.y = y * 0.55;
    station.add(arm);
  }
  const dish = new THREE.Mesh(new THREE.SphereGeometry(0.72, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), metal);
  dish.scale.y = 0.25;
  dish.rotation.x = Math.PI / 2;
  dish.position.z = -1.25;
  station.add(dish);

  stationSignal = new THREE.PointLight(0xffbe55, 2.6, 7);
  stationSignal.position.z = -1.2;
  station.add(stationSignal);
  stationRepairRing = new THREE.Mesh(
    new THREE.TorusGeometry(1.45, 0.025, 6, 54),
    new THREE.MeshBasicMaterial({ color: 0xffbe55, transparent: true, opacity: 0.42, blending: THREE.AdditiveBlending })
  );
  stationRepairRing.rotation.x = Math.PI / 2;
  station.add(stationRepairRing);

  station.position.set(celestial.ganymede.orbitRadius, 0.4, 4.1);
  station.scale.setScalar(0.86);
  celestial.ganymede.pivot.add(station);

  createDebrisField();
}

function createDebrisField() {
  const count = state.quality === 'low' ? 28 : state.quality === 'cinematic' ? 120 : state.quality === 'high' ? 90 : 56;
  const geometry = new THREE.IcosahedronGeometry(0.08, 0);
  const material = new THREE.MeshStandardMaterial({ color: 0x4c5a60, roughness: 0.95, metalness: 0.25 });
  debrisField = new THREE.InstancedMesh(geometry, material, count);
  const dummy = new THREE.Object3D();
  for (let i = 0; i < count; i += 1) {
    const angle = Math.random() * Math.PI * 2;
    const radius = 2.1 + Math.random() * 3.5;
    dummy.position.set(Math.cos(angle) * radius, (Math.random() - 0.5) * 3.2, Math.sin(angle) * radius);
    dummy.scale.setScalar(0.4 + Math.random() * 2.3);
    dummy.rotation.set(Math.random() * 3, Math.random() * 3, Math.random() * 3);
    dummy.updateMatrix();
    debrisField.setMatrixAt(i, dummy.matrix);
  }
  station.add(debrisField);
}

function createIoPlume() {
  const count = state.quality === 'low' ? 70 : state.quality === 'cinematic' ? 300 : state.quality === 'high' ? 220 : 140;
  const positions = new Float32Array(count * 3);
  const seeds = new Float32Array(count);
  for (let i = 0; i < count; i += 1) {
    seeds[i] = Math.random();
    const angle = Math.random() * Math.PI * 2;
    const radial = Math.random() * 0.32;
    positions[i * 3] = Math.cos(angle) * radial;
    positions[i * 3 + 1] = celestial.io.radius + 0.12 + Math.random() * 2.8;
    positions[i * 3 + 2] = Math.sin(angle) * radial;
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute('seed', new THREE.BufferAttribute(seeds, 1));
  ioPlumeMaterial = new THREE.PointsMaterial({ color: 0xffd37c, size: 0.075, transparent: true, opacity: 0.78, blending: THREE.AdditiveBlending, depthWrite: false });
  ioPlume = new THREE.Points(geometry, ioPlumeMaterial);
  ioPlume.position.x = celestial.io.orbitRadius;
  celestial.io.pivot.add(ioPlume);
}

function createPhase3WorldObjects() {
  const callistoArray = new THREE.Group();
  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(0.72, 0.055, 8, 36),
    new THREE.MeshStandardMaterial({ color: 0x65d8ff, emissive: 0x0b7394, emissiveIntensity: 1.1, metalness: 0.7, roughness: 0.28 })
  );
  ring.rotation.x = Math.PI / 2;
  const mast = new THREE.Mesh(
    new THREE.CylinderGeometry(0.045, 0.06, 1.2, 8),
    new THREE.MeshStandardMaterial({ color: 0x91a9b5, metalness: 0.75, roughness: 0.3 })
  );
  mast.position.y = 0.6;
  const dish = new THREE.Mesh(
    new THREE.SphereGeometry(0.28, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2),
    new THREE.MeshStandardMaterial({ color: 0xd4e7ef, side: THREE.DoubleSide, metalness: 0.4, roughness: 0.35 })
  );
  dish.position.y = 1.25;
  dish.rotation.x = Math.PI;
  callistoArray.add(ring, mast, dish);
  callistoArray.position.set(celestial.callisto.orbitRadius + 2.1, 0.4, 0);
  celestial.callisto.pivot.add(callistoArray);

  const stormHalo = new THREE.Mesh(
    new THREE.TorusGeometry(10.45, 0.035, 8, 100),
    new THREE.MeshBasicMaterial({ color: 0xff8a62, transparent: true, opacity: 0.22, blending: THREE.AdditiveBlending })
  );
  stormHalo.rotation.x = Math.PI / 2.2;
  stormHalo.name = 'phase3-storm-halo';
  scene.add(stormHalo);
}


function createPhase4WorldObjects() {
  ganymedeOutpost = new THREE.Group();
  const outpostMetal = new THREE.MeshStandardMaterial({ color: 0xa6bbc5, metalness: 0.78, roughness: 0.27 });
  const outpostDark = new THREE.MeshStandardMaterial({ color: 0x10242f, metalness: 0.66, roughness: 0.3 });
  const habitat = new THREE.Mesh(new THREE.TorusGeometry(1.12, 0.16, 10, 54), outpostMetal);
  habitat.rotation.x = Math.PI / 2;
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 2.3, 12), outpostDark);
  hub.rotation.z = Math.PI / 2;
  const spine = new THREE.Mesh(new THREE.BoxGeometry(3.7, 0.11, 0.11), outpostMetal);
  const shield = new THREE.Mesh(new THREE.TorusGeometry(1.52, 0.028, 6, 64), new THREE.MeshBasicMaterial({ color: 0x73f3c0, transparent: true, opacity: 0.24, blending: THREE.AdditiveBlending }));
  shield.rotation.x = Math.PI / 2;
  outpostRepairRing = shield;
  outpostSignal = new THREE.PointLight(0x73f3c0, 2.8, 8);
  ganymedeOutpost.add(habitat, hub, spine, shield, outpostSignal);
  ganymedeOutpost.position.set(celestial.ganymede.orbitRadius - 1.8, 2.1, -4.8);
  ganymedeOutpost.scale.setScalar(0.82);
  celestial.ganymede.pivot.add(ganymedeOutpost);

  rescueBeacon = new THREE.Group();
  const capsule = new THREE.Mesh(new THREE.CapsuleGeometry(0.25, 0.65, 5, 10), new THREE.MeshStandardMaterial({ color: 0xd7c3a2, metalness: 0.55, roughness: 0.35 }));
  capsule.rotation.z = Math.PI / 2;
  const rescueLight = new THREE.PointLight(0xff5d6e, 3.2, 6);
  rescueBeacon.add(capsule, rescueLight);
  rescueBeacon.position.set(celestial.io.orbitRadius + 0.4, 2.7, -2.2);
  celestial.io.pivot.add(rescueBeacon);

  magnetosphereBuoys = new THREE.Group();
  for (let i = 0; i < 7; i += 1) {
    const angle = (i / 7) * Math.PI * 2;
    const buoy = new THREE.Group();
    const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.16, 0), new THREE.MeshStandardMaterial({ color: 0x7acfff, emissive: 0x164e67, emissiveIntensity: 1, metalness: 0.65, roughness: 0.2 }));
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.025, 6, 24), new THREE.MeshBasicMaterial({ color: 0x65d8ff, transparent: true, opacity: 0.6 }));
    ring.rotation.x = Math.PI / 2;
    buoy.add(core, ring);
    buoy.position.set(Math.cos(angle) * 14.5, Math.sin(angle * 2) * 2.1, Math.sin(angle) * 14.5);
    magnetosphereBuoys.add(buoy);
  }
  scene.add(magnetosphereBuoys);
  commandAsset = ganymedeOutpost;
}


function createPhase5WorldObjects() {
  blackHoleGroup = new THREE.Group();
  blackHoleGroup.position.set(-92, 14, -78);

  const coreMaterial = new THREE.MeshBasicMaterial({ color: 0x000000 });
  blackHoleCore = new THREE.Mesh(new THREE.SphereGeometry(5.15, state.quality === 'low' ? 36 : 72, state.quality === 'low' ? 24 : 48), coreMaterial);
  blackHoleGroup.add(blackHoleCore);

  const photonShell = new THREE.Mesh(
    new THREE.SphereGeometry(5.82, 58, 38),
    new THREE.MeshBasicMaterial({ color: 0x7352c9, transparent: true, opacity: 0.16, side: THREE.BackSide, blending: THREE.AdditiveBlending, depthWrite: false })
  );
  blackHoleGroup.add(photonShell);

  const makeAccretionTexture = () => {
    const canvas = document.createElement('canvas');
    canvas.width = state.quality === 'low' ? 512 : 1024;
    canvas.height = canvas.width;
    const ctx = canvas.getContext('2d');
    const c = canvas.width / 2;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.globalCompositeOperation = 'lighter';
    const bands = state.quality === 'low' ? 70 : 150;
    for (let i = 0; i < bands; i += 1) {
      const r = canvas.width * (0.19 + Math.pow(i / bands, 0.78) * 0.28);
      const start = (i * 0.37) % (Math.PI * 2);
      const span = 0.7 + (i % 9) * 0.17;
      const hot = 1 - i / bands;
      ctx.strokeStyle = `rgba(${Math.round(255)},${Math.round(90 + hot * 150)},${Math.round(45 + (1-hot) * 170)},${0.06 + hot * 0.22})`;
      ctx.lineWidth = 1 + hot * 4;
      ctx.beginPath(); ctx.arc(c, c, r, start, start + span); ctx.stroke();
    }
    const gradient = ctx.createRadialGradient(c, c, canvas.width * 0.17, c, c, canvas.width * 0.48);
    gradient.addColorStop(0, 'rgba(255,255,255,0)');
    gradient.addColorStop(.12, 'rgba(255,218,145,.32)');
    gradient.addColorStop(.34, 'rgba(255,103,59,.18)');
    gradient.addColorStop(.72, 'rgba(153,76,255,.09)');
    gradient.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = gradient; ctx.fillRect(0,0,canvas.width,canvas.height);
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.minFilter = THREE.LinearFilter; texture.magFilter = THREE.LinearFilter;
    return texture;
  };

  accretionDisks = new THREE.Group();
  const accretionTexture = makeAccretionTexture();
  for (let i = 0; i < 3; i += 1) {
    const disk = new THREE.Mesh(
      new THREE.PlaneGeometry(29 + i * 2.2, 29 + i * 2.2),
      new THREE.MeshBasicMaterial({ map: accretionTexture, transparent: true, opacity: 0.7 - i * 0.14, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false })
    );
    disk.rotation.x = Math.PI / 2 + (i - 1) * 0.035;
    disk.rotation.z = i * 0.48;
    disk.scale.y = 0.32 + i * 0.035;
    disk.userData.spin = (i % 2 ? -1 : 1) * (0.08 + i * 0.035);
    accretionDisks.add(disk);
  }
  const hotRing = new THREE.Mesh(new THREE.TorusGeometry(6.25, 0.22, 12, 128), new THREE.MeshBasicMaterial({ color: 0xffc47a, transparent: true, opacity: 0.82, blending: THREE.AdditiveBlending, depthWrite: false }));
  hotRing.rotation.x = Math.PI / 2;
  hotRing.userData.spin = 0.18;
  accretionDisks.add(hotRing);
  blackHoleGroup.add(accretionDisks);

  blackHoleLensArcs = new THREE.Group();
  const arcMaterial = new THREE.MeshBasicMaterial({ color: 0xa98cff, transparent: true, opacity: 0.2, blending: THREE.AdditiveBlending, depthWrite: false });
  for (let i = 0; i < 4; i += 1) {
    const arc = new THREE.Mesh(new THREE.TorusGeometry(8.5 + i * 1.05, 0.035 + i * 0.008, 6, 150), arcMaterial.clone());
    arc.rotation.set(i % 2 ? Math.PI / 2 : 0.18, i * 0.34, Math.PI / 2 + i * 0.19);
    arc.material.opacity = 0.24 - i * 0.035;
    blackHoleLensArcs.add(arc);
  }
  blackHoleGroup.add(blackHoleLensArcs);

  const particleCount = state.quality === 'low' ? 280 : state.quality === 'cinematic' ? 1800 : state.quality === 'high' ? 1200 : 720;
  const positions = new Float32Array(particleCount * 3);
  const colors = new Float32Array(particleCount * 3);
  for (let i = 0; i < particleCount; i += 1) {
    const radius = 6.4 + Math.pow(Math.random(), 0.72) * 10.8;
    const angle = Math.random() * Math.PI * 2;
    positions[i * 3] = Math.cos(angle) * radius;
    positions[i * 3 + 1] = (Math.random() - 0.5) * (0.18 + radius * 0.045);
    positions[i * 3 + 2] = Math.sin(angle) * radius;
    const hot = 1 - (radius - 6.4) / 10.8;
    colors[i * 3] = 0.75 + hot * 0.25;
    colors[i * 3 + 1] = 0.28 + hot * 0.6;
    colors[i * 3 + 2] = 0.32 + (1 - hot) * 0.65;
  }
  const pGeometry = new THREE.BufferGeometry();
  pGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  pGeometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  singularityParticles = new THREE.Points(pGeometry, new THREE.PointsMaterial({ size: state.quality === 'cinematic' ? 0.13 : 0.09, vertexColors: true, transparent: true, opacity: 0.72, blending: THREE.AdditiveBlending, depthWrite: false }));
  blackHoleGroup.add(singularityParticles);
  scene.add(blackHoleGroup);
  celestial.singularity = { id: 'singularity', name: 'JOVIAN BLACK HOLE', object: blackHoleCore, pivot: blackHoleGroup, radius: 10.2, speed: 0, safeDistance: 17.2, color: '#9d75ff' };

  alienOrbitPivot = new THREE.Group();
  alienOrbitPivot.position.copy(blackHoleGroup.position);
  alienMothership = new THREE.Group();
  alienMothership.name = 'AEON MOTHERSHIP PHASE 7';
  alienRotorGroups = [];
  const alienMetal = new THREE.MeshStandardMaterial({ color: 0x102f36, emissive: 0x073a3a, emissiveIntensity: 0.72, metalness: 0.9, roughness: 0.2 });
  const alienDark = new THREE.MeshStandardMaterial({ color: 0x061316, emissive: 0x05211f, emissiveIntensity: 0.5, metalness: 0.86, roughness: 0.27 });
  const alienTrim = new THREE.MeshStandardMaterial({ color: 0x7fffd2, emissive: 0x28e8b1, emissiveIntensity: 2.5, metalness: 0.42, roughness: 0.1 });

  const spine = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 1.15, 6.4, 18), alienMetal);
  spine.rotation.x = Math.PI / 2;
  alienMothership.add(spine);
  const prow = new THREE.Mesh(new THREE.ConeGeometry(1.1, 3.6, 10), alienMetal);
  prow.rotation.x = -Math.PI / 2; prow.position.z = -4.8;
  alienMothership.add(prow);
  const aft = new THREE.Mesh(new THREE.ConeGeometry(1.35, 2.3, 10), alienDark);
  aft.rotation.x = Math.PI / 2; aft.position.z = 4.25;
  alienMothership.add(aft);

  for (let i = 0; i < 5; i += 1) {
    const segment = new THREE.Mesh(new THREE.SphereGeometry(1.7 - i * 0.1, 28, 14), i % 2 ? alienDark : alienMetal);
    segment.scale.set(1.65 + i * 0.14, 0.24 + i * 0.035, 0.82);
    segment.position.z = -1.65 + i * 0.85;
    segment.rotation.y = i * 0.16;
    alienMothership.add(segment);
  }

  for (let i = 0; i < 3; i += 1) {
    const rotor = new THREE.Group();
    const radius = 2.6 + i * 1.05;
    const ring = new THREE.Mesh(new THREE.TorusGeometry(radius, 0.085 - i * 0.012, 10, 96), i === 1 ? alienTrim : alienMetal);
    ring.rotation.x = Math.PI / 2;
    rotor.add(ring);
    for (let j = 0; j < 6 + i * 2; j += 1) {
      const angle = j / (6 + i * 2) * Math.PI * 2;
      const node = new THREE.Mesh(new THREE.OctahedronGeometry(0.15 + i * 0.035, 0), alienTrim);
      node.position.set(Math.cos(angle) * radius, 0, Math.sin(angle) * radius);
      rotor.add(node);
    }
    rotor.rotation.set(i * 0.22, i * 0.15, i * 0.26);
    rotor.userData.spin = (i % 2 ? -1 : 1) * (0.18 + i * 0.08);
    alienRotorGroups.push(rotor);
    alienMothership.add(rotor);
  }

  for (let i = 0; i < 8; i += 1) {
    const angle = i / 8 * Math.PI * 2;
    const fin = new THREE.Mesh(new THREE.ConeGeometry(0.28, 2.5, 5), i % 2 ? alienMetal : alienDark);
    fin.position.set(Math.cos(angle) * 2.85, Math.sin(angle * 2) * 0.22, Math.sin(angle) * 2.85);
    fin.rotation.z = Math.PI / 2;
    fin.rotation.y = -angle;
    alienMothership.add(fin);
  }

  alienCoreLight = new THREE.PointLight(0x73f3c0, state.quality === 'low' ? 0 : 5.5, 28, 2);
  alienMothership.add(alienCoreLight);
  alienSignalRings = new THREE.Group();
  for (let i = 0; i < 3; i += 1) {
    const signal = new THREE.Mesh(new THREE.TorusGeometry(5.2 + i * 0.9, 0.03, 6, 82), new THREE.MeshBasicMaterial({ color: 0x73f3c0, transparent: true, opacity: 0.24 - i * 0.045, blending: THREE.AdditiveBlending, depthWrite: false }));
    signal.rotation.x = Math.PI / 2;
    alienSignalRings.add(signal);
  }
  alienMothership.add(alienSignalRings);

  alienEscortGroup = new THREE.Group();
  for (let i = 0; i < 4; i += 1) {
    const escort = new THREE.Group();
    const body = new THREE.Mesh(new THREE.OctahedronGeometry(0.32, 0), alienMetal);
    body.scale.z = 2.1;
    const light = new THREE.Mesh(new THREE.SphereGeometry(0.075, 8, 6), alienTrim);
    light.position.z = -0.5;
    escort.add(body, light);
    const angle = i / 4 * Math.PI * 2;
    escort.position.set(Math.cos(angle) * 6.8, Math.sin(angle * 2) * 1.1, Math.sin(angle) * 6.8);
    escort.userData.phase = angle;
    alienEscortGroup.add(escort);
  }
  alienMothership.add(alienEscortGroup);

  alienMothership.position.set(20.5, 5.2, 0);
  alienMothership.rotation.z = 0.12;
  alienMothership.scale.setScalar(1.18);
  alienOrbitPivot.add(alienMothership);
  scene.add(alienOrbitPivot);
  celestial.mothership = { id: 'mothership', name: 'AEON MOTHERSHIP', object: alienMothership, pivot: alienOrbitPivot, radius: 5.5, speed: 0.014, safeDistance: 12.5, color: '#73f3c0' };
  updateAnomalyVisibility();
}

function setupHyperjumpVisuals() {
  const container = $('#jump-streaks');
  if (!container || container.children.length) return;
  const count = 88;
  for (let i = 0; i < count; i += 1) {
    const streak = document.createElement('span');
    const angle = Math.random() * Math.PI * 2;
    const radius = 16 + Math.random() * 44;
    streak.style.setProperty('--x', `${50 + Math.cos(angle) * radius}%`);
    streak.style.setProperty('--y', `${50 + Math.sin(angle) * radius}%`);
    streak.style.setProperty('--r', `${angle}rad`);
    streak.style.setProperty('--d', `${0.6 + Math.random() * 1.5}s`);
    streak.style.setProperty('--delay', `${-Math.random() * 2}s`);
    container.appendChild(streak);
  }
}

function setupUI() {
  setupHyperjumpVisuals();
  $('#help-button').addEventListener('click', () => $('#help-dialog').showModal());
  $('#settings-button').addEventListener('click', () => $('#settings-dialog').showModal());
  $('#launch-button').addEventListener('click', () => startSimulation(false));
  $('#load-boot-button').addEventListener('click', () => startSimulation(true));
  $('#autopilot-button').addEventListener('click', toggleAutopilot);
  $('#scan-button').addEventListener('click', startScan);
  $('#payload-button').addEventListener('click', deployPayload);
  $('#service-button').addEventListener('click', startService);
  $('#emergency-button').addEventListener('click', activateStabilizer);
  $('#camera-button').addEventListener('click', cycleCamera);
  $('#hud-mode-button').addEventListener('click', cycleHudMode);
  $('#orbit-assist-button').addEventListener('click', () => toggleOrbitalAssist());
  $('#campaign-button').addEventListener('click', toggleCampaign);
  $('#research-button').addEventListener('click', toggleResearch);
  $('#research-close').addEventListener('click', toggleResearch);
  $('#crew-button').addEventListener('click', toggleCrew);
  $('#crew-close').addEventListener('click', toggleCrew);
  $('#operations-button').addEventListener('click', toggleOperations);
  $('#operations-close').addEventListener('click', toggleOperations);
  $('#codex-button').addEventListener('click', toggleCodex);
  $('#codex-close').addEventListener('click', toggleCodex);
  $('#photo-button').addEventListener('click', togglePhotoMode);
  $('#music-button').addEventListener('click', toggleMusic);
  $('#capture-button').addEventListener('click', captureFrame);
  $('#abandon-operation-button').addEventListener('click', abandonSideOperation);
  $('#operation-continue-button').addEventListener('click', () => $('#operation-completion-card').classList.add('hidden'));
  $('#anomaly-response-button').addEventListener('click', resolveAnomaly);
  $('#campaign-close').addEventListener('click', toggleCampaign);
  $('#continue-button').addEventListener('click', () => $('#completion-card').classList.add('hidden'));
  $('#next-mission-button').addEventListener('click', beginNextMission);
  $('#recover-button').addEventListener('click', recoverAtGanymede);
  $('#save-button').addEventListener('click', () => saveGame(true));
  $('#reset-save-button').addEventListener('click', resetSave);
  $('#tutorial-skip').addEventListener('click', finishTutorial);
  $('#tutorial-next').addEventListener('click', advanceTutorial);
  $('#restart-tutorial-button').addEventListener('click', () => { $('#settings-dialog').close(); startTutorial(true); });

  $$('.nav-target').forEach((button) => button.addEventListener('click', () => selectTarget(button.dataset.target)));
  $$('.instrument').forEach((button) => button.addEventListener('click', () => selectInstrument(button.dataset.instrument)));
  $$('.quality-button').forEach((button) => button.addEventListener('click', () => applyQuality(button.dataset.quality, true)));
  $$('.power-button').forEach((button) => button.addEventListener('click', () => setPowerMode(button.dataset.power)));
  setPowerMode(state.powerMode, false);

  $('#audio-toggle').checked = state.audioEnabled;
  $('#music-toggle').checked = state.musicEnabled;
  $('#adaptive-toggle').checked = state.adaptivePerformance;
  $('#music-volume').value = Math.round(state.musicVolume * 100);
  $('#music-volume-label').textContent = `${Math.round(state.musicVolume * 100)}%`;
  $('#motion-toggle').checked = state.motionEnabled;
  $('#camera-shake-toggle').checked = state.cameraShake;
  $('#invert-y-toggle').checked = state.invertY;
  $('#mouse-sensitivity').value = Math.round(state.mouseSensitivity * 100);
  $('#mouse-sensitivity-label').textContent = `${Math.round(state.mouseSensitivity * 100)}%`;
  setUiScale(state.uiScale, false);
  applyHudMode(state.hudMode, false);
  $('#orbit-assist-button').textContent = `ORBIT: ${state.orbitalAssist ? 'ASSIST' : 'OFF'}`;
  $('#orbit-guidance').classList.toggle('hidden', !state.orbitalAssist);
  $('#music-button').textContent = `MUSIC: ${state.musicEnabled ? 'ON' : 'OFF'}`;
  $('#audio-toggle').addEventListener('change', (event) => {
    state.audioEnabled = event.target.checked;
    if (state.audioEnabled) initializeAudio();
    saveGame(false);
  });
  $('#music-toggle').addEventListener('change', (event) => {
    state.musicEnabled = event.target.checked;
    if (state.musicEnabled) startGalaxyMusic(); else stopGalaxyMusic();
    $('#music-button').textContent = `MUSIC: ${state.musicEnabled ? 'ON' : 'OFF'}`;
    saveGame(false);
  });
  $('#music-volume').addEventListener('input', (event) => {
    state.musicVolume = clamp(Number(event.target.value) / 100, 0, 1);
    $('#music-volume-label').textContent = `${Math.round(state.musicVolume * 100)}%`;
    updateMusicVolume();
  });
  $('#music-volume').addEventListener('change', () => saveGame(false));
  $('#adaptive-toggle').addEventListener('change', (event) => {
    state.adaptivePerformance = event.target.checked;
    state.renderScale = 1;
    applyRendererScale();
    saveGame(false);
  });
  $('#motion-toggle').addEventListener('change', (event) => {
    state.motionEnabled = event.target.checked;
    document.body.classList.toggle('reduce-motion', !state.motionEnabled);
    saveGame(false);
  });
  $('#camera-shake-toggle').addEventListener('change', (event) => {
    state.cameraShake = event.target.checked;
    document.body.classList.toggle('reduce-camera-shake', !state.cameraShake);
    saveGame(false);
  });
  $('#invert-y-toggle').addEventListener('change', (event) => {
    state.invertY = event.target.checked;
    saveGame(false);
  });
  $('#mouse-sensitivity').addEventListener('input', (event) => {
    state.mouseSensitivity = clamp(Number(event.target.value) / 100, 0.5, 1.8);
    $('#mouse-sensitivity-label').textContent = `${Math.round(state.mouseSensitivity * 100)}%`;
  });
  $('#mouse-sensitivity').addEventListener('change', () => saveGame(false));
  $('#ui-scale').addEventListener('input', (event) => setUiScale(Number(event.target.value) / 100, false));
  $('#ui-scale').addEventListener('change', (event) => setUiScale(Number(event.target.value) / 100, true));
  document.body.classList.toggle('reduce-motion', !state.motionEnabled);
  document.body.classList.toggle('reduce-camera-shake', !state.cameraShake);

  $('#sim-canvas').addEventListener('click', () => {
    const commandViewClear = !state.mapOpen && !state.campaignOpen && !state.researchOpen && !state.crewOpen && !state.operationsOpen && !state.codexOpen;
    if (state.started && !state.failed && (state.photoMode || commandViewClear)) $('#sim-canvas').requestPointerLock?.();
  });
  document.addEventListener('pointerlockchange', () => { state.pointerLocked = document.pointerLockElement === $('#sim-canvas'); });
  document.addEventListener('mousemove', onMouseMove);
  $('#sim-canvas').addEventListener('wheel', onCameraWheel, { passive: false });
  document.addEventListener('keydown', onKeyDown);
  document.addEventListener('keyup', (event) => state.keys.delete(event.code));

  const hasSave = Boolean(localStorage.getItem(SAVE_KEY) || localStorage.getItem(LEGACY_SAVE_KEY) || localStorage.getItem(OLDER_SAVE_KEY) || localStorage.getItem(ANCIENT_SAVE_KEY) || localStorage.getItem(ORIGINAL_SAVE_KEY));
  $('#load-boot-button').disabled = !hasSave;
  $('#save-detected').classList.toggle('hidden', !hasSave);
  renderCampaign();
  renderResearch();
  renderCrew();
  renderOperations();
  renderCodex();
  resetMissionRuntime(0, false);
  updateMissionUI();
  updateSideOperationStrip();
}

function bootSequence() {
  const stages = [
    [7, 'AWAKENING PATHFINDER-07 FLIGHT CORE...', '0.024 AU', 11, 'SEARCHING', 18],
    [18, 'ALIGNING INTERGALACTIC HYPERJUMP GIMBALS...', '1.802 AU', 24, 'ACQUIRING', 22],
    [31, 'LOADING JOVIAN + SINGULARITY EPHEMERIS...', '4.771 AU', 39, 'VECTOR FOUND', 28],
    [45, 'CALIBRATING BLACK-HOLE CLOCK ARRAY...', '8.410 AU', 53, 'LENS LOCK', 36],
    [59, 'DECODING AEON MOTHERSHIP HARMONICS...', '12.775 AU', 67, 'ALIEN KEY', 43],
    [73, 'SYNCHRONIZING TWELVE-MISSION CAMPAIGN...', '18.992 AU', 79, 'STABLE', 49],
    [86, 'TUNING ADAPTIVE GT 1030 RENDER PIPELINE...', '24.840 AU', 91, 'STABLE', 55],
    [96, 'CHARGING H-12 HYPERJUMP FIELD...', '31.337 AU', 98, 'COHERENT', 61],
    [100, 'PHASE 7 VISUAL SYSTEMS NOMINAL.', '42.000 AU', 100, 'LOCKED', 64],
  ];
  stages.forEach(([progress, text, vector, coherence, lock, temperature], index) => {
    setTimeout(() => {
      $('#boot-progress-bar').style.width = `${progress}%`;
      $('#boot-status').textContent = text;
      $('#jump-vector').textContent = vector;
      $('#field-coherence').textContent = `${coherence}%`;
      $('#singularity-lock').textContent = lock;
      $('#drive-temperature').textContent = `${temperature} K`;
      if (progress === 100) {
        $('#launch-button').disabled = false;
        $('#launch-button').textContent = 'ENGAGE HYPERJUMP';
      }
    }, 140 + index * 230);
  });
}

function startSimulation(loadRequested) {
  if (state.jumpTransition) return;
  initializeAudio();
  if (state.musicEnabled) startGalaxyMusic();
  state.jumpTransition = true;
  $('#launch-button').disabled = true;
  $('#load-boot-button').disabled = true;
  $('#boot-status').textContent = 'HYPERJUMP CALIBRATION COMMITTED — HOLD VECTOR...';
  $('#boot-screen').classList.add('jump-active');
  playHyperjumpSound();
  setTimeout(() => {
    state.started = true;
    state.jumpTransition = false;
    $('#boot-screen').classList.add('dismissed');
    let loaded = false;
    if (loadRequested) loaded = loadGame();
    if (!loaded) {
      resetMissionRuntime(0, false);
      completeObjective('calibration');
      log('Pathfinder-07 hyperjump calibration complete.', 'success');
      log('Mission Control: Flight Academy is standing by for your first Europa transfer.');
    } else {
      log('Commander save restored. Phase 7 visual systems synchronized.', 'success');
    }
    beep(620, 0.12, 0.06);
    updateMissionUI();
    if (!state.tutorialCompleted && state.activeMissionIndex === 0) setTimeout(() => startTutorial(false), 650);
  }, 2100);
}

function initializeAudio() {
  if (audioContext) return;
  if (!state.audioEnabled && !state.musicEnabled) return;
  try {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    audioContext = new AudioContextClass();
    masterGain = audioContext.createGain();
    sfxGain = audioContext.createGain();
    musicGain = audioContext.createGain();
    musicFilter = audioContext.createBiquadFilter();
    masterGain.gain.value = 0.9;
    sfxGain.gain.value = 0.32;
    musicGain.gain.value = state.musicVolume * 0.22;
    musicFilter.type = 'lowpass';
    musicFilter.frequency.value = 1450;
    musicFilter.Q.value = 0.55;
    sfxGain.connect(masterGain);
    musicFilter.connect(musicGain);
    musicGain.connect(masterGain);
    masterGain.connect(audioContext.destination);
  } catch {
    state.audioEnabled = false;
    state.musicEnabled = false;
  }
}

function updateMusicVolume() {
  if (!musicGain || !audioContext) return;
  musicGain.gain.cancelScheduledValues(audioContext.currentTime);
  musicGain.gain.linearRampToValueAtTime(state.musicEnabled ? state.musicVolume * 0.22 : 0.0001, audioContext.currentTime + 0.18);
}

function startGalaxyMusic() {
  state.musicEnabled = true;
  initializeAudio();
  if (!audioContext || !musicFilter) return;
  if (audioContext.state === 'suspended') audioContext.resume();
  updateMusicVolume();
  if (musicNodes.length) return;
  const chord = [55, 82.41, 110, 164.81];
  chord.forEach((frequency, index) => {
    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();
    oscillator.type = index % 2 ? 'triangle' : 'sine';
    oscillator.frequency.value = frequency;
    oscillator.detune.value = (index - 1.5) * 4;
    gain.gain.value = 0.018 + index * 0.003;
    oscillator.connect(gain);
    gain.connect(musicFilter);
    oscillator.start();
    musicNodes.push(oscillator, gain);
  });
  const lfo = audioContext.createOscillator();
  const lfoGain = audioContext.createGain();
  lfo.frequency.value = 0.045;
  lfoGain.gain.value = 480;
  lfo.connect(lfoGain);
  lfoGain.connect(musicFilter.frequency);
  lfo.start();
  musicNodes.push(lfo, lfoGain);
  if (!musicTimer) musicTimer = window.setInterval(scheduleGalaxyPulse, 2350);
  $('#music-button').textContent = 'MUSIC: ON';
}

function scheduleGalaxyPulse() {
  if (!state.musicEnabled || !audioContext || !musicFilter || audioContext.state !== 'running') return;
  const baseNotes = state.gravityShear > 55 ? [41.2, 46.25, 55, 61.74] : [110, 123.47, 146.83, 164.81, 220, 246.94];
  const frequency = baseNotes[musicStep % baseNotes.length];
  musicStep += 1;
  const oscillator = audioContext.createOscillator();
  const gain = audioContext.createGain();
  const now = audioContext.currentTime;
  oscillator.type = state.gravityShear > 55 ? 'sawtooth' : 'sine';
  oscillator.frequency.setValueAtTime(frequency, now);
  oscillator.frequency.exponentialRampToValueAtTime(frequency * (state.gravityShear > 55 ? 0.75 : 1.5), now + 2.1);
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(state.gravityShear > 55 ? 0.024 : 0.016, now + 0.18);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 2.2);
  oscillator.connect(gain);
  gain.connect(musicFilter);
  oscillator.start(now);
  oscillator.stop(now + 2.25);
}

function stopGalaxyMusic() {
  state.musicEnabled = false;
  if (musicTimer) {
    clearInterval(musicTimer);
    musicTimer = null;
  }
  musicNodes.forEach((node) => {
    try { if (typeof node.stop === 'function') node.stop(); } catch {}
    try { node.disconnect(); } catch {}
  });
  musicNodes = [];
  updateMusicVolume();
  $('#music-button').textContent = 'MUSIC: OFF';
}

function toggleMusic() {
  if (state.musicEnabled) stopGalaxyMusic(); else startGalaxyMusic();
  $('#music-toggle').checked = state.musicEnabled;
  saveGame(false);
}

function playHyperjumpSound() {
  if (!audioContext || !sfxGain || !state.audioEnabled) return;
  if (audioContext.state === 'suspended') audioContext.resume();
  const now = audioContext.currentTime;
  const oscillator = audioContext.createOscillator();
  const gain = audioContext.createGain();
  const filter = audioContext.createBiquadFilter();
  oscillator.type = 'sawtooth';
  oscillator.frequency.setValueAtTime(42, now);
  oscillator.frequency.exponentialRampToValueAtTime(980, now + 1.8);
  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(180, now);
  filter.frequency.exponentialRampToValueAtTime(6200, now + 1.75);
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(0.18, now + 0.65);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 2.0);
  oscillator.connect(filter);
  filter.connect(gain);
  gain.connect(sfxGain);
  oscillator.start(now);
  oscillator.stop(now + 2.05);
}

function beep(frequency = 440, duration = 0.08, volume = 0.05, type = 'sine') {
  if (!state.audioEnabled || !audioContext || !sfxGain) return;
  if (audioContext.state === 'suspended') audioContext.resume();
  const oscillator = audioContext.createOscillator();
  const gain = audioContext.createGain();
  oscillator.type = type;
  oscillator.frequency.value = frequency;
  gain.gain.setValueAtTime(volume, audioContext.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.0001, audioContext.currentTime + duration);
  oscillator.connect(gain);
  gain.connect(sfxGain);
  oscillator.start();
  oscillator.stop(audioContext.currentTime + duration);
}

function selectInstrument(id) {
  if (!INSTRUMENT_LABELS[id]) return;
  state.activeInstrument = id;
  $$('.instrument').forEach((item) => item.classList.toggle('active', item.dataset.instrument === id));
  $('#instrument-state').textContent = INSTRUMENT_LABELS[id];
  log(`Instrument selected: ${INSTRUMENT_LABELS[id]}.`);
  beep(480 + Object.keys(INSTRUMENT_LABELS).indexOf(id) * 55, 0.06, 0.04);
}

function setPowerMode(mode, announce = true) {
  if (!['balanced', 'engines', 'shields', 'science'].includes(mode)) return;
  state.powerMode = mode;
  $$('.power-button').forEach((button) => button.classList.toggle('active', button.dataset.power === mode));
  $('#power-mode-label').textContent = mode.toUpperCase();
  if (announce) {
    log(`Power routing changed: ${mode.toUpperCase()}.`);
    beep(mode === 'balanced' ? 440 : mode === 'engines' ? 610 : mode === 'shields' ? 520 : 720, 0.07, 0.04);
    saveGame(false);
  }
}


function updateOrbitLineFocus(targetId = state.selectedTarget?.id || 'ship') {
  if (!orbitLines) return;
  orbitLines.children.forEach((line) => {
    const active = line.userData.targetId === targetId;
    line.visible = active;
    line.material.opacity = active ? 0.48 : 0.035;
    line.material.color.set(active ? 0x65d8ff : 0x285269);
  });
}

function updateAnomalyVisibility() {
  const anomalyUnlocked = state.unlockedMissions >= 10 || state.completedMissions.includes('jupiter-crown');
  const contactUnlocked = state.unlockedMissions >= 11 || state.completedMissions.includes('singularity-lens');
  const missionTarget = currentMission()?.target;
  const showBlackHole = anomalyUnlocked || missionTarget === 'singularity' || state.selectedTarget?.id === 'singularity';
  const showMothership = contactUnlocked || missionTarget === 'mothership' || state.selectedTarget?.id === 'mothership';
  if (blackHoleGroup) blackHoleGroup.visible = showBlackHole;
  if (alienOrbitPivot) alienOrbitPivot.visible = showMothership;
  const blackButton = document.querySelector('[data-target="singularity"]');
  const alienButton = document.querySelector('[data-target="mothership"]');
  if (blackButton) {
    blackButton.disabled = !anomalyUnlocked;
    blackButton.classList.toggle('locked-target', !anomalyUnlocked);
    blackButton.title = anomalyUnlocked ? 'Jovian singularity' : 'Unlock after Mission 09';
  }
  if (alienButton) {
    alienButton.disabled = !contactUnlocked;
    alienButton.classList.toggle('locked-target', !contactUnlocked);
    alienButton.title = contactUnlocked ? 'Aeon mothership' : 'Unlock after Mission 10';
  }
}

function resetFlightStabilityBuffers(options = {}) {
  const resetAutopilot = options.autopilot ?? true;
  const resetCamera = options.camera ?? false;
  if (resetAutopilot) {
    autopilotTrackingInitialized = false;
    autopilotTargetVelocity.set(0, 0, 0);
    autopilotDesiredVelocity.set(0, 0, 0);
    state.autopilotArrivalTimer = 0;
    state.autopilotHolding = false;
  }
  if (resetCamera) {
    chaseCameraInitialized = false;
    chaseSpringVelocity.set(0, 0, 0);
    cameraShakeOffset.set(0, 0, 0);
    // Phase 7.1 accidentally shadowed the global camera with a boolean option.
    // Referencing the actual renderer camera prevents startup from crashing.
    if (camera?.position) camera.position.sub(cameraAppliedShakeOffset);
    cameraAppliedShakeOffset.set(0, 0, 0);
    chaseCollisionDistance = state.thirdPersonDistance;
  }
}

function selectTarget(id) {
  if (id === 'singularity' && state.unlockedMissions < 10) { log('Anomaly coordinates remain encrypted until Mission 09 is complete.', 'warning'); return; }
  if (id === 'mothership' && state.unlockedMissions < 11) { log('Alien carrier telemetry remains classified until Mission 10 is complete.', 'warning'); return; }
  if (id === 'ship') {
    state.selectedTarget = null;
    state.selectedTargetName = 'FREE FLIGHT';
    state.autopilot = false;
    state.orbitalAssist = false;
    $('#orbit-guidance').classList.add('hidden');
    $('#orbit-assist-button').textContent = 'ORBIT: OFF';
  } else {
    state.selectedTarget = celestial[id];
    state.selectedTargetName = celestial[id].name;
    if (id === currentMission().target) completeObjective('select');
  }
  resetFlightStabilityBuffers({ autopilot: true, camera: false });
  $$('.nav-target').forEach((button) => button.classList.toggle('active', button.dataset.target === id));
  $('#target-value').textContent = state.selectedTargetName;
  $('#target-label').textContent = state.selectedTargetName;
  updateAutopilotUI();
  updateOrbitLineFocus(id);
  updateAnomalyVisibility();
  updateMissionUI();
  log(`Navigation target set: ${state.selectedTargetName}.`);
  beep(520, 0.05, 0.035);
}

function toggleAutopilot() {
  if (!state.selectedTarget) {
    log('Autopilot denied: select a celestial target first.', 'warning');
    beep(160, 0.12, 0.06, 'square');
    return;
  }
  state.autopilot = !state.autopilot;
  resetFlightStabilityBuffers({ autopilot: true, camera: false });
  if (state.autopilot && state.orbitalAssist) {
    state.orbitalAssist = false;
    $('#orbit-guidance').classList.add('hidden');
    $('#orbit-assist-button').textContent = 'ORBIT: OFF';
  }
  updateAutopilotUI();
  log(`Autopilot ${state.autopilot ? 'engaged' : 'disengaged'} for ${state.selectedTargetName}.`);
  beep(state.autopilot ? 720 : 330, 0.08, 0.05);
}

function updateAutopilotUI() {
  $('#autopilot-state').textContent = state.autopilot ? (state.autopilotHolding ? 'STATION KEEP' : 'AUTOPILOT') : 'MANUAL';
  $('#autopilot-button').textContent = state.autopilot ? 'DISENGAGE AUTOPILOT' : 'ENGAGE AUTOPILOT';
}

function resetMissionRuntime(index, preservePosition = true) {
  state.activeMissionIndex = clamp(index, 0, CAMPAIGN.length - 1);
  state.objectiveStates = {};
  currentMission().objectives.forEach((objective) => { state.objectiveStates[objective.id] = false; });
  state.scanProgress = 0;
  state.scanActive = false;
  state.scanContext = 'mission';
  state.payloadDeployed = false;
  state.transmission = 0;
  state.serviceActive = false;
  state.serviceProgress = 0;
  state.missionComplete = false;
  state.missionUiSignature = '';
  state.anomaly.active = false;
  state.anomaly.type = null;
  state.anomaly.remaining = 0;
  state.anomaly.nextAt = state.elapsed + 38 + Math.random() * 24;
  $('#anomaly-card').classList.add('hidden');
  payload.visible = false;
  stationSignal.color.setHex(0xffbe55);
  stationSignal.intensity = 2.6;
  stationRepairRing.material.color.setHex(0xffbe55);
  stationRepairRing.material.opacity = 0.42;
  outpostSignal.color.setHex(0x73f3c0);
  outpostSignal.intensity = 2.2;
  outpostRepairRing.material.color.setHex(0x73f3c0);
  outpostRepairRing.material.opacity = 0.24;
  $('#completion-card').classList.add('hidden');
  $('#failure-card').classList.add('hidden');
  state.failed = false;

  if (!preservePosition) {
    ship.position.set(0, 2.4, 38.5);
    ship.rotation.set(0, 0, 0);
    state.shipVelocity.set(0, 0, 0);
    resetFlightStabilityBuffers({ autopilot: true, camera: true });
  }

  selectInstrument(currentMission().instrument);
  selectTarget('ship');
  renderCampaign();
  updateMissionUI();
}

function activateMission(index) {
  if (index >= state.unlockedMissions) {
    log('Mission locked. Complete the previous expedition first.', 'warning');
    return;
  }
  resetMissionRuntime(index, true);
  if (index === 0 && state.started) completeObjective('calibration');
  toggleCampaign(false);
  log(`${currentMission().number}: ${currentMission().title} activated.`, 'success');
  beep(760, 0.12, 0.06);
}

function completeObjective(id) {
  if (!(id in state.objectiveStates) || state.objectiveStates[id]) return;
  state.objectiveStates[id] = true;
  updateMissionUI();
  beep(820, 0.07, 0.045);
}

function renderObjectives() {
  const mission = currentMission();
  const currentIndex = mission.objectives.findIndex((objective) => !state.objectiveStates[objective.id]);
  $('#mission-objectives').innerHTML = mission.objectives.map((objective, index) => {
    const done = state.objectiveStates[objective.id];
    return `<div class="objective ${done ? 'complete' : index === currentIndex ? 'current' : ''}">
      <span class="check">${done ? '✓' : index === currentIndex ? '•' : ''}</span>
      <span>${objective.text}</span>
    </div>`;
  }).join('');
}

function updateMissionUI() {
  const mission = currentMission();
  const current = mission.objectives.find((objective) => !state.objectiveStates[objective.id]);
  const signature = [
    state.activeMissionIndex,
    state.missionComplete,
    state.scienceScore,
    state.completedMissions.length,
    ...mission.objectives.map((objective) => Number(Boolean(state.objectiveStates[objective.id]))),
  ].join(':');

  if (signature !== state.missionUiSignature) {
    state.missionUiSignature = signature;
    $('#mission-number').textContent = mission.number;
    $('#mission-title').textContent = mission.title;
    $('#mission-brief').textContent = current ? current.brief : 'Primary mission objectives complete.';
    $('#mission-status').textContent = state.missionComplete ? 'COMPLETE' : 'ACTIVE';
    $('#mission-status').style.color = state.missionComplete ? 'var(--green)' : '';
    $('#science-score').textContent = String(state.scienceScore).padStart(6, '0');
    $('#campaign-progress').textContent = `${state.completedMissions.length} / ${CAMPAIGN.length}`;
    renderObjectives();
    $('#payload-button').classList.toggle('hidden', !mission.payload);
    $('#service-button').classList.toggle('hidden', !mission.serviceAsset);
    $('#payload-button').textContent = `P — DEPLOY ${mission.payload || 'PAYLOAD'}`;
  }

  $('#payload-button').disabled = !state.objectiveStates.scan || state.payloadDeployed || state.targetDistance > mission.deployRange;
  $('#service-button').disabled = !mission.serviceAsset || !state.objectiveStates.scan || state.serviceActive || getServiceDistance(mission) > mission.deployRange;

  const sideActive = Boolean(state.activeSideOperation && state.scanContext === 'side');
  const operationProgress = sideActive ? state.sideOperationProgress : state.serviceActive || state.objectiveStates.service ? state.serviceProgress : state.scanProgress;
  $('#scan-label').textContent = sideActive ? 'SIDE OPERATION SCAN' : state.serviceActive || state.objectiveStates.service ? 'SERVICE COMPLETION' : 'SCAN COMPLETION';
  $('#scan-value').textContent = `${Math.floor(operationProgress)}%`;
  $('#scan-bar').style.width = `${operationProgress}%`;
  $('#scan-button').disabled = state.scanActive || (!state.activeSideOperation && (state.objectiveStates.scan || state.missionComplete));
}

function startScan() {
  if (state.scanActive) return;
  const side = state.activeSideOperation;
  if (side) {
    if (!state.selectedTarget || state.selectedTarget.id !== side.target || state.targetDistance > side.range) {
      log(`Side operation requires ${celestial[side.target].name} within ${Math.round(side.range * 1000).toLocaleString()} km.`, 'warning');
      beep(170, 0.12, 0.06, 'square');
      return;
    }
    if (state.activeInstrument !== side.instrument) {
      log(`Side operation requires ${INSTRUMENT_LABELS[side.instrument]}.`, 'warning');
      beep(170, 0.12, 0.06, 'square');
      return;
    }
    state.scanContext = 'side';
    state.scanActive = true;
    $('#instrument-state').textContent = 'FIELD OP SCANNING';
    log(`${side.title}: field scan initiated.`);
    return;
  }

  const mission = currentMission();
  if (state.objectiveStates.scan || state.missionComplete) return;
  if (!state.selectedTarget || state.selectedTarget.id !== mission.target || state.targetDistance > mission.scanRange) {
    log(`Scan unavailable: target ${celestial[mission.target].name} within ${Math.round(mission.scanRange * 1000).toLocaleString()} km.`, 'warning');
    beep(170, 0.12, 0.06, 'square');
    return;
  }
  if (state.activeInstrument !== mission.instrument) {
    const required = INSTRUMENT_LABELS[mission.instrument];
    log(`Mission scan requires ${required}.`, 'warning');
    beep(170, 0.12, 0.06, 'square');
    return;
  }
  state.scanContext = 'mission';
  state.scanActive = true;
  $('#instrument-state').textContent = 'SCANNING';
  log(`${mission.title}: scientific scan initiated. Hold survey position.`);
  beep(670, 0.1, 0.045);
}

function deployPayload() {
  const mission = currentMission();
  if (!mission.payload || state.payloadDeployed || !state.objectiveStates.scan || state.targetDistance > mission.deployRange) {
    log('Payload deployment conditions not satisfied.', 'warning');
    beep(160, 0.12, 0.06, 'square');
    return;
  }
  state.payloadDeployed = true;
  payload.visible = true;
  payload.position.copy(ship.position);
  payload.quaternion.copy(ship.quaternion);
  const payloadColor = ['io', 'io-rescue'].includes(mission.id) ? 0xffbe55 : ['jupiter-storm', 'jupiter-crown'].includes(mission.id) ? 0xff705d : mission.id === 'europa-abyss' || mission.id === 'mothership-contact' ? 0x73f3c0 : ['singularity-lens', 'hyperjump-finale'].includes(mission.id) ? 0xb78cff : 0x65d8ff;
  payloadLight.color.setHex(payloadColor);
  payload.children[1].material.color.setHex(payloadColor);
  completeObjective('deploy');
  log(`${mission.payload} deployed. Establishing autonomous telemetry.`);
  beep(900, 0.16, 0.065);
}

function startService() {
  const mission = currentMission();
  const asset = getServiceAsset(mission);
  if (!mission.serviceAsset || !asset || !state.objectiveStates.scan || state.serviceActive || getServiceDistance(mission) > mission.deployRange) {
    log('Service link unavailable. Complete diagnosis and move closer to the assigned infrastructure.', 'warning');
    beep(160, 0.12, 0.06, 'square');
    return;
  }
  state.serviceActive = true;
  state.autopilot = false;
  state.shipVelocity.multiplyScalar(0.25);
  completeObjective('service');
  const ring = mission.serviceAsset === 'outpost' ? outpostRepairRing : stationRepairRing;
  ring.material.color.setHex(0x65d8ff);
  log(`Service link established with ${mission.serviceAsset === 'outpost' ? 'Aurora outpost' : 'Ganymede relay'}.`, 'success');
  beep(880, 0.13, 0.06);
}

function activateStabilizer() {
  if (state.stabilizerCooldown > 0 || state.systems.power < 15 || state.failed) {
    log('Emergency stabilizer unavailable: recharge cycle incomplete or power too low.', 'warning');
    return;
  }
  state.systems.power = Math.max(0, state.systems.power - 15);
  state.systems.shield = Math.min(100, state.systems.shield + (hasUpgrade('shieldMatrix') ? 32 : 22) * crewMultiplier('repair'));
  state.systems.heat = Math.min(100, state.systems.heat + 12);
  state.stabilizerCooldown = 25;
  if (state.storm.active) state.storm.remaining = Math.min(state.storm.remaining, 4);
  state.shipVelocity.multiplyScalar(0.55);
  log('Emergency stabilizer fired. Shield field reinforced and velocity damped.', 'success');
  beep(980, 0.22, 0.08, 'sawtooth');
}

function cycleCamera() {
  const modes = ['cockpit', 'third-person', 'command'];
  state.cameraIndex = (state.cameraIndex + 1) % modes.length;
  state.cameraMode = modes[state.cameraIndex];
  resetFlightStabilityBuffers({ autopilot: false, camera: true });
  const label = state.cameraMode === 'third-person' ? 'THIRD PERSON' : state.cameraMode.toUpperCase();
  $('#camera-mode').textContent = label;
  $('#camera-button').textContent = `CAM: ${label}`;
  log(`Camera mode: ${label}.`);
}

function onKeyDown(event) {
  state.keys.add(event.code);
  if (event.repeat) return;
  const targetKeys = { Digit0: 'ship', Digit1: 'jupiter', Digit2: 'europa', Digit3: 'io', Digit4: 'ganymede', Digit5: 'callisto', KeyN: 'singularity', KeyY: 'mothership' };
  if (targetKeys[event.code]) selectTarget(targetKeys[event.code]);
  if (event.code === 'KeyG') toggleAutopilot();
  if (event.code === 'KeyX') startScan();
  if (event.code === 'KeyP') deployPayload();
  if (event.code === 'KeyR') startService();
  if (event.code === 'KeyF') activateStabilizer();
  if (event.code === 'KeyB') resolveAnomaly();
  if (event.code === 'Digit6') setPowerMode('balanced');
  if (event.code === 'Digit7') setPowerMode('engines');
  if (event.code === 'Digit8') setPowerMode('shields');
  if (event.code === 'Digit9') setPowerMode('science');
  if (event.code === 'KeyV') cycleCamera();
  if (event.code === 'KeyM') toggleMap();
  if (event.code === 'KeyL') toggleCampaign();
  if (event.code === 'KeyU') toggleResearch();
  if (event.code === 'KeyJ') toggleCrew();
  if (event.code === 'KeyO') toggleOperations();
  if (event.code === 'KeyK') toggleCodex();
  if (event.code === 'KeyT') togglePhotoMode();
  if (event.code === 'KeyI') toggleMusic();
  if (event.code === 'Enter') toggleOrbitalAssist();
  if (event.code === 'Tab') { event.preventDefault(); cycleHudMode(); }
  if (event.code === 'Backquote') toggleProfiler();
  if (event.code === 'Home') {
    state.thirdPersonDistance = 8.6;
    state.thirdPersonHeight = 2.65;
    state.freeLookYaw = 0;
    state.freeLookPitch = 0;
    resetFlightStabilityBuffers({ autopilot: false, camera: true });
    log('Third-person stabilized chase camera reset.');
  }
  if (event.code === 'Space' && state.photoMode) {
    event.preventDefault();
    captureFrame();
  }
  if (event.code === 'KeyH') $('#help-dialog').showModal();
}

function onMouseMove(event) {
  if (!state.pointerLocked || state.failed || (state.autopilot && !state.photoMode)) return;
  const sensitivity = 0.00155 * state.mouseSensitivity;
  const freeLook = state.keys.has('AltLeft') || state.keys.has('AltRight');
  if (freeLook && state.cameraMode === 'third-person') {
    state.freeLookYaw = clamp(state.freeLookYaw - event.movementX * sensitivity, -1.65, 1.65);
    state.freeLookPitch = clamp(state.freeLookPitch - event.movementY * sensitivity, -0.75, 0.72);
    return;
  }
  const verticalDirection = state.invertY ? -1 : 1;
  state.lookVelocityX = clamp(state.lookVelocityX + event.movementX * sensitivity, -0.12, 0.12);
  state.lookVelocityY = clamp(state.lookVelocityY + event.movementY * sensitivity * verticalDirection, -0.10, 0.10);
}

function onCameraWheel(event) {
  if (!state.started || state.cameraMode !== 'third-person') return;
  event.preventDefault();
  state.thirdPersonDistance = clamp(state.thirdPersonDistance + Math.sign(event.deltaY) * 0.8, 5.4, 15.5);
  state.thirdPersonHeight = clamp(1.45 + state.thirdPersonDistance * 0.14, 1.4, 4.2);
  $('#camera-button').textContent = `CAM: THIRD PERSON · ${state.thirdPersonDistance.toFixed(1)}M`;
}

function toggleMap(force) {
  state.mapOpen = typeof force === 'boolean' ? force : !state.mapOpen;
  $('#map-overlay').classList.toggle('hidden', !state.mapOpen);
  if (state.mapOpen && document.pointerLockElement) document.exitPointerLock();
}

function toggleCampaign(force) {
  state.campaignOpen = typeof force === 'boolean' ? force : !state.campaignOpen;
  if (state.campaignOpen) closeCommandOverlays('campaign');
  $('#campaign-overlay').classList.toggle('hidden', !state.campaignOpen);
  if (state.campaignOpen && document.pointerLockElement) document.exitPointerLock();
  if (state.campaignOpen) renderCampaign();
}

function toggleResearch(force) {
  state.researchOpen = typeof force === 'boolean' ? force : !state.researchOpen;
  if (state.researchOpen) closeCommandOverlays('research');
  $('#research-overlay').classList.toggle('hidden', !state.researchOpen);
  if (state.researchOpen && document.pointerLockElement) document.exitPointerLock();
  if (state.researchOpen) renderResearch();
}


function closeCommandOverlays(except = '') {
  const handlers = [
    ['campaign', state.campaignOpen, () => toggleCampaign(false)],
    ['research', state.researchOpen, () => toggleResearch(false)],
    ['crew', state.crewOpen, () => toggleCrew(false)],
    ['operations', state.operationsOpen, () => toggleOperations(false)],
    ['codex', state.codexOpen, () => toggleCodex(false)],
    ['map', state.mapOpen, () => toggleMap(false)],
  ];
  handlers.forEach(([name, open, close]) => { if (name !== except && open) close(); });
}

function toggleCrew(force) {
  state.crewOpen = typeof force === 'boolean' ? force : !state.crewOpen;
  if (state.crewOpen) closeCommandOverlays('crew');
  $('#crew-overlay').classList.toggle('hidden', !state.crewOpen);
  if (state.crewOpen && document.pointerLockElement) document.exitPointerLock();
  if (state.crewOpen) renderCrew();
}

function renderCrew() {
  const morale = Math.round(state.crewMetrics.morale);
  const fatigue = Math.round(state.crewMetrics.fatigue);
  const condition = fatigue > 82 || morale < 25 ? 'CRITICAL' : fatigue > 62 || morale < 48 ? 'STRAINED' : 'NOMINAL';
  $('#crew-morale').textContent = `${morale}%`;
  $('#crew-fatigue').textContent = `${fatigue}%`;
  $('#crew-status').textContent = condition;
  $('#crew-condition').textContent = condition;
  $('#crew-condition').style.color = condition === 'CRITICAL' ? 'var(--red)' : condition === 'STRAINED' ? 'var(--amber)' : 'var(--green)';
  $('#crew-list').innerHTML = CREW.map((member) => {
    const active = member.id === state.activeCrew;
    return `<article class="crew-card ${active ? 'active' : ''}">
      <div class="crew-avatar">${member.initials}</div>
      <div><span>${member.role}</span><h3>${member.name}</h3><p>${member.bonus}</p></div>
      <button class="secondary-button crew-select-button" data-crew="${member.id}" ${active ? 'disabled' : ''}>${active ? 'ACTIVE LEAD' : 'ASSIGN LEAD'}</button>
    </article>`;
  }).join('');
  $$('.crew-select-button').forEach((button) => button.addEventListener('click', () => selectCrewLead(button.dataset.crew)));
  const member = activeCrewMember();
  $('#crew-lead-label').textContent = member.name.replace(/^(COMMANDER|LT\.|DR\.)\s+/, '');
  $('#crew-bonus-label').textContent = member.bonus;
  $('#crew-button').textContent = `CREW: ${member.id.toUpperCase()}`;
}

function selectCrewLead(id) {
  if (!CREW.some((member) => member.id === id)) return;
  state.activeCrew = id;
  const member = activeCrewMember();
  log(`${member.name} assigned as active mission specialist.`, 'success');
  state.crewMetrics.morale = Math.min(100, state.crewMetrics.morale + 1);
  renderCrew();
  saveGame(false);
}

function toggleOperations(force) {
  state.operationsOpen = typeof force === 'boolean' ? force : !state.operationsOpen;
  if (state.operationsOpen) closeCommandOverlays('operations');
  $('#operations-overlay').classList.toggle('hidden', !state.operationsOpen);
  if (state.operationsOpen && document.pointerLockElement) document.exitPointerLock();
  if (state.operationsOpen) renderOperations();
}

function renderOperations() {
  $('#operations-total').textContent = state.sideOpsCompleted.toLocaleString();
  $('#operations-completed').textContent = state.sideOpsCompleted.toLocaleString();
  $('#abandon-operation-button').disabled = !state.activeSideOperation;
  $('#operations-list').innerHTML = SIDE_OPERATIONS.map((operation) => {
    const active = state.activeSideOperation?.id === operation.id;
    const blocked = Boolean(state.activeSideOperation && !active);
    return `<article class="operation-card ${active ? 'active' : ''}">
      <span>${celestial[operation.target]?.name || operation.target.toUpperCase()} // ${INSTRUMENT_LABELS[operation.instrument]}</span>
      <h3>${operation.title}</h3><p>${operation.description}</p>
      <div><strong>+${operation.reward.toLocaleString()} SCIENCE</strong><small>+${operation.morale}% MORALE</small></div>
      <button class="secondary-button operation-accept-button" data-operation="${operation.id}" ${blocked || active ? 'disabled' : ''}>${active ? 'ACTIVE CONTRACT' : blocked ? 'ANOTHER OP ACTIVE' : 'ACCEPT CONTRACT'}</button>
    </article>`;
  }).join('');
  $$('.operation-accept-button').forEach((button) => button.addEventListener('click', () => acceptSideOperation(button.dataset.operation)));
  updateSideOperationStrip();
}

function acceptSideOperation(id) {
  const operation = SIDE_OPERATIONS.find((item) => item.id === id);
  if (!operation || state.activeSideOperation) return;
  state.activeSideOperation = operation;
  state.sideOperationProgress = 0;
  state.scanContext = 'side';
  selectInstrument(operation.instrument);
  selectTarget(operation.target);
  toggleOperations(false);
  updateSideOperationStrip();
  log(`Side operation accepted: ${operation.title}.`, 'success');
  saveGame(false);
}

function abandonSideOperation() {
  if (!state.activeSideOperation) return;
  log(`Side operation abandoned: ${state.activeSideOperation.title}.`, 'warning');
  state.activeSideOperation = null;
  state.sideOperationProgress = 0;
  state.scanActive = false;
  state.scanContext = 'mission';
  updateSideOperationStrip();
  renderOperations();
  saveGame(false);
}

function updateSideOperationStrip() {
  const operation = state.activeSideOperation;
  $('#side-operation-strip').classList.toggle('hidden', !operation);
  if (!operation) return;
  $('#side-operation-title').textContent = operation.title;
  $('#side-operation-objective').textContent = `${celestial[operation.target].name} · ${INSTRUMENT_LABELS[operation.instrument]} · ${Math.floor(state.sideOperationProgress)}%`;
}

function completeSideOperation() {
  const operation = state.activeSideOperation;
  if (!operation) return;
  const specialistBonus = state.activeCrew === 'scientist' ? 1.15 : 1;
  const reward = Math.round(operation.reward * specialistBonus);
  state.scienceScore += reward;
  state.sideOpsCompleted += 1;
  state.crewMetrics.morale = Math.min(100, state.crewMetrics.morale + operation.morale);
  state.crewMetrics.fatigue = Math.min(100, state.crewMetrics.fatigue + 3);
  $('#operation-completion-title').textContent = operation.title;
  $('#operation-completion-copy').textContent = `${operation.description} The supplemental data package has been accepted by Jovian Mission Control.`;
  $('#operation-completion-reward').textContent = `+${reward.toLocaleString()}`;
  $('#operation-morale-reward').textContent = `+${operation.morale}%`;
  $('#operation-completion-total').textContent = state.sideOpsCompleted.toLocaleString();
  $('#operation-completion-card').classList.remove('hidden');
  log(`Field contract complete: ${operation.title}.`, 'success');
  state.activeSideOperation = null;
  state.sideOperationProgress = 0;
  state.scanContext = 'mission';
  evaluateAchievements();
  updateSideOperationStrip();
  renderOperations();
  renderCodex();
  saveGame(false);
  beep(1080, 0.25, 0.07);
}

function toggleCodex(force) {
  state.codexOpen = typeof force === 'boolean' ? force : !state.codexOpen;
  if (state.codexOpen) closeCommandOverlays('codex');
  $('#codex-overlay').classList.toggle('hidden', !state.codexOpen);
  if (state.codexOpen && document.pointerLockElement) document.exitPointerLock();
  if (state.codexOpen) renderCodex();
}

function evaluateAchievements() {
  ACHIEVEMENTS.forEach((achievement) => {
    if (achievement.test(state) && !state.achievements.includes(achievement.id)) {
      state.achievements.push(achievement.id);
      log(`Achievement unlocked: ${achievement.title}.`, 'success');
    }
  });
}

function renderCodex() {
  evaluateAchievements();
  const entries = CODEX_ENTRIES.filter((entry) => entry.unlock(state));
  $('#codex-count').textContent = `${entries.length} / ${CODEX_ENTRIES.length}`;
  $('#achievement-count').textContent = `${state.achievements.length} / ${ACHIEVEMENTS.length}`;
  const entryCards = entries.map((entry) => `<article class="codex-card"><span>${entry.category}</span><h3>${entry.title}</h3><p>${entry.copy}</p></article>`).join('');
  const achievements = ACHIEVEMENTS.map((achievement) => {
    const unlocked = state.achievements.includes(achievement.id);
    return `<article class="codex-card achievement ${unlocked ? 'unlocked' : 'locked'}"><span>ACHIEVEMENT</span><h3>${unlocked ? achievement.title : 'CLASSIFIED'}</h3><p>${unlocked ? achievement.copy : 'Complete additional Jovian objectives to unlock this record.'}</p></article>`;
  }).join('');
  $('#codex-list').innerHTML = entryCards + achievements;
}

function togglePhotoMode(force) {
  state.photoMode = typeof force === 'boolean' ? force : !state.photoMode;
  if (state.photoMode) closeCommandOverlays('photo');
  document.body.classList.toggle('photo-mode', state.photoMode);
  $('#photo-hud').classList.toggle('hidden', !state.photoMode);
  $('#photo-button').textContent = state.photoMode ? 'EXIT PHOTO' : 'PHOTO';
  if (state.photoMode) $('#sim-canvas').requestPointerLock?.();
  else if (document.pointerLockElement) document.exitPointerLock();
  log(`Photo mode ${state.photoMode ? 'enabled' : 'disabled'}.`);
}

function captureFrame() {
  renderer.render(scene, camera);
  try {
    const link = document.createElement('a');
    link.download = `orbitlabs-phase4-${Date.now()}.png`;
    link.href = renderer.domElement.toDataURL('image/png');
    link.click();
    $('#autosave-indicator').textContent = 'FRAME CAPTURED';
    $('#autosave-indicator').classList.remove('hidden');
    setTimeout(() => { $('#autosave-indicator').classList.add('hidden'); $('#autosave-indicator').textContent = 'COMMANDER DATA SAVED'; }, 1400);
  } catch {
    log('Frame capture unavailable in this browser.', 'warning');
  }
}

function updateCrew(dt) {
  if (!state.started || state.failed) return;
  const activeWork = state.thrusting || state.scanActive || state.serviceActive || state.anomaly.active;
  state.crewMetrics.fatigue = clamp(state.crewMetrics.fatigue + dt * (activeWork ? 0.018 : -0.009), 0, 100);
  const ganymedeDistance = ship.position.distanceTo(celestial.ganymede.object.getWorldPosition(tempVec));
  if (ganymedeDistance < 9.5 && !activeWork) {
    state.crewMetrics.fatigue = Math.max(0, state.crewMetrics.fatigue - dt * 0.04);
    state.crewMetrics.morale = Math.min(100, state.crewMetrics.morale + dt * 0.012 * crewMultiplier('emergency'));
    if (hasUpgrade('repairDrones')) state.systems.hull = Math.min(100, state.systems.hull + dt * 0.08 * crewMultiplier('repair'));
  }
  if (state.radiation > 78) state.crewMetrics.morale = Math.max(0, state.crewMetrics.morale - dt * 0.014);
  state.crewUiTimer += dt;
  if (state.crewUiTimer >= 0.5) { state.crewUiTimer = 0; renderCrew(); }
}

function renderResearch() {
  $('#research-science').textContent = state.scienceScore.toLocaleString();
  $('#research-list').innerHTML = UPGRADES.map((upgrade) => {
    const owned = hasUpgrade(upgrade.id);
    const affordable = state.scienceScore >= upgrade.cost;
    return `<article class="research-card ${owned ? 'owned' : ''}">
      <header><h3>${upgrade.name}</h3><span class="cost">${owned ? 'INSTALLED' : `${upgrade.cost.toLocaleString()} SCIENCE`}</span></header>
      <p>${upgrade.description}</p>
      <span class="effect">${upgrade.effect}</span>
      <button class="secondary-button research-buy-button" data-upgrade="${upgrade.id}" ${owned || !affordable ? 'disabled' : ''}>${owned ? 'INSTALLED' : affordable ? 'INSTALL UPGRADE' : 'INSUFFICIENT SCIENCE'}</button>
    </article>`;
  }).join('');
  $$('.research-buy-button').forEach((button) => button.addEventListener('click', () => purchaseUpgrade(button.dataset.upgrade)));
}

function purchaseUpgrade(id) {
  const upgrade = UPGRADES.find((item) => item.id === id);
  if (!upgrade || hasUpgrade(id) || state.scienceScore < upgrade.cost) return;
  state.scienceScore -= upgrade.cost;
  state.purchasedUpgrades.push(id);
  if (id === 'shieldMatrix') state.systems.shield = Math.min(100, state.systems.shield + 18);
  if (id === 'ionDrive') state.systems.fuel = Math.min(100, state.systems.fuel + 12);
  if (id === 'quantumLink') state.connection = Math.min(100, state.connection + 15);
  if (id === 'scienceCore') state.systems.power = Math.min(100, state.systems.power + 10);
  if (id === 'repairDrones') state.systems.hull = Math.min(100, state.systems.hull + 20);
  if (id === 'reactorCore') { state.systems.power = 100; state.systems.heat = Math.max(12, state.systems.heat - 20); }
  log(`R&D upgrade installed: ${upgrade.name}.`, 'success');
  beep(1120, 0.28, 0.075);
  renderResearch();
  evaluateAchievements();
  renderCodex();
  updateMissionUI();
  saveGame(false);
}

function renderCampaign() {
  $('#campaign-list').innerHTML = CAMPAIGN.map((mission, index) => {
    const locked = index >= state.unlockedMissions;
    const complete = state.completedMissions.includes(mission.id);
    const active = index === state.activeMissionIndex && !state.missionComplete;
    const buttonLabel = locked ? 'LOCKED' : active ? 'ACTIVE MISSION' : complete ? 'REPLAY MISSION' : 'BEGIN MISSION';
    return `<article class="mission-card ${locked ? 'locked' : ''} ${active ? 'active' : ''}">
      <span class="mission-index">${mission.number} // ${mission.target.toUpperCase()}</span>
      <h3>${mission.title}</h3>
      <p>${mission.summary}</p>
      <ul>
        <li>Required: ${INSTRUMENT_LABELS[mission.instrument]}</li>
        <li>Reward: ${mission.reward.toLocaleString()} science</li>
        <li>Status: ${complete ? 'COMPLETED' : locked ? 'LOCKED' : active ? 'ACTIVE' : 'AVAILABLE'}</li>
      </ul>
      <button class="secondary-button campaign-mission-button" data-index="${index}" ${locked || active ? 'disabled' : ''}>${buttonLabel}</button>
    </article>`;
  }).join('');
  $$('.campaign-mission-button').forEach((button) => button.addEventListener('click', () => activateMission(Number(button.dataset.index))));
  $('#discovery-list').innerHTML = state.discoveries.length
    ? state.discoveries.map((item) => `<span class="discovery-chip">${item}</span>`).join('')
    : 'No discoveries archived.';
}

function log(message, type = 'info') {
  state.logs.unshift({ time: formatTime(state.elapsed), message, type });
  state.logs = state.logs.slice(0, 6);
  $('#event-log').innerHTML = state.logs.map((entry) => `<p class="${entry.type}"><time>${entry.time}</time>${entry.message}</p>`).join('');
}

function updateCelestial(dt) {
  jupiter.rotation.y += dt * 0.035;
  jupiterClouds.rotation.y += dt * 0.049;
  jupiterAuroraNorth.rotation.z += dt * 0.07;
  jupiterAuroraSouth.rotation.z -= dt * 0.06;
  jupiterGlow.material.opacity = 0.085 + Math.sin(state.elapsed * 0.65) * 0.012;

  for (const [id, body] of Object.entries(celestial)) {
    if (id === 'jupiter') continue;
    body.pivot.rotation.y += dt * body.speed;
    body.object.rotation.y += dt * 0.13;
  }
  stars.rotation.y += dt * 0.0007;
  station.rotation.y += dt * 0.08;
  stationRepairRing.rotation.z += dt * 0.42;
  stationSignal.intensity = (currentMission().id === 'ganymede' && state.objectiveStates.restore ? 3.4 : 2.2) + Math.sin(state.elapsed * 4) * 0.35;
  ganymedeOutpost.rotation.y += dt * 0.055;
  outpostRepairRing.rotation.z -= dt * 0.32;
  outpostSignal.intensity = (currentMission().id === 'ganymede-outpost' && state.objectiveStates.restore ? 3.6 : 2.2) + Math.sin(state.elapsed * 3.2) * 0.3;
  rescueBeacon.rotation.y += dt * 0.4;
  magnetosphereBuoys.rotation.y += dt * 0.018;
  magnetosphereBuoys.children.forEach((buoy, index) => { buoy.rotation.y += dt * (0.3 + index * 0.02); });
  if (galaxyBackdrop) galaxyBackdrop.rotation.y += dt * 0.00018;
  if (accretionDisks) accretionDisks.children.forEach((disk, index) => { disk.rotation.z += dt * (disk.userData.spin || ((0.08 + index * 0.04) * (index % 2 ? -1 : 1))); });
  if (blackHoleLensArcs) blackHoleLensArcs.children.forEach((arc, index) => { arc.rotation.y += dt * (0.025 + index * 0.012) * (index % 2 ? -1 : 1); });
  if (singularityParticles) singularityParticles.rotation.y -= dt * 0.19;
  if (alienMothership) {
    alienMothership.rotation.y += dt * 0.12;
    alienMothership.rotation.x = Math.sin(state.elapsed * 0.18) * 0.055;
  }
  alienRotorGroups.forEach((rotor, index) => { rotor.rotation.z += dt * (rotor.userData.spin || 0.2); rotor.rotation.y += dt * 0.03 * (index + 1); });
  if (alienEscortGroup) alienEscortGroup.children.forEach((escort, index) => {
    const phase = escort.userData.phase + state.elapsed * (0.08 + index * 0.006);
    escort.position.set(Math.cos(phase) * 6.8, Math.sin(phase * 2) * 1.15, Math.sin(phase) * 6.8);
    escort.lookAt(0, 0, 0);
  });
  if (alienSignalRings) alienSignalRings.children.forEach((ring, index) => {
    const pulse = 1 + ((state.elapsed * 0.18 + index * 0.3) % 1) * 0.24;
    ring.scale.setScalar(pulse);
    ring.material.opacity = 0.3 * (1 - ((state.elapsed * 0.18 + index * 0.3) % 1));
  });
  if (alienCoreLight) alienCoreLight.intensity = 5.2 + Math.sin(state.elapsed * 3.1) * 1.7;

  const positions = ioPlume.geometry.attributes.position;
  for (let i = 0; i < positions.count; i += 1) {
    let y = positions.getY(i) + dt * (0.3 + (i % 9) * 0.025);
    if (y > celestial.io.radius + 3.1) y = celestial.io.radius + 0.1;
    const spread = (y - celestial.io.radius) * 0.014;
    positions.setX(i, positions.getX(i) + Math.sin(state.elapsed * 1.7 + i) * dt * spread);
    positions.setZ(i, positions.getZ(i) + Math.cos(state.elapsed * 1.4 + i) * dt * spread);
    positions.setY(i, y);
  }
  positions.needsUpdate = true;
}

function updateFlight(dt) {
  if (!state.started || state.mapOpen || state.campaignOpen || state.researchOpen || state.crewOpen || state.operationsOpen || state.codexOpen || state.photoMode || state.failed) return;
  state.thrusting = false;
  state.boostActive = false;

  if (state.autopilot && state.selectedTarget) {
    state.selectedTarget.object.getWorldPosition(autopilotTargetPosition);

    if (!autopilotTrackingInitialized) {
      autopilotPreviousTargetPosition.copy(autopilotTargetPosition);
      autopilotTargetVelocity.set(0, 0, 0);
      autopilotAimDirection.copy(autopilotTargetPosition).sub(ship.position);
      if (autopilotAimDirection.lengthSq() < 1e-6) autopilotAimDirection.copy(LOCAL_FORWARD).applyQuaternion(ship.quaternion);
      autopilotAimDirection.normalize();
      autopilotTrackingInitialized = true;
    }

    // Estimate and low-pass filter the target's world velocity. Matching a moon's
    // orbital motion prevents the old arrive/overshoot/turn-back oscillation.
    const safeDt = Math.max(dt, 1 / 240);
    tempVec3.copy(autopilotTargetPosition).sub(autopilotPreviousTargetPosition).divideScalar(safeDt);
    if (tempVec3.length() > 18) tempVec3.setLength(18);
    autopilotTargetVelocity.lerp(tempVec3, 1 - Math.exp(-dt * 3.2));
    autopilotPreviousTargetPosition.copy(autopilotTargetPosition);

    tempVec.copy(autopilotTargetPosition).sub(ship.position);
    const distance = Math.max(0.0001, tempVec.length());
    const direction = tempVec.normalize();
    const desiredDistance = ['jupiter-storm', 'jupiter-crown'].includes(currentMission().id) && state.selectedTarget.id === 'jupiter'
      ? currentMission().id === 'jupiter-crown' ? 13.8 : 14.0
      : state.selectedTarget.safeDistance;
    const engineFactor = powerMultiplier('engines') * (hasUpgrade('ionDrive') ? 1.18 : 1) * (hasUpgrade('jumpDrive') ? 1.16 : 1) * crewMultiplier('engines');
    const radialError = distance - desiredDistance;
    const maxCruiseSpeed = 8.4 * engineFactor;
    const maxAcceleration = 4.9 * engineFactor;

    // Braking-distance speed control gives the ship time to decelerate before the
    // stand-off shell instead of repeatedly crossing it at full speed.
    const brakingSpeed = Math.sqrt(Math.max(0, 2 * maxAcceleration * Math.abs(radialError)));
    let commandedRadialSpeed = Math.min(maxCruiseSpeed, brakingSpeed);
    if (Math.abs(radialError) < 0.22) commandedRadialSpeed = 0;
    else if (Math.abs(radialError) < 1.15) commandedRadialSpeed *= 0.62;

    autopilotDesiredVelocity.copy(autopilotTargetVelocity)
      .addScaledVector(direction, radialError >= 0 ? commandedRadialSpeed : -commandedRadialSpeed);

    // Acceleration limiting is frame-rate independent and removes velocity snapping.
    autopilotVelocityDelta.copy(autopilotDesiredVelocity).sub(state.shipVelocity);
    const maxVelocityChange = maxAcceleration * dt;
    if (autopilotVelocityDelta.length() > maxVelocityChange) autopilotVelocityDelta.setLength(maxVelocityChange);
    state.shipVelocity.add(autopilotVelocityDelta);

    const relativeVelocity = tempVec2.copy(state.shipVelocity).sub(autopilotTargetVelocity);
    const relativeSpeed = relativeVelocity.length();
    if (Math.abs(radialError) < 0.85) {
      // Soft station keeping: remove residual drift without freezing the craft.
      state.shipVelocity.addScaledVector(relativeVelocity, -(1 - Math.exp(-dt * 2.5)));
    }

    if (Math.abs(radialError) < 0.5 && relativeSpeed < 0.72) state.autopilotArrivalTimer += dt;
    else state.autopilotArrivalTimer = Math.max(0, state.autopilotArrivalTimer - dt * 2);

    if (state.autopilotArrivalTimer > 0.55) {
      if (!state.autopilotHolding) {
        log(`Autopilot station-keeping established at ${state.selectedTargetName}.`, 'success');
        $('#autopilot-state').textContent = 'STATION KEEP';
      }
      state.autopilotHolding = true;
      if (state.selectedTarget.id === currentMission().target) completeObjective('approach');
    } else if (Math.abs(radialError) > 1.2) {
      if (state.autopilotHolding) $('#autopilot-state').textContent = 'AUTOPILOT';
      state.autopilotHolding = false;
    }

    // Point into the actual travel vector while transferring, then settle toward
    // the target during station keeping. A filtered direction prevents tiny moon
    // position changes from becoming visible attitude jitter.
    tempVec3.copy(autopilotDesiredVelocity);
    if (tempVec3.lengthSq() < 0.16 || state.autopilotHolding) tempVec3.copy(direction);
    else tempVec3.normalize();
    const aimBlend = 1 - Math.exp(-dt * (state.autopilotHolding ? 2.4 : 3.4));
    autopilotAimDirection.lerp(tempVec3, aimBlend);
    if (autopilotAimDirection.lengthSq() < 1e-6) autopilotAimDirection.copy(direction);
    autopilotAimDirection.normalize();
    tempQuat.setFromUnitVectors(LOCAL_FORWARD, autopilotAimDirection);
    ship.quaternion.slerp(tempQuat, 1 - Math.exp(-dt * 2.65));

    state.lastLookX = lerp(state.lastLookX, 0, 1 - Math.exp(-dt * 5));
    state.lastLookY = lerp(state.lastLookY, 0, 1 - Math.exp(-dt * 5));
    const thrustDemand = clamp(autopilotVelocityDelta.length() / Math.max(maxVelocityChange, 0.0001), 0, 1);
    state.thrusting = !state.autopilotHolding && (Math.abs(radialError) > 0.42 || thrustDemand > 0.18);
    state.boostActive = !state.autopilotHolding && Math.abs(radialError) > 18 && commandedRadialSpeed > maxCruiseSpeed * 0.82;
    if (state.thrusting) {
      state.systems.fuel = Math.max(0, state.systems.fuel - dt * (0.012 + thrustDemand * 0.02) * (hasUpgrade('ionDrive') ? 0.76 : 1) * (hasUpgrade('jumpDrive') ? 0.82 : 1) / crewMultiplier('engines'));
    }
  } else {
    ship.rotateY(-state.lookVelocityX);
    ship.rotateX(-state.lookVelocityY);
    ship.rotation.x = clamp(ship.rotation.x, -1.35, 1.35);
    state.lastLookX = lerp(state.lastLookX, state.lookVelocityX, 0.55);
    state.lastLookY = lerp(state.lastLookY, state.lookVelocityY, 0.55);
    state.lookVelocityX *= 0.28;
    state.lookVelocityY *= 0.28;
    const boost = state.keys.has('ShiftLeft') || state.keys.has('ShiftRight') ? 2.25 : 1;
    const engineFactor = powerMultiplier('engines') * (hasUpgrade('ionDrive') ? 1.18 : 1) * (hasUpgrade('jumpDrive') ? 1.16 : 1) * crewMultiplier('engines');
    const acceleration = 4.4 * boost * engineFactor;
    const localForce = new THREE.Vector3(
      (state.keys.has('KeyD') ? 1 : 0) - (state.keys.has('KeyA') ? 1 : 0),
      (state.keys.has('KeyQ') ? 1 : 0) - (state.keys.has('KeyE') ? 1 : 0),
      (state.keys.has('KeyS') ? 1 : 0) - (state.keys.has('KeyW') ? 1 : 0)
    );
    if (localForce.lengthSq() > 0 && state.systems.fuel > 0 && state.systems.heat < 99) {
      localForce.normalize().multiplyScalar(acceleration * dt).applyQuaternion(ship.quaternion);
      state.shipVelocity.add(localForce);
      state.systems.fuel = Math.max(0, state.systems.fuel - dt * 0.17 * boost * (hasUpgrade('ionDrive') ? 0.76 : 1) * (hasUpgrade('jumpDrive') ? 0.82 : 1) / crewMultiplier('engines'));
      state.systems.heat = Math.min(100, state.systems.heat + dt * 0.95 * boost * (hasUpgrade('reactorCore') ? 0.7 : 1) * (hasUpgrade('jumpDrive') ? 0.78 : 1));
      state.thrusting = true;
      state.boostActive = boost > 1;
    }
    const roll = (state.keys.has('KeyZ') ? 1 : 0) - (state.keys.has('KeyC') ? 1 : 0);
    if (roll) ship.rotateZ(roll * dt * 1.25);
  }

  applyOrbitalAssist(dt);
  if (!isFiniteVector3(state.shipVelocity)) {
    state.shipVelocity.set(0, 0, 0);
    state.autopilot = false;
    state.autopilotHolding = false;
    updateAutopilotUI();
    log('Flight computer rejected an invalid velocity solution and returned to manual control.', 'warning');
  }
  const inertialRetention = state.autopilot ? 0.99988 : 0.997;
  state.shipVelocity.multiplyScalar(Math.pow(inertialRetention, dt * 60));
  const maxVelocity = 10.5 * powerMultiplier('engines') * (hasUpgrade('ionDrive') ? 1.18 : 1) * (hasUpgrade('jumpDrive') ? 1.16 : 1) * crewMultiplier('engines');
  if (state.shipVelocity.length() > maxVelocity) state.shipVelocity.setLength(maxVelocity);
  ship.position.addScaledVector(state.shipVelocity, dt);
  exhaustGroup.visible = state.thrusting;
  exhaustGroup.scale.z = lerp(exhaustGroup.scale.z, state.boostActive ? 1.7 : 1, 1 - Math.exp(-dt * 8));

  handleCollisions(dt);
}

function handleCollisions(dt) {
  const jupiterDistance = ship.position.length();
  if (jupiterDistance < 9.55) {
    const away = ship.position.clone().normalize();
    ship.position.copy(away.multiplyScalar(9.55));
    state.shipVelocity.reflect(away).multiplyScalar(0.35);
    state.systems.hull = Math.max(0, state.systems.hull - 8 * dt * (hasUpgrade('repairDrones') ? 0.68 : 1));
    if (state.elapsed - state.lastBoundaryLog > 2) {
      log('Atmospheric boundary violation. Emergency correction applied.', 'warning');
      state.lastBoundaryLog = state.elapsed;
    }
  }

  for (const [id, body] of Object.entries(celestial)) {
    if (id === 'jupiter') continue;
    body.object.getWorldPosition(tempVec);
    const distance = ship.position.distanceTo(tempVec);
    if (distance < body.radius + 0.2) {
      const away = ship.position.clone().sub(tempVec).normalize();
      ship.position.copy(tempVec).addScaledVector(away, body.radius + 0.22);
      state.shipVelocity.reflect(away).multiplyScalar(0.28);
      state.systems.hull = Math.max(0, state.systems.hull - 5 * dt * (hasUpgrade('repairDrones') ? 0.68 : 1));
    }
  }
}

function updateScience(dt) {
  if (state.scanActive && state.scanContext === 'side') {
    const operation = state.activeSideOperation;
    const valid = operation && state.selectedTarget?.id === operation.target && state.targetDistance <= operation.range;
    if (valid) {
      const rate = 11.2 * powerMultiplier('science') * crewMultiplier('science') * (hasUpgrade('scienceCore') ? 1.35 : 1);
      state.sideOperationProgress = clamp(state.sideOperationProgress + dt * rate, 0, 100);
      state.systems.power = Math.max(12, state.systems.power - dt * 0.18);
      updateSideOperationStrip();
      if (state.sideOperationProgress >= 100) {
        state.scanActive = false;
        $('#instrument-state').textContent = 'FIELD DATA COMPLETE';
        completeSideOperation();
      }
    } else {
      state.scanActive = false;
      $('#instrument-state').textContent = 'INTERRUPTED';
      log('Side-operation scan interrupted: target left survey range.', 'warning');
    }
    return;
  }

  const mission = currentMission();
  if (state.scanActive) {
    const validTarget = state.selectedTarget?.id === mission.target;
    if (validTarget && state.targetDistance <= mission.scanRange) {
      const baseScanRates = { europa: 11.1, io: 9.4, ganymede: 10.2, 'callisto-array': 10.5, 'jupiter-storm': 8.5, 'europa-abyss': 7.8, 'ganymede-outpost': 9.6, 'io-rescue': 8.8, 'jupiter-crown': 7.5, 'singularity-lens': 6.9, 'mothership-contact': 6.6, 'hyperjump-finale': 5.8 };
      const xenoBoost = ['mothership-contact', 'hyperjump-finale'].includes(mission.id) && hasUpgrade('xenoCore') ? 1.3 : 1;
      const scanRate = (baseScanRates[mission.id] || 9.5) * powerMultiplier('science') * crewMultiplier('science') * (hasUpgrade('scienceCore') ? 1.35 : 1) * xenoBoost;
      state.scanProgress = clamp(state.scanProgress + dt * scanRate, 0, 100);
      state.systems.power = Math.max(16, state.systems.power - dt * 0.22);
      if (state.scanProgress >= 100) {
        state.scanActive = false;
        completeObjective('scan');
        $('#instrument-state').textContent = 'SURVEY COMPLETE';
        const resultText = {
          europa: 'Subsurface ice lens isolated.', io: 'Active sulfur plume spectrum resolved.', ganymede: 'Relay interference field mapped.',
          'callisto-array': 'Gravity-reference corridor calibrated.', 'jupiter-storm': 'Great Red Spot pressure corridor mapped.',
          'europa-abyss': 'Repeating abyssal echo isolated.', 'ganymede-outpost': 'Aurora thermal faults isolated.',
          'io-rescue': 'Emergency capsule beacon resolved.', 'jupiter-crown': 'Plasma-field topology mapped.',
          'singularity-lens': 'Time-dilation gradient and photon shell resolved.', 'mothership-contact': 'Alien harmonic architecture decoded.',
          'hyperjump-finale': 'Intergalactic quantum jump lattice aligned.',
        }[mission.id] || 'Scientific target resolved.';
        log(`${mission.title}: scan complete. ${resultText}`, 'success');
        beep(940, 0.18, 0.065);
      }
    } else {
      state.scanActive = false;
      $('#instrument-state').textContent = 'INTERRUPTED';
      log('Survey interrupted: mission target left scanning range.', 'warning');
      beep(180, 0.12, 0.06, 'square');
    }
  }

  if (state.payloadDeployed && !state.missionComplete) updatePayload(dt);
  if (state.serviceActive && !state.missionComplete) updateService(dt);
}

function updatePayload(dt) {
  const mission = currentMission();
  let destination;
  if (mission.id === 'io') {
    ioPlume.getWorldPosition(tempVec);
    destination = tempVec.clone().add(new THREE.Vector3(0, 1.35, 0));
  } else if (mission.id === 'io-rescue') {
    rescueBeacon.getWorldPosition(tempVec);
    destination = tempVec.clone();
  } else if (mission.id === 'jupiter-crown') {
    destination = new THREE.Vector3(0, 1.5, 14.5);
  } else {
    celestial[mission.target].object.getWorldPosition(tempVec);
    destination = tempVec.clone();
  }

  const direction = destination.clone().sub(payload.position);
  const distance = direction.length();
  const arrivalDistance = mission.id === 'jupiter-storm' ? 9.62 : mission.id === 'jupiter-crown' ? 0.45 : mission.id === 'io-rescue' ? 0.45 : celestial[mission.target].radius + (mission.id === 'io' ? 1.2 : mission.id === 'europa-abyss' ? 0.24 : 0.38);
  if (distance > arrivalDistance) payload.position.addScaledVector(direction.normalize(), dt * (mission.id === 'io' ? 2.05 : mission.id === 'jupiter-storm' ? 2.35 : 1.7));
  payload.rotation.y += dt * 2.1;
  payload.rotation.x += dt * 0.33;

  if (distance < arrivalDistance + 0.4) {
    const baseLinkRate = mission.id === 'io' ? 7.4 : mission.id === 'io-rescue' ? 6.6 : mission.id === 'jupiter-storm' ? 6.3 : mission.id === 'jupiter-crown' ? 5.5 : mission.id === 'europa-abyss' ? 5.8 : mission.id === 'singularity-lens' ? 5.1 : mission.id === 'mothership-contact' ? 4.8 : mission.id === 'hyperjump-finale' ? 4.2 : 8.4;
    const finalBoost = mission.id === 'hyperjump-finale' && hasUpgrade('jumpDrive') ? 1.35 : 1;
    const xenoLinkBoost = mission.id === 'mothership-contact' && hasUpgrade('xenoCore') ? 1.35 : 1;
    const linkRate = baseLinkRate * clamp(state.connection / 100, 0.22, 1) * (hasUpgrade('quantumLink') ? 1.3 : 1) * finalBoost * xenoLinkBoost;
    state.transmission = clamp(state.transmission + dt * linkRate, 0, 100);
    $('#instrument-state').textContent = `LINK ${Math.floor(state.transmission)}%`;
    if (state.transmission >= 100) {
      completeObjective('transmit');
      completeMission();
    }
  }
}

function updateService(dt) {
  const mission = currentMission();
  const asset = getServiceAsset(mission);
  if (!asset) return;
  asset.getWorldPosition(tempVec);
  const distance = ship.position.distanceTo(tempVec);
  if (mission.serviceAsset === 'outpost') state.commandDistance = distance;
  else state.stationDistance = distance;
  if (distance > mission.deployRange + 0.8) {
    state.serviceActive = false;
    log('Service link interrupted. Return to the assigned infrastructure.', 'warning');
    return;
  }
  state.shipVelocity.multiplyScalar(Math.pow(0.82, dt * 60));
  state.serviceProgress = clamp(state.serviceProgress + dt * 8.2 * crewMultiplier('repair'), 0, 100);
  state.systems.power = Math.min(100, state.systems.power + dt * 0.24);
  state.systems.shield = Math.min(100, state.systems.shield + dt * 0.13);
  const ring = mission.serviceAsset === 'outpost' ? outpostRepairRing : stationRepairRing;
  ring.material.opacity = 0.35 + Math.sin(state.elapsed * 6) * 0.18;
  $('#instrument-state').textContent = `SERVICE ${Math.floor(state.serviceProgress)}%`;
  if (state.serviceProgress >= 100) {
    state.serviceActive = false;
    const signal = mission.serviceAsset === 'outpost' ? outpostSignal : stationSignal;
    signal.color.setHex(0x73f3c0);
    ring.material.color.setHex(0x73f3c0);
    completeObjective('restore');
    completeMission();
  }
}

function updateHazards(dt) {
  const distance = ship.position.length();
  const baseRadiation = clamp(115 - distance * 2.5, 4, 100);

  if (!state.storm.active && state.started && state.elapsed >= state.storm.nextAt) {
    state.storm.active = true;
    state.storm.remaining = 17;
    state.storm.nextAt = state.elapsed + 82 + Math.random() * 35;
    log('Mission Control: Jovian radiation storm detected. Reinforce shielding.', 'warning');
    beep(120, 0.45, 0.08, 'sawtooth');
  }
  if (state.storm.active) {
    state.storm.remaining -= dt;
    if (state.storm.remaining <= 0) {
      state.storm.active = false;
      log('Radiation storm has passed. Environmental levels stabilizing.', 'success');
    }
  }

  state.radiation = clamp(baseRadiation + (state.storm.active ? 24 : 0), 4, 100);
  const anomalyLinkPenalty = state.anomaly.active && state.anomaly.type === 'comms' ? 42 : 0;
  state.connection = clamp(108 - state.radiation * 0.63 + (hasUpgrade('quantumLink') ? 18 : 0) - anomalyLinkPenalty, 8, 100);

  if (state.radiation > 61) {
    const shieldDrainFactor = (hasUpgrade('shieldMatrix') ? 0.65 : 1) / powerMultiplier('shields');
    state.systems.shield = Math.max(0, state.systems.shield - dt * (state.radiation - 55) * 0.015 * shieldDrainFactor);
    state.systems.power = Math.max(0, state.systems.power - dt * 0.042);
    state.systems.heat = Math.min(100, state.systems.heat + dt * (state.radiation - 55) * 0.012);
  } else {
    state.systems.power = Math.min(100, state.systems.power + dt * 0.052 * (hasUpgrade('reactorCore') ? 1.55 : 1));
    state.systems.heat = Math.max(12, state.systems.heat - dt * 0.36 * (hasUpgrade('reactorCore') ? 1.35 : 1));
  }

  if (!state.thrusting) state.systems.heat = Math.max(12, state.systems.heat - dt * 0.22 * (hasUpgrade('reactorCore') ? 1.35 : 1));
  if (state.systems.shield <= 0 && state.radiation > 70) state.systems.hull = Math.max(0, state.systems.hull - dt * 0.22);
  if (state.systems.heat > 88) state.systems.hull = Math.max(0, state.systems.hull - dt * (state.systems.heat - 86) * 0.028);
  if (state.stabilizerCooldown > 0) state.stabilizerCooldown = Math.max(0, state.stabilizerCooldown - dt);

  const critical = state.radiation > 80 || state.storm.active;
  $('#warning-banner').classList.toggle('hidden', !critical);
  $('#warning-banner').textContent = state.storm.active
    ? `RADIATION STORM — ${Math.ceil(state.storm.remaining)}S — SHIELD DRAIN ACCELERATED`
    : 'RADIATION EXPOSURE CRITICAL';
  $('#radiation-noise').classList.toggle('active', state.radiation > 76 && state.motionEnabled);

  if (state.systems.hull <= 0 && !state.failed) triggerFailure();
}


function triggerAnomaly() {
  if (state.anomaly.active || state.failed || state.missionComplete) return;
  const types = ['debris', 'comms', 'surge'];
  state.anomaly.type = types[Math.floor(Math.random() * types.length)];
  state.anomaly.active = true;
  state.anomaly.remaining = state.anomaly.type === 'debris' ? 13 : 15;
  const definitions = {
    debris: ['MICROMETEOROID WAVE', 'Fire an evasive burst before the debris front reaches Pathfinder-07.', 'B — EVASIVE BURST'],
    comms: ['JOVIAN LINK CASCADE', 'Reroute the high-gain array before mission telemetry is lost.', 'B — REROUTE LINK'],
    surge: ['REACTOR BUS SURGE', 'Isolate the science bus before thermal load becomes critical.', 'B — ISOLATE BUS'],
  };
  const [title, copy, button] = definitions[state.anomaly.type];
  $('#anomaly-title').textContent = `${title} // ${Math.ceil(state.anomaly.remaining)}S`;
  $('#anomaly-copy').textContent = copy;
  $('#anomaly-response-button').textContent = button;
  $('#anomaly-card').classList.remove('hidden');
  log(`Emergency event: ${title}.`, 'warning');
  beep(145, 0.38, 0.08, 'sawtooth');
}

function resolveAnomaly() {
  if (!state.anomaly.active || state.failed) return;
  if (state.anomaly.type === 'debris') {
    const fuelCost = 4 / crewMultiplier('emergency');
    if (state.systems.fuel < fuelCost) { log('Evasive burst unavailable: insufficient fuel.', 'warning'); return; }
    state.systems.fuel = Math.max(0, state.systems.fuel - fuelCost);
    state.shipVelocity.add(new THREE.Vector3(1.1, 0.5, -0.8).applyQuaternion(ship.quaternion));
    log('Evasive burst complete. Debris wave cleared.', 'success');
  } else if (state.anomaly.type === 'comms') {
    const powerCost = 8 / crewMultiplier('emergency');
    if (state.systems.power < powerCost) { log('Link reroute unavailable: insufficient power.', 'warning'); return; }
    state.systems.power = Math.max(0, state.systems.power - powerCost);
    state.connection = Math.min(100, state.connection + 28);
    log('High-gain link rerouted through the reserve array.', 'success');
  } else {
    state.systems.power = Math.max(0, state.systems.power - 5 / crewMultiplier('emergency'));
    state.systems.heat = Math.max(12, state.systems.heat - 22);
    log('Reactor surge isolated. Science bus protected.', 'success');
  }
  state.anomaly.active = false;
  state.anomaly.type = null;
  state.anomaly.nextAt = state.elapsed + 70 + Math.random() * 50;
  $('#anomaly-card').classList.add('hidden');
  beep(960, 0.18, 0.06);
}

function updateAnomalies(dt) {
  if (!state.started || state.failed || state.mapOpen || state.campaignOpen || state.researchOpen || state.crewOpen || state.operationsOpen || state.codexOpen || state.photoMode) return;
  if (!state.anomaly.active && state.elapsed >= state.anomaly.nextAt) triggerAnomaly();
  if (!state.anomaly.active) return;
  state.anomaly.remaining -= dt;
  $('#anomaly-title').textContent = `${state.anomaly.type === 'debris' ? 'MICROMETEOROID WAVE' : state.anomaly.type === 'comms' ? 'JOVIAN LINK CASCADE' : 'REACTOR BUS SURGE'} // ${Math.max(0, Math.ceil(state.anomaly.remaining))}S`;
  if (state.anomaly.type === 'debris') state.systems.hull = Math.max(0, state.systems.hull - dt * 0.18);
  if (state.anomaly.type === 'surge') {
    state.systems.heat = Math.min(100, state.systems.heat + dt * 1.2);
    state.systems.power = Math.max(0, state.systems.power - dt * 0.35);
  }
  if (state.anomaly.remaining <= 0) {
    if (state.anomaly.type === 'debris') state.systems.hull = Math.max(0, state.systems.hull - 12 * (hasUpgrade('repairDrones') ? 0.65 : 1));
    if (state.anomaly.type === 'comms') state.transmission = Math.max(0, state.transmission - 18);
    if (state.anomaly.type === 'surge') state.systems.heat = Math.min(100, state.systems.heat + 24);
    log('Emergency response window missed. Pathfinder-07 sustained system damage.', 'warning');
    state.anomaly.active = false;
    state.anomaly.type = null;
    state.anomaly.nextAt = state.elapsed + 75 + Math.random() * 50;
    $('#anomaly-card').classList.add('hidden');
  }
}


function updateSingularityEffects(dt) {
  if (!blackHoleCore) return;
  blackHoleCore.getWorldPosition(tempVec);
  const distance = ship.position.distanceTo(tempVec);
  const influence = clamp((42 - distance) / 34, 0, 1);
  state.gravityShear = Math.pow(influence, 1.45) * 100;
  const distortion = $('#gravity-distortion');
  distortion.classList.toggle('active', state.gravityShear > 7 && state.motionEnabled);
  distortion.style.setProperty('--gravity', `${clamp(state.gravityShear / 100, 0, 1)}`);

  if (distance < 42 && state.started && !state.failed) {
    const direction = tempVec.clone().sub(ship.position).normalize();
    const dampening = hasUpgrade('graviticDampers') ? 0.46 : 1;
    const pull = Math.pow(influence, 2.2) * 5.5 * dampening;
    state.shipVelocity.addScaledVector(direction, pull * dt);
    state.systems.heat = Math.min(100, state.systems.heat + dt * state.gravityShear * 0.0065 * dampening);
    state.connection = Math.max(18, state.connection - dt * state.gravityShear * 0.004);
    if (musicFilter && audioContext) {
      const cutoff = lerp(1550, 380, influence);
      musicFilter.frequency.setTargetAtTime(cutoff, audioContext.currentTime, 0.3);
    }
  } else if (musicFilter && audioContext) {
    musicFilter.frequency.setTargetAtTime(1450, audioContext.currentTime, 0.6);
  }

  if (state.gravityShear > 72 && !state.storm.active && state.radiation <= 80) {
    $('#warning-banner').classList.remove('hidden');
    $('#warning-banner').textContent = `GRAVITY SHEAR CRITICAL — ${(state.gravityShear / 12.5).toFixed(2)}G — APPLY OUTBOUND THRUST`;
  }
}

function updateTargetData() {
  updateAnomalyVisibility();
  if (!state.selectedTarget) {
    state.targetDistance = Infinity;
    $('#range-value').textContent = '—';
    $('#target-marker').classList.add('hidden');
  } else {
    state.selectedTarget.object.getWorldPosition(tempVec);
    state.targetDistance = ship.position.distanceTo(tempVec);
    const rangeKm = Math.max(0, state.targetDistance * 1000);
    $('#range-value').textContent = `${rangeKm.toFixed(0)} km`;
    $('#target-range-label').textContent = `${rangeKm.toFixed(0)} KM`;
    positionMarker($('#target-marker'), tempVec, 110, 128);
  }

  station.getWorldPosition(tempVec2);
  state.stationDistance = ship.position.distanceTo(tempVec2);
  if (currentMission().id === 'ganymede') positionMarker($('#station-marker'), tempVec2, 118, 130);
  else $('#station-marker').classList.add('hidden');

  const missionId = currentMission().id;
  commandAsset = missionId === 'ganymede-outpost' ? ganymedeOutpost : missionId === 'io-rescue' ? rescueBeacon : missionId === 'jupiter-crown' ? magnetosphereBuoys.children[0] : ['singularity-lens', 'hyperjump-finale'].includes(missionId) ? alienMothership : null;
  if (commandAsset) {
    commandAsset.getWorldPosition(tempVec2);
    state.commandDistance = ship.position.distanceTo(tempVec2);
    $('#command-marker-label').textContent = missionId === 'ganymede-outpost' ? 'AURORA OUTPOST' : missionId === 'io-rescue' ? 'R-4 RESCUE BEACON' : missionId === 'jupiter-crown' ? 'M-9 FIELD BUOY' : 'AEON MOTHERSHIP';
    positionMarker($('#command-marker'), tempVec2, 122, 134);
  } else {
    state.commandDistance = Infinity;
    $('#command-marker').classList.add('hidden');
  }
}

function positionMarker(element, worldPosition, topMargin, bottomMargin) {
  projection.copy(worldPosition).project(camera);
  let nx = projection.x;
  let ny = projection.y;
  const behind = projection.z > 1;
  if (behind) { nx *= -1; ny *= -1; }
  const offscreen = behind || Math.abs(nx) > 0.88 || Math.abs(ny) > 0.78;
  const clampedX = clamp(nx, -0.86, 0.86);
  const clampedY = clamp(ny, -0.76, 0.76);
  const { width, height } = readViewportSize();
  const x = (clampedX * 0.5 + 0.5) * width;
  const y = (-clampedY * 0.5 + 0.5) * height;
  const bearing = Math.atan2(clampedY, clampedX) * 180 / Math.PI + 90;
  element.style.left = `${clamp(x, 42, width - 42)}px`;
  element.style.top = `${clamp(y, topMargin, height - bottomMargin)}px`;
  element.style.setProperty('--marker-angle', `${bearing}deg`);
  element.classList.toggle('offscreen', offscreen);
  element.classList.remove('hidden');
}

function isFiniteVector3(value) {
  return Boolean(value) && Number.isFinite(value.x) && Number.isFinite(value.y) && Number.isFinite(value.z);
}

function isFiniteQuaternion(value) {
  return Boolean(value) && Number.isFinite(value.x) && Number.isFinite(value.y) && Number.isFinite(value.z) && Number.isFinite(value.w);
}

let runtimeFaultCount = 0;
let lastRuntimeFaultAt = -Infinity;

function recoverCameraRig(reason = '') {
  if (!camera || !ship) return;
  camera.position.sub(cameraAppliedShakeOffset);
  cameraAppliedShakeOffset.set(0, 0, 0);
  cameraShakeOffset.set(0, 0, 0);
  chaseSpringVelocity.set(0, 0, 0);
  chaseCameraInitialized = false;

  tempVec.copy(LOCAL_FORWARD).applyQuaternion(ship.quaternion);
  if (!isFiniteVector3(tempVec) || tempVec.lengthSq() < 1e-8) tempVec.set(0, 0, -1);
  tempVec.normalize();
  camera.position.copy(ship.position)
    .addScaledVector(tempVec, -Math.max(6.5, state.thirdPersonDistance))
    .addScaledVector(WORLD_UP, Math.max(2.2, state.thirdPersonHeight));
  camera.up.copy(WORLD_UP);
  camera.lookAt(tempVec2.copy(ship.position).addScaledVector(tempVec, 4));
  camera.fov = 64;
  camera.near = 0.05;
  camera.far = 2200;
  camera.updateProjectionMatrix();

  if (reason && state.started && state.elapsed - lastRuntimeFaultAt > 2.5) {
    lastRuntimeFaultAt = state.elapsed;
    log(`Flight computer recovered the third-person camera: ${reason}.`, 'warning');
  }
}

function updateCamera(dt) {
  if (!camera || !ship || !shipBody) return;
  const safeDt = clamp(Number.isFinite(dt) ? dt : 1 / 60, 1 / 240, 0.05);

  // Always remove last frame's display-only shake before solving the real camera.
  camera.position.sub(cameraAppliedShakeOffset);
  cameraAppliedShakeOffset.set(0, 0, 0);

  if (!isFiniteVector3(ship.position) || !isFiniteQuaternion(ship.quaternion)) {
    ship.position.set(0, 2.4, 38.5);
    ship.quaternion.identity();
    state.shipVelocity.set(0, 0, 0);
  }

  const smoothing = 1 - Math.exp(-safeDt * 8);
  if (state.cameraMode === 'cockpit') {
    shipBody.visible = false;
    desiredCameraPosition.set(0, 0.38, -0.62).applyQuaternion(ship.quaternion).add(ship.position);
    if (!isFiniteVector3(camera.position)) camera.position.copy(desiredCameraPosition);
    camera.position.lerp(desiredCameraPosition, smoothing);
    camera.quaternion.slerp(ship.quaternion, smoothing);
    camera.up.copy(LOCAL_UP).applyQuaternion(ship.quaternion).normalize();
    camera.fov = lerp(camera.fov, state.boostActive ? 74 : 68, smoothing);
    chaseCameraInitialized = false;
  } else if (state.cameraMode === 'third-person') {
    shipBody.visible = true;
    const speed = isFiniteVector3(state.shipVelocity) ? state.shipVelocity.length() : 0;
    const speedRatio = clamp(speed / 10, 0, 1);
    const dynamicDistance = state.thirdPersonDistance + speedRatio * 1.35 + (state.boostActive ? 0.8 : 0);
    const dynamicHeight = state.thirdPersonHeight + speedRatio * 0.34;

    // Stable chase basis: follow heading and pitch, but only inherit a small amount
    // of ship roll. This is deliberately simpler than the Phase 7.1 spring rig.
    tempVec.copy(LOCAL_FORWARD).applyQuaternion(ship.quaternion);
    if (!isFiniteVector3(tempVec) || tempVec.lengthSq() < 1e-8) tempVec.set(0, 0, -1);
    tempVec.normalize();
    tempVec2.copy(LOCAL_UP).applyQuaternion(ship.quaternion);
    if (!isFiniteVector3(tempVec2) || tempVec2.lengthSq() < 1e-8) tempVec2.copy(WORLD_UP);
    tempVec2.normalize();
    chaseUpDirection.copy(WORLD_UP).lerp(tempVec2, 0.18);
    if (chaseUpDirection.lengthSq() < 1e-8 || Math.abs(chaseUpDirection.normalize().dot(tempVec)) > 0.96) {
      chaseUpDirection.copy(WORLD_UP);
    }

    chaseFreeLookQuaternion.setFromEuler(new THREE.Euler(state.freeLookPitch, state.freeLookYaw, 0, 'YXZ'));
    tempVec3.copy(tempVec).multiplyScalar(-1).applyQuaternion(chaseFreeLookQuaternion).normalize();
    const predictionTime = 0.025 + speedRatio * 0.035;
    chasePredictedPosition.copy(ship.position).addScaledVector(state.shipVelocity, predictionTime);
    desiredCameraPosition.copy(chasePredictedPosition)
      .addScaledVector(tempVec3, dynamicDistance)
      .addScaledVector(chaseUpDirection, dynamicHeight);

    // Surface collision protection with slow outward recovery to avoid popping.
    tempVec2.copy(desiredCameraPosition).sub(ship.position);
    const desiredLength = Math.max(0.001, tempVec2.length());
    tempVec2.normalize();
    cameraRaycaster.set(ship.position, tempVec2);
    cameraRaycaster.far = desiredLength;
    cameraCollisionTargets.length = 0;
    if (jupiter) cameraCollisionTargets.push(jupiter);
    ['io', 'europa', 'ganymede', 'callisto'].forEach((id) => {
      if (celestial[id]?.object) cameraCollisionTargets.push(celestial[id].object);
    });
    const hit = cameraRaycaster.intersectObjects(cameraCollisionTargets, false)[0];
    const allowedDistance = hit && hit.distance < desiredLength ? Math.max(1.8, hit.distance - 0.52) : desiredLength;
    if (!Number.isFinite(chaseCollisionDistance)) chaseCollisionDistance = allowedDistance;
    if (allowedDistance < chaseCollisionDistance) chaseCollisionDistance = allowedDistance;
    else chaseCollisionDistance = lerp(chaseCollisionDistance, allowedDistance, 1 - Math.exp(-safeDt * 1.35));
    desiredCameraPosition.copy(ship.position).addScaledVector(tempVec2, Math.min(chaseCollisionDistance, allowedDistance));

    const initializing = !chaseCameraInitialized || !isFiniteVector3(camera.position);
    if (initializing) {
      camera.position.copy(desiredCameraPosition);
      chaseLookPoint.copy(ship.position).addScaledVector(tempVec, 4);
      chaseCameraInitialized = true;
    } else {
      const followRate = state.autopilot ? 3.4 : 4.6;
      camera.position.lerp(desiredCameraPosition, 1 - Math.exp(-safeDt * followRate));
    }

    cameraTarget.copy(chasePredictedPosition).addScaledVector(tempVec, 3.8 + speedRatio * 1.4);
    chaseLookPoint.lerp(cameraTarget, 1 - Math.exp(-safeDt * 5.2));
    camera.up.lerp(chaseUpDirection, 1 - Math.exp(-safeDt * 4.4)).normalize();
    camera.lookAt(chaseLookPoint);
    camera.rotateZ(-state.bankVisual * 0.025);
    camera.fov = lerp(camera.fov, state.boostActive ? 73 : 63.5 + speedRatio * 2.1, 1 - Math.exp(-safeDt * 4));
  } else {
    shipBody.visible = true;
    desiredCameraPosition.set(7.4, 4.7, 9.5).applyQuaternion(ship.quaternion).add(ship.position);
    if (!isFiniteVector3(camera.position)) camera.position.copy(desiredCameraPosition);
    camera.position.lerp(desiredCameraPosition, 1 - Math.exp(-safeDt * 3.3));
    camera.up.lerp(WORLD_UP, 1 - Math.exp(-safeDt * 5)).normalize();
    camera.lookAt(ship.position);
    camera.fov = lerp(camera.fov, 62, smoothing);
    chaseCameraInitialized = false;
  }

  const freeLookHeld = state.keys.has('AltLeft') || state.keys.has('AltRight');
  if (!freeLookHeld) {
    state.freeLookYaw = lerp(state.freeLookYaw, 0, 1 - Math.exp(-safeDt * 1.5));
    state.freeLookPitch = lerp(state.freeLookPitch, 0, 1 - Math.exp(-safeDt * 1.5));
  }

  let shakeStrength = 0;
  if (state.cameraShake && state.motionEnabled && state.cameraMode !== 'command') {
    shakeStrength = (state.boostActive ? 0.006 : 0) + (state.storm.active ? 0.006 : 0) + clamp(state.gravityShear / 100, 0, 1) * 0.007;
  }
  tempVec.set(
    Math.sin(state.elapsed * 13.7) * shakeStrength,
    Math.cos(state.elapsed * 11.3) * shakeStrength * 0.72,
    Math.sin(state.elapsed * 9.1) * shakeStrength * 0.34
  );
  cameraShakeOffset.lerp(tempVec, 1 - Math.exp(-safeDt * 10));
  cameraAppliedShakeOffset.copy(cameraShakeOffset);
  camera.position.add(cameraAppliedShakeOffset);

  if (!isFiniteVector3(camera.position) || !isFiniteQuaternion(camera.quaternion)) {
    recoverCameraRig('invalid transform detected');
  }
  camera.updateProjectionMatrix();
}

function updateShipVisuals(dt) {
  const strafeInput = (state.keys.has('KeyD') ? 1 : 0) - (state.keys.has('KeyA') ? 1 : 0);
  const bankTarget = state.autopilot ? 0 : clamp(-state.lastLookX * 5.8 - strafeInput * 0.18, -0.48, 0.48);
  state.bankVisual = lerp(state.bankVisual, bankTarget, 1 - Math.exp(-dt * 4.8));
  if (shipBody) {
    shipBody.rotation.z = state.bankVisual;
    shipBody.rotation.x = lerp(shipBody.rotation.x, clamp(state.lastLookY * 3.2, -0.16, 0.16), 1 - Math.exp(-dt * 4));
  }
  rcsJets.forEach((jet) => {
    const channel = jet.userData.channel;
    jet.visible = state.started && !state.autopilot && (
      (channel === 'left' && state.keys.has('KeyD')) ||
      (channel === 'right' && state.keys.has('KeyA')) ||
      (channel === 'down' && state.keys.has('KeyQ')) ||
      (channel === 'up' && state.keys.has('KeyE'))
    );
    if (jet.visible) jet.scale.y = 0.8 + Math.sin(state.elapsed * 23 + jet.position.x) * 0.18;
  });
  const pulse = 0.88 + Math.sin(state.elapsed * 5.5) * 0.12;
  const exhaustStretch = state.boostActive ? 1.75 : state.thrusting ? 1.28 : 0.72;
  if (exhaustGroup) exhaustGroup.children.forEach((flame, index) => {
    flame.scale.y = lerp(flame.scale.y, exhaustStretch * (index % 2 ? 0.82 : 1), 1 - Math.exp(-dt * 8));
    flame.material.opacity = state.boostActive ? 0.72 : state.thrusting ? 0.48 : 0.2;
  });
  if (shipEngineLight) shipEngineLight.intensity = state.quality === 'low' ? 0 : state.boostActive ? 4.8 : state.thrusting ? 3.1 : 1.4;
  if (shipFillLight) shipFillLight.intensity = state.quality === 'low' ? 0 : 1.35 + Math.sin(state.elapsed * 0.7) * 0.12;
  shipEngineCores.forEach((core, index) => {
    const thrustPulse = state.thrusting ? 1.18 + Math.sin(state.elapsed * 19 + index) * 0.12 : pulse;
    core.scale.setScalar(thrustPulse);
    core.material.opacity = state.thrusting ? 1 : 0.72;
  });
  shipRunningLights.forEach((light, index) => {
    const blink = index === 0 ? Math.sin(state.elapsed * 3.2) : Math.sin(state.elapsed * 3.2 + Math.PI);
    light.visible = blink > -0.25;
  });
  if (shipDetailGroup) shipDetailGroup.rotation.y = Math.sin(state.elapsed * 0.34) * 0.018;
}

function updateHUD(dt) {
  $('#clock').textContent = `T+ ${formatTime(state.elapsed)}`;
  $('#velocity-value').textContent = `${(state.shipVelocity.length() * 7.9).toFixed(1)} km/s`;

  for (const key of ['hull', 'shield', 'power', 'fuel', 'heat']) {
    const value = clamp(state.systems[key], 0, 100);
    $(`#${key}-value`).textContent = `${Math.round(value)}%`;
    $(`#${key}-bar`).style.width = `${value}%`;
  }

  const radLabel = state.radiation > 80 ? 'CRITICAL' : state.radiation > 58 ? 'HIGH' : state.radiation > 30 ? 'ELEVATED' : 'LOW';
  $('#radiation-value').textContent = radLabel;
  $('#radiation-value').style.color = state.radiation > 80 ? 'var(--red)' : state.radiation > 58 ? 'var(--amber)' : 'var(--green)';
  $('#radiation-bar').style.width = `${state.radiation}%`;
  $('#connection-status').textContent = state.connection < 42 ? 'JOVIAN LINK: DEGRADED' : state.connection < 68 ? 'JOVIAN LINK: LIMITED' : 'JOVIAN LINK: STABLE';
  $('#connection-status').className = state.connection >= 68 ? 'status-good' : '';
  $('#gravity-value').textContent = `${(state.gravityShear / 12.5).toFixed(2)} G`;
  $('#gravity-value').style.color = state.gravityShear > 72 ? 'var(--red)' : state.gravityShear > 38 ? 'var(--amber)' : 'var(--green)';

  $('#emergency-button').textContent = state.stabilizerCooldown > 0
    ? `STABILIZER RECHARGE ${Math.ceil(state.stabilizerCooldown)}S`
    : 'F — EMERGENCY STABILIZER';
  $('#emergency-button').disabled = state.stabilizerCooldown > 0 || state.systems.power < 15;

  state.fpsAccumulator += dt;
  state.fpsFrames += 1;
  if (state.fpsAccumulator >= 0.5) {
    state.fps = Math.round(state.fpsFrames / state.fpsAccumulator);
    state.fpsAccumulator = 0;
    state.fpsFrames = 0;
    $('#fps-value').textContent = `${state.fps} FPS`;
    $('#fps-value').style.color = state.fps < 35 ? 'var(--amber)' : '';
  }

  updateMissionUI();
}

function updateAutosave(dt) {
  if (!state.started || state.failed) return;
  state.autosaveTimer += dt;
  if (state.autosaveTimer >= 22) {
    state.autosaveTimer = 0;
    saveGame(false);
  }
}

function drawMap() {
  if (!state.mapOpen) return;
  const w = mapCanvas.width;
  const h = mapCanvas.height;
  const cx = w / 2;
  const cy = h / 2;
  const scale = 5.5;
  mapCtx.clearRect(0, 0, w, h);
  mapCtx.strokeStyle = 'rgba(101,216,255,.08)';
  mapCtx.lineWidth = 1;
  for (let x = 0; x < w; x += 40) { mapCtx.beginPath(); mapCtx.moveTo(x, 0); mapCtx.lineTo(x, h); mapCtx.stroke(); }
  for (let y = 0; y < h; y += 40) { mapCtx.beginPath(); mapCtx.moveTo(0, y); mapCtx.lineTo(w, y); mapCtx.stroke(); }

  [18, 25.5, 34, 44].forEach((radius) => {
    mapCtx.beginPath();
    mapCtx.arc(cx, cy, radius * scale, 0, Math.PI * 2);
    mapCtx.strokeStyle = 'rgba(101,216,255,.21)';
    mapCtx.stroke();
  });

  mapCtx.beginPath();
  mapCtx.arc(cx, cy, 9 * scale, 0, Math.PI * 2);
  const gradient = mapCtx.createRadialGradient(cx - 16, cy - 18, 5, cx, cy, 9 * scale);
  gradient.addColorStop(0, '#efcfad');
  gradient.addColorStop(1, '#8d5b3f');
  mapCtx.fillStyle = gradient;
  mapCtx.fill();
  mapCtx.fillStyle = '#f0d5bd';
  mapCtx.font = '11px Courier New';
  mapCtx.fillText('JUPITER', cx - 25, cy + 4);

  for (const [id, body] of Object.entries(celestial)) {
    if (id === 'jupiter') continue;
    body.object.getWorldPosition(tempVec);
    const x = cx + tempVec.x * scale;
    const y = cy + tempVec.z * scale;
    mapCtx.beginPath();
    mapCtx.arc(x, y, 4 + body.radius, 0, Math.PI * 2);
    mapCtx.fillStyle = body.color;
    mapCtx.fill();
    if (state.selectedTarget?.id === id) {
      mapCtx.beginPath();
      mapCtx.arc(x, y, 12, 0, Math.PI * 2);
      mapCtx.strokeStyle = '#65d8ff';
      mapCtx.lineWidth = 2;
      mapCtx.stroke();
    }
    mapCtx.fillStyle = '#91b5c8';
    mapCtx.font = '9px Courier New';
    mapCtx.fillText(body.name, x + 9, y + 3);
  }

  station.getWorldPosition(tempVec);
  const stx = cx + tempVec.x * scale;
  const sty = cy + tempVec.z * scale;
  mapCtx.save();
  mapCtx.translate(stx, sty);
  mapCtx.rotate(Math.PI / 4);
  mapCtx.strokeStyle = '#ffbe55';
  mapCtx.strokeRect(-5, -5, 10, 10);
  mapCtx.restore();

  if (ganymedeOutpost) {
    ganymedeOutpost.getWorldPosition(tempVec);
    mapCtx.fillStyle = '#73f3c0';
    mapCtx.fillRect(cx + tempVec.x * scale - 4, cy + tempVec.z * scale - 4, 8, 8);
  }
  if (rescueBeacon) {
    rescueBeacon.getWorldPosition(tempVec);
    mapCtx.fillStyle = '#ff5d6e';
    mapCtx.beginPath(); mapCtx.arc(cx + tempVec.x * scale, cy + tempVec.z * scale, 4, 0, Math.PI * 2); mapCtx.fill();
  }

  const sx = cx + ship.position.x * scale;
  const sy = cy + ship.position.z * scale;
  mapCtx.save();
  mapCtx.translate(sx, sy);
  mapCtx.fillStyle = '#65d8ff';
  mapCtx.beginPath();
  mapCtx.moveTo(0, -9);
  mapCtx.lineTo(6, 7);
  mapCtx.lineTo(0, 4);
  mapCtx.lineTo(-6, 7);
  mapCtx.closePath();
  mapCtx.fill();
  mapCtx.restore();
}

function completeMission() {
  if (state.missionComplete) return;
  const mission = currentMission();
  const firstCompletion = !state.completedMissions.includes(mission.id);
  state.missionComplete = true;
  const finalObjective = mission.objectives[mission.objectives.length - 1].id;
  completeObjective(finalObjective);

  if (firstCompletion) {
    state.completedMissions.push(mission.id);
    const scienceReward = Math.round(mission.reward * (hasUpgrade('scienceCore') ? 1.1 : 1));
    state.scienceScore += scienceReward;
    if (!state.discoveries.includes(mission.discovery)) state.discoveries.push(mission.discovery);
    state.unlockedMissions = Math.min(CAMPAIGN.length, Math.max(state.unlockedMissions, state.activeMissionIndex + 2));
    state.crewMetrics.morale = Math.min(100, state.crewMetrics.morale + 4);
    state.crewMetrics.fatigue = Math.min(100, state.crewMetrics.fatigue + 5);
  }

  $('#completion-title').textContent = mission.completionTitle;
  $('#completion-copy').textContent = mission.completionCopy;
  const displayedReward = firstCompletion ? Math.round(mission.reward * (hasUpgrade('scienceCore') ? 1.1 : 1)) : 0;
  $('#completion-reward').textContent = `+${displayedReward.toLocaleString()}`;
  $('#completion-discovery').textContent = mission.discovery;
  $('#completion-progress').textContent = `${state.completedMissions.length} / ${CAMPAIGN.length}`;
  $('#next-mission-button').classList.toggle('hidden', state.activeMissionIndex >= CAMPAIGN.length - 1);
  $('#completion-card').classList.remove('hidden');
  log(`Mission success: ${mission.discovery} archived.`, 'success');
  renderCampaign();
  renderResearch();
  evaluateAchievements();
  renderCrew();
  renderCodex();
  saveGame(false);
  beep(1040, 0.35, 0.085);
  if (mission.id === 'hyperjump-finale') triggerFinaleHyperjump();
}


function triggerFinaleHyperjump() {
  document.body.classList.add('final-jump');
  log('H-12 vector coherent. Intergalactic hyperjump visualization engaged.', 'success');
  playHyperjumpSound();
  setTimeout(() => document.body.classList.remove('final-jump'), 2800);
}

function beginNextMission() {
  const nextIndex = Math.min(state.activeMissionIndex + 1, CAMPAIGN.length - 1);
  activateMission(nextIndex);
}

function triggerFailure() {
  state.failed = true;
  state.autopilot = false;
  state.shipVelocity.set(0, 0, 0);
  if (document.pointerLockElement) document.exitPointerLock();
  $('#failure-card').classList.remove('hidden');
  log('Pathfinder-07 critical failure. Ganymede recovery beacon activated.', 'warning');
  beep(95, 0.7, 0.09, 'sawtooth');
}

function recoverAtGanymede() {
  celestial.ganymede.object.getWorldPosition(tempVec);
  ship.position.copy(tempVec).add(new THREE.Vector3(0, 2.5, 6.3));
  ship.rotation.set(0, 0, 0);
  state.shipVelocity.set(0, 0, 0);
  state.systems = { hull: 72, shield: 58, power: 82, fuel: 68, heat: 20 };
  state.failed = false;
  $('#failure-card').classList.add('hidden');
  log('Pathfinder-07 recovered at Ganymede. Limited systems restored.', 'success');
}

function saveGame(showIndicator = false) {
  const data = {
    version: 7,
    elapsed: state.elapsed,
    activeMissionIndex: state.activeMissionIndex,
    unlockedMissions: state.unlockedMissions,
    completedMissions: state.completedMissions,
    objectiveStates: state.objectiveStates,
    scienceScore: state.scienceScore,
    discoveries: state.discoveries,
    purchasedUpgrades: state.purchasedUpgrades,
    activeCrew: state.activeCrew,
    crewMetrics: state.crewMetrics,
    activeSideOperationId: state.activeSideOperation?.id || null,
    sideOperationProgress: state.sideOperationProgress,
    sideOpsCompleted: state.sideOpsCompleted,
    achievements: state.achievements,
    powerMode: state.powerMode,
    selectedTargetId: state.selectedTarget?.id || 'ship',
    hudMode: state.hudMode,
    orbitalAssist: state.orbitalAssist,
    tutorialCompleted: state.tutorialCompleted,
    cameraShake: state.cameraShake,
    invertY: state.invertY,
    mouseSensitivity: state.mouseSensitivity,
    uiScale: state.uiScale,
    scanProgress: state.scanProgress,
    payloadDeployed: state.payloadDeployed,
    transmission: state.transmission,
    serviceProgress: state.serviceProgress,
    missionComplete: state.missionComplete,
    systems: state.systems,
    shipPosition: ship.position.toArray(),
    shipQuaternion: ship.quaternion.toArray(),
    shipVelocity: state.shipVelocity.toArray(),
    quality: state.quality,
    audioEnabled: state.audioEnabled,
    musicEnabled: state.musicEnabled,
    musicVolume: state.musicVolume,
    adaptivePerformance: state.adaptivePerformance,
    renderScale: state.renderScale,
    motionEnabled: state.motionEnabled,
    cameraMode: state.cameraMode,
    thirdPersonDistance: state.thirdPersonDistance,
    thirdPersonHeight: state.thirdPersonHeight,
  };
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(data));
    if (showIndicator || state.started) {
      $('#autosave-indicator').classList.remove('hidden');
      setTimeout(() => $('#autosave-indicator').classList.add('hidden'), 1400);
    }
  } catch {
    log('Unable to save commander data in this browser.', 'warning');
  }
}

function loadGame() {
  try {
    const source = localStorage.getItem(SAVE_KEY) || localStorage.getItem(LEGACY_SAVE_KEY) || localStorage.getItem(OLDER_SAVE_KEY) || localStorage.getItem(ANCIENT_SAVE_KEY) || localStorage.getItem(ORIGINAL_SAVE_KEY) || localStorage.getItem(FOUNDING_SAVE_KEY);
    const data = JSON.parse(source || 'null');
    if (!data || ![2, 3, 4, 5, 6, 7].includes(data.version)) return false;
    state.elapsed = data.elapsed || 0;
    state.activeMissionIndex = clamp(data.activeMissionIndex || 0, 0, CAMPAIGN.length - 1);
    state.unlockedMissions = clamp(data.unlockedMissions || 1, 1, CAMPAIGN.length);
    state.completedMissions = Array.isArray(data.completedMissions) ? data.completedMissions : [];
    state.objectiveStates = data.objectiveStates || {};
    currentMission().objectives.forEach((objective) => {
      if (typeof state.objectiveStates[objective.id] !== 'boolean') state.objectiveStates[objective.id] = false;
    });
    state.scienceScore = data.scienceScore || 0;
    state.discoveries = Array.isArray(data.discoveries) ? data.discoveries : [];
    state.purchasedUpgrades = Array.isArray(data.purchasedUpgrades) ? data.purchasedUpgrades : [];
    state.activeCrew = CREW.some((member) => member.id === data.activeCrew) ? data.activeCrew : 'commander';
    state.crewMetrics = { morale: clamp(data.crewMetrics?.morale ?? 92, 0, 100), fatigue: clamp(data.crewMetrics?.fatigue ?? 8, 0, 100) };
    state.activeSideOperation = SIDE_OPERATIONS.find((operation) => operation.id === data.activeSideOperationId) || null;
    state.sideOperationProgress = data.sideOperationProgress || 0;
    state.sideOpsCompleted = data.sideOpsCompleted || 0;
    state.achievements = Array.isArray(data.achievements) ? data.achievements : [];
    if (state.completedMissions.includes('europa-abyss')) state.unlockedMissions = Math.max(state.unlockedMissions, 7);
    if (state.completedMissions.includes('jupiter-crown')) state.unlockedMissions = Math.max(state.unlockedMissions, 10);
    if (state.completedMissions.includes('singularity-lens')) state.unlockedMissions = Math.max(state.unlockedMissions, 11);
    if (state.completedMissions.includes('mothership-contact')) state.unlockedMissions = Math.max(state.unlockedMissions, 12);
    state.powerMode = ['balanced', 'engines', 'shields', 'science'].includes(data.powerMode) ? data.powerMode : 'balanced';
    setPowerMode(state.powerMode, false);
    state.hudMode = HUD_MODES.includes(data.hudMode) ? data.hudMode : state.hudMode;
    state.hudModeIndex = HUD_MODES.indexOf(state.hudMode);
    state.orbitalAssist = Boolean(data.orbitalAssist);
    state.tutorialCompleted = Boolean(data.tutorialCompleted);
    state.cameraShake = data.cameraShake !== false;
    state.invertY = data.invertY === true;
    state.mouseSensitivity = clamp(data.mouseSensitivity ?? state.mouseSensitivity, 0.5, 1.8);
    state.uiScale = clamp(data.uiScale ?? state.uiScale, 0.8, 1.25);
    state.scanProgress = data.scanProgress || 0;
    state.payloadDeployed = Boolean(data.payloadDeployed);
    state.transmission = data.transmission || 0;
    state.serviceProgress = data.serviceProgress || 0;
    state.missionComplete = Boolean(data.missionComplete);
    state.systems = { ...state.systems, ...(data.systems || {}) };
    state.audioEnabled = data.audioEnabled !== false;
    state.musicEnabled = data.musicEnabled !== false;
    state.motionEnabled = data.motionEnabled !== false;
    state.musicVolume = clamp(data.musicVolume ?? state.musicVolume, 0, 1);
    state.adaptivePerformance = data.adaptivePerformance !== false;
    state.renderScale = clamp(data.renderScale ?? 1, 0.65, 1);
    state.cameraMode = ['cockpit', 'third-person', 'command'].includes(data.cameraMode) ? data.cameraMode : state.cameraMode;
    state.cameraIndex = Math.max(0, ['cockpit', 'third-person', 'command'].indexOf(state.cameraMode));
    state.thirdPersonDistance = clamp(data.thirdPersonDistance ?? state.thirdPersonDistance, 5.4, 15.5);
    state.thirdPersonHeight = clamp(data.thirdPersonHeight ?? state.thirdPersonHeight, 1.4, 5.0);
    const restoredCameraLabel = state.cameraMode === 'third-person' ? 'THIRD PERSON' : state.cameraMode.toUpperCase();
    $('#camera-mode').textContent = restoredCameraLabel;
    $('#camera-button').textContent = `CAM: ${restoredCameraLabel}`;
    if (['low', 'optimized', 'high', 'cinematic'].includes(data.quality)) applyQuality(data.quality, false);
    $('#audio-toggle').checked = state.audioEnabled;
    $('#music-toggle').checked = state.musicEnabled;
    $('#motion-toggle').checked = state.motionEnabled;
    $('#camera-shake-toggle').checked = state.cameraShake;
    $('#invert-y-toggle').checked = state.invertY;
    $('#mouse-sensitivity').value = Math.round(state.mouseSensitivity * 100);
    $('#mouse-sensitivity-label').textContent = `${Math.round(state.mouseSensitivity * 100)}%`;
    setUiScale(state.uiScale, false);
    applyHudMode(state.hudMode, false);
    document.body.classList.toggle('reduce-motion', !state.motionEnabled);
    document.body.classList.toggle('reduce-camera-shake', !state.cameraShake);
    $('#adaptive-toggle').checked = state.adaptivePerformance;
    $('#music-volume').value = Math.round(state.musicVolume * 100);
    $('#music-volume-label').textContent = `${Math.round(state.musicVolume * 100)}%`;
    if (state.musicEnabled) startGalaxyMusic(); else stopGalaxyMusic();
    if (Array.isArray(data.shipPosition)) ship.position.fromArray(data.shipPosition);
    if (Array.isArray(data.shipQuaternion)) ship.quaternion.fromArray(data.shipQuaternion);
    if (Array.isArray(data.shipVelocity)) state.shipVelocity.fromArray(data.shipVelocity);
    if (state.payloadDeployed && !state.missionComplete) {
      payload.visible = true;
      payload.position.copy(ship.position).add(new THREE.Vector3(0.4, -0.2, 0.5));
    }
    selectInstrument(currentMission().instrument);
    selectTarget(data.selectedTargetId || 'ship');
    if (!state.selectedTarget) state.orbitalAssist = false;
    $('#orbit-assist-button').textContent = `ORBIT: ${state.orbitalAssist ? 'ASSIST' : 'OFF'}`;
    $('#orbit-guidance').classList.toggle('hidden', !state.orbitalAssist);
    renderCampaign();
    renderResearch();
    renderCrew();
    renderOperations();
    renderCodex();
    updateMissionUI();
    if (data.version < 7) saveGame(false);
    return true;
  } catch {
    return false;
  }
}

function resetSave() {
  localStorage.removeItem(SAVE_KEY);
  localStorage.removeItem(LEGACY_SAVE_KEY);
  localStorage.removeItem(OLDER_SAVE_KEY);
  localStorage.removeItem(ANCIENT_SAVE_KEY);
  localStorage.removeItem(ORIGINAL_SAVE_KEY);
  localStorage.removeItem(FOUNDING_SAVE_KEY);
  state.unlockedMissions = 1;
  state.completedMissions = [];
  state.scienceScore = 0;
  state.discoveries = [];
  state.purchasedUpgrades = [];
  state.activeCrew = 'commander';
  state.crewMetrics = { morale: 92, fatigue: 8 };
  state.activeSideOperation = null;
  state.sideOperationProgress = 0;
  state.sideOpsCompleted = 0;
  state.achievements = [];
  state.powerMode = 'balanced';
  state.hudMode = 'exploration';
  state.hudModeIndex = 0;
  state.orbitalAssist = false;
  state.tutorialCompleted = false;
  state.cameraShake = true;
  state.invertY = false;
  state.mouseSensitivity = 1;
  state.uiScale = 1;
  applyHudMode('exploration', false);
  setUiScale(1, false);
  $('#orbit-guidance').classList.add('hidden');
  $('#orbit-assist-button').textContent = 'ORBIT: OFF';
  state.elapsed = 0;
  setPowerMode('balanced', false);
  state.systems = { hull: 100, shield: 100, power: 100, fuel: 100, heat: 18 };
  resetMissionRuntime(0, false);
  if (state.started) completeObjective('calibration');
  $('#load-boot-button').disabled = true;
  $('#save-detected').classList.add('hidden');
  renderCrew();
  renderOperations();
  renderCodex();
  updateSideOperationStrip();
  log('Commander save reset. New campaign initialized.', 'warning');
}

function targetPixelRatio(profile) {
  const cap = profile === 'low' ? 1 : profile === 'optimized' ? 1.35 : profile === 'high' ? 1.7 : 2;
  return Math.min(devicePixelRatio || 1, cap) * state.renderScale;
}

function readViewportSize() {
  const root = document.documentElement;
  const visual = window.visualViewport;
  const width = Math.max(1, Math.round(visual?.width || root.clientWidth || window.innerWidth || 1));
  const height = Math.max(1, Math.round(visual?.height || root.clientHeight || window.innerHeight || 1));
  return { width, height };
}

function syncRenderSurface(force = false) {
  if (!renderer || !camera) return;
  const { width, height } = readViewportSize();
  const canvas = renderer.domElement;
  const rect = canvas.getBoundingClientRect();
  const changed = force
    || renderViewport.width !== width
    || renderViewport.height !== height
    || Math.abs(rect.width - width) > 2
    || Math.abs(rect.height - height) > 2;
  if (!changed) return;

  renderViewport.width = width;
  renderViewport.height = height;
  canvas.style.inset = '0px';
  canvas.style.width = `${width}px`;
  canvas.style.height = `${height}px`;
  canvas.style.maxWidth = 'none';
  canvas.style.maxHeight = 'none';

  renderer.setPixelRatio(Math.max(0.58, targetPixelRatio(state.quality)));
  renderer.setSize(width, height, false);
  renderer.setViewport(0, 0, width, height);
  renderer.setScissorTest(false);
  camera.aspect = width / height;
  camera.updateProjectionMatrix();
}

function applyRendererScale() {
  if (!renderer) return;
  syncRenderSurface(true);
  const label = $('#render-scale-label');
  if (label) label.textContent = `${Math.round(state.renderScale * 100)}%`;
}

function updateRenderSurfaceWatchdog(dt) {
  if (!renderer) return;
  state.viewportTimer += dt;
  if (state.viewportTimer < 0.9) return;
  state.viewportTimer = 0;
  const { width, height } = readViewportSize();
  const rect = renderer.domElement.getBoundingClientRect();
  const gl = renderer.getContext();
  const cssMismatch = Math.abs(rect.width - width) > 2 || Math.abs(rect.height - height) > 2;
  const targetAspect = width / height;
  const bufferAspect = gl.drawingBufferHeight > 0 ? gl.drawingBufferWidth / gl.drawingBufferHeight : targetAspect;
  if (cssMismatch || Math.abs(bufferAspect - targetAspect) > 0.025) syncRenderSurface(true);
}

function updateAdaptivePerformance(dt) {
  if (!state.started || !state.adaptivePerformance || state.photoMode) return;
  state.performanceTimer += dt;
  if (state.performanceTimer < 2.2) return;
  state.performanceTimer = 0;
  const minimum = state.quality === 'low' ? 0.78 : state.quality === 'optimized' ? 0.66 : state.quality === 'high' ? 0.72 : 0.7;
  if (state.fps < 40 && state.renderScale > minimum) {
    state.renderScale = Math.max(minimum, state.renderScale - 0.07);
    state.performanceStableTicks = 0;
    applyRendererScale();
    log(`Adaptive renderer reduced scale to ${Math.round(state.renderScale * 100)}% to protect frame rate.`, 'warning');
  } else if (state.fps > 56 && state.renderScale < 1) {
    state.performanceStableTicks += 1;
    if (state.performanceStableTicks >= 3) {
      state.renderScale = Math.min(1, state.renderScale + 0.05);
      state.performanceStableTicks = 0;
      applyRendererScale();
    }
  } else {
    state.performanceStableTicks = Math.max(0, state.performanceStableTicks - 1);
  }

  const nextBudget = state.fps < 31 ? 'MINIMAL' : state.fps < 44 ? 'REDUCED' : 'FULL';
  if (nextBudget !== state.effectBudget) {
    applyEffectBudget(nextBudget);
    if (nextBudget !== 'FULL') log(`Performance lab switched effects to ${nextBudget}.`, 'warning');
  }
}

function applyQuality(profile, persist = true) {
  if (!['low', 'optimized', 'high', 'cinematic'].includes(profile)) profile = 'optimized';
  state.quality = profile;
  if (persist) state.renderScale = 1;
  if (renderer) {
    applyRendererScale();
    renderer.toneMappingExposure = profile === 'low' ? 1.0 : profile === 'optimized' ? 1.08 : profile === 'high' ? 1.12 : 1.18;
  }
  if (scene?.fog) scene.fog.density = profile === 'low' ? 0.00142 : profile === 'cinematic' ? 0.00082 : 0.00108;
  if (stars) {
    stars.material.opacity = profile === 'low' ? 0.62 : profile === 'cinematic' ? 1 : 0.9;
    stars.material.size = profile === 'cinematic' ? 0.82 : profile === 'high' ? 0.72 : 0.62;
  }
  if (galaxyBackdrop) {
    galaxyBackdrop.visible = profile !== 'low';
    galaxyBackdrop.children.forEach((child, index) => {
      if (child.material?.opacity !== undefined) child.material.opacity = index < 3 ? (profile === 'cinematic' ? 0.72 : 0.5) : (profile === 'cinematic' ? 0.68 : 0.46);
    });
  }
  if (jupiterAuroraNorth) {
    const visible = profile !== 'low';
    jupiterAuroraNorth.visible = visible;
    jupiterAuroraSouth.visible = visible;
  }
  if (debrisField) debrisField.visible = profile !== 'low';
  if (singularityParticles) singularityParticles.visible = profile !== 'low';
  if (accretionDisks) accretionDisks.children.forEach((disk, index) => { disk.visible = profile !== 'low' || index < 2; });
  if (alienSignalRings) alienSignalRings.visible = profile !== 'low';
  if (alienEscortGroup) alienEscortGroup.visible = profile !== 'low' && state.effectBudget !== 'MINIMAL';
  if (blackHoleLensArcs) blackHoleLensArcs.visible = profile !== 'low';
  if (shipFillLight) shipFillLight.intensity = profile === 'low' ? 0 : 1.6;
  if (shipEngineLight) shipEngineLight.intensity = profile === 'low' ? 0 : 2.4;
  if (shipDetailGroup) shipDetailGroup.visible = profile !== 'low';
  if (magnetosphereBuoys) magnetosphereBuoys.children.forEach((buoy, index) => { buoy.visible = profile !== 'low' || index % 2 === 0; });
  document.body.classList.toggle('cinematic-profile', profile === 'cinematic');
  applyEffectBudget(state.effectBudget);
  $$('.quality-button').forEach((button) => button.classList.toggle('active', button.dataset.quality === profile));
  if (persist) {
    saveGame(false);
    log(`Graphics profile applied: ${profile.toUpperCase()}.`);
  }
}

function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.04);
  try {
    if (state.started && !state.failed) state.elapsed += dt;
    updateCelestial(dt);
    updateTargetData();
    updateFlight(dt);
    updateTargetData();
    updateScience(dt);
    updateHazards(dt);
    updateSingularityEffects(dt);
    updateAnomalies(dt);
    updateCrew(dt);
    updateShipVisuals(dt);
    updateCamera(dt);
    updateOrbitalGuidance(dt);
    updateTutorial(dt);
    updateHUD(dt);
    updateProfiler(dt);
    updateRenderSurfaceWatchdog(dt);
    updateAdaptivePerformance(dt);
    updateAutosave(dt);
    drawMap();
  } catch (error) {
    runtimeFaultCount += 1;
    console.error('OrbitLabs recoverable frame fault:', error);
    state.autopilot = false;
    state.autopilotHolding = false;
    state.orbitalAssist = false;
    state.shipVelocity.set(0, 0, 0);
    recoverCameraRig(error?.message || 'frame update fault');
    if (state.started && state.elapsed - lastRuntimeFaultAt > 2.5) {
      lastRuntimeFaultAt = state.elapsed;
      log('Flight computer isolated a render fault and restored safe manual control.', 'warning');
    }
  }

  if (!isFiniteVector3(camera.position) || !isFiniteQuaternion(camera.quaternion)) recoverCameraRig('pre-render validation');
  try {
    renderer.render(scene, camera);
  } catch (error) {
    runtimeFaultCount += 1;
    console.error('OrbitLabs renderer fault:', error);
    recoverCameraRig('renderer recovery');
  }
}

function onResize() {
  cancelAnimationFrame(resizeFrame);
  resizeFrame = requestAnimationFrame(() => syncRenderSurface(true));
}

initThree();
setupUI();
bootSequence();
log('OrbitLabs Phase 7.2 Render Recovery kernel initialized.');
animate();
