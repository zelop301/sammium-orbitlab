import * as THREE from "three";
import { DEEP_SPACE_OBJECTS, MINING_ASTEROIDS, PLANETS, SUN } from "../data/catalog.js";
import { ProceduralTextureFactory } from "./ProceduralTextureFactory.js";

const UP = new THREE.Vector3(0, 1, 0);
const TEMP_VECTOR = new THREE.Vector3();
const TEMP_VECTOR_2 = new THREE.Vector3();
const TEMP_TARGET = new THREE.Vector3();

const MOON = {
  name: "Moon",
  color: "#cfd4dc",
  radius: 2.15,
  textureStyle: "rocky",
  axialTilt: 6.7,
  rotationSpeed: 0.08,
  roughness: 0.98,
  bumpScale: 1.2,
};

export class Renderer {
  constructor(canvas, eventBus) {
    this.canvas = canvas;
    this.eventBus = eventBus;
    this.width = window.innerWidth;
    this.height = window.innerHeight;

    this.webgl = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: false,
      powerPreference: "high-performance",
      logarithmicDepthBuffer: false,
    });
    this.webgl.outputColorSpace = THREE.SRGBColorSpace;
    this.webgl.toneMapping = THREE.ACESFilmicToneMapping;
    this.webgl.toneMappingExposure = 1.12;
    this.webgl.shadowMap.enabled = false;
    this.webgl.setClearColor(0x01030a, 1);

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x01030a);
    this.scene.fog = new THREE.FogExp2(0x01030a, 0.00038);
    this.scene.environment = createEnvironmentCube();

    this.camera = new THREE.PerspectiveCamera(
      48,
      this.width / this.height,
      0.08,
      9000,
    );
    this.camera.up.copy(UP);

    this.cameraRig = {
      mode: "system",
      targetName: "Earth",
      focus: new THREE.Vector3(),
      desiredFocus: new THREE.Vector3(),
      position: new THREE.Vector3(470, 430, 610),
      desiredPosition: new THREE.Vector3(470, 430, 610),
      yaw: 0.72,
      pitch: 0.53,
      distance: 860,
      desiredDistance: 860,
      shake: 0,
      cinematic: null,
    };

    this.flags = {
      orbits: true,
      labels: true,
      asteroidBelt: true,
      textures: true,
      inclination: true,
    };

    this.settings = {
      reducedMotion: false,
      minimap: true,
      graphicsQuality: "high",
      cockpitHud: true,
      orbitalInclination: true,
      proceduralTextures: true,
    };

    this.textureFactory = new ProceduralTextureFactory(this.webgl);
    this.raycaster = new THREE.Raycaster();
    this.pointer = new THREE.Vector2();
    this.selectableMeshes = [];
    this.bodyVisuals = new Map();
    this.orbitLines = new Map();
    this.effects = [];
    this.remoteFleetVisuals = new Map();
    this.blackHoleVisual = null;
    this.lastState = null;
    this.lastRenderTime = performance.now();
    this.frameCounter = 0;
    this.lastStatsAt = performance.now();
    this.lastFps = 60;

    this.labelsLayer = document.getElementById("labelsLayer");
    this.navMarker = document.getElementById("navMarker");
    this.cockpitOverlay = document.getElementById("cockpitOverlay");
    this.pauseOverlay = document.getElementById("pauseOverlay");
    this.minimapCanvas = document.getElementById("minimapCanvas");
    this.minimapContext = this.minimapCanvas?.getContext("2d") ?? null;
    this.minimapPanel = document.getElementById("minimapPanel");
    this.renderStats = document.getElementById("renderStats");
    this.webglBadge = document.getElementById("webglBadge");

    this.createLighting();
    this.createEnvironment();
    this.createBodies();
    this.createOrbitLines();
    this.createAsteroidBelt();
    this.createMiningAsteroids();
    this.createShip();
    this.createGuidanceObjects();
    this.createLabels();

    this.resize();
    this.setCameraMode("system");
  }

  createLighting() {
    this.ambientLight = new THREE.HemisphereLight(0x6688bb, 0x03050d, 0.32);
    this.scene.add(this.ambientLight);

    this.sunLight = new THREE.PointLight(0xffe3a1, 240000, 0, 2);
    this.sunLight.position.set(0, 0, 0);
    this.scene.add(this.sunLight);

    this.fillLight = new THREE.DirectionalLight(0x79a7ff, 0.28);
    this.fillLight.position.set(-240, 380, 160);
    this.scene.add(this.fillLight);
  }

  createEnvironment() {
    const stars = createStarfieldGeometry(7200, 2100, 88023);
    const starMaterial = new THREE.PointsMaterial({
      color: 0xd5e8ff,
      size: 1.45,
      sizeAttenuation: true,
      transparent: true,
      opacity: 0.86,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    this.starfield = new THREE.Points(stars, starMaterial);
    this.starfield.frustumCulled = false;
    this.scene.add(this.starfield);

    const distantStars = createStarfieldGeometry(2800, 3400, 99012, 0.25);
    const distantMaterial = new THREE.PointsMaterial({
      color: 0x739ac7,
      size: 2.2,
      sizeAttenuation: true,
      transparent: true,
      opacity: 0.36,
      depthWrite: false,
    });
    this.distantStarfield = new THREE.Points(distantStars, distantMaterial);
    this.distantStarfield.frustumCulled = false;
    this.scene.add(this.distantStarfield);

    this.nebulae = [
      this.createNebulaSprite("#224dff", 880, new THREE.Vector3(650, 280, -980), 0.17),
      this.createNebulaSprite("#00cde8", 720, new THREE.Vector3(-870, -180, -1250), 0.1),
      this.createNebulaSprite("#8b35ff", 620, new THREE.Vector3(780, -420, -1680), 0.08),
    ];

    this.galaxyDisk = this.createGalaxyDisk();
    this.scene.add(this.galaxyDisk);
    this.distantGalaxies = [
      this.createNebulaSprite("#ffd7ac", 360, new THREE.Vector3(2100, 760, -2800), 0.09),
      this.createNebulaSprite("#8ba9ff", 300, new THREE.Vector3(-2400, -420, -3100), 0.08),
    ];
  }

  createGalaxyDisk() {
    const count = 9000;
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const random = seededRandom(512005);
    const warm = new THREE.Color(0xffd9ad);
    const cool = new THREE.Color(0x6b8fff);

    for (let index = 0; index < count; index += 1) {
      const arm = index % 4;
      const radius = 70 + Math.pow(random(), 0.62) * 1760;
      const angle = arm * (Math.PI / 2) + radius * 0.0085 + (random() - 0.5) * 0.48;
      const spread = 18 + radius * 0.035;
      positions[index * 3] = Math.cos(angle) * radius + (random() - 0.5) * spread;
      positions[index * 3 + 1] = (random() - 0.5) * (16 + radius * 0.018);
      positions[index * 3 + 2] = Math.sin(angle) * radius + (random() - 0.5) * spread;
      const color = cool.clone().lerp(warm, Math.max(0, 1 - radius / 1800));
      colors[index * 3] = color.r;
      colors[index * 3 + 1] = color.g;
      colors[index * 3 + 2] = color.b;
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    const material = new THREE.PointsMaterial({
      size: 1.5,
      vertexColors: true,
      transparent: true,
      opacity: 0.12,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const points = new THREE.Points(geometry, material);
    points.rotation.x = 0.18;
    points.frustumCulled = false;
    return points;
  }

  createNebulaSprite(color, scale, position, opacity) {
    const material = new THREE.SpriteMaterial({
      map: this.textureFactory.getRadialGlowTexture(color),
      color,
      transparent: true,
      opacity,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const sprite = new THREE.Sprite(material);
    sprite.position.copy(position);
    sprite.scale.set(scale, scale, 1);
    this.scene.add(sprite);
    return sprite;
  }

  createBodies() {
    const allBodies = [
      SUN,
      ...PLANETS,
      ...DEEP_SPACE_OBJECTS.filter((body) => body.textureStyle !== "blackhole"),
    ];
    for (const body of allBodies) {
      const visual = this.createBodyVisual(body);
      this.bodyVisuals.set(body.name, visual);
      this.scene.add(visual.group);
    }

    const blackHole = DEEP_SPACE_OBJECTS.find((body) => body.textureStyle === "blackhole");
    if (blackHole) {
      const blackHoleVisual = this.createBlackHoleVisual(blackHole);
      this.blackHoleVisual = blackHoleVisual;
      this.bodyVisuals.set(blackHole.name, blackHoleVisual);
      this.scene.add(blackHoleVisual.group);
    }

    const moonVisual = this.createBodyVisual(MOON);
    moonVisual.mesh.userData.selectableName = null;
    this.selectableMeshes = this.selectableMeshes.filter((mesh) => mesh !== moonVisual.mesh);
    this.bodyVisuals.set("Moon", moonVisual);
    this.scene.add(moonVisual.group);
  }

  createBodyVisual(body) {
    const group = new THREE.Group();
    group.name = `${body.name}Visual`;

    const geometry = new THREE.SphereGeometry(
      body.radius,
      body.name === "Sun" ? 64 : 48,
      body.name === "Sun" ? 40 : 32,
    );
    const textures = this.textureFactory.getPlanetTextures(body);
    const isSun = body.name === "Sun";
    const material = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.map,
      bumpMap: textures.bumpMap,
      bumpScale: isSun ? 0.8 : body.bumpScale ?? 0.55,
      roughness: isSun ? 0.55 : body.roughness ?? 0.82,
      metalness: body.metalness ?? 0.02,
      emissive: isSun ? new THREE.Color(0xff8a22) : new THREE.Color(0x000000),
      emissiveMap: isSun ? textures.map : null,
      emissiveIntensity: isSun ? 3.8 : 0,
    });

    const mesh = new THREE.Mesh(geometry, material);
    mesh.name = body.name;
    mesh.userData.selectableName = body.name;
    mesh.rotation.z = THREE.MathUtils.degToRad(body.axialTilt ?? 0);
    group.add(mesh);
    this.selectableMeshes.push(mesh);

    let clouds = null;
    if (body.name === "Earth") {
      const cloudGeometry = new THREE.SphereGeometry(body.radius * 1.012, 48, 32);
      const cloudMaterial = new THREE.MeshStandardMaterial({
        map: this.textureFactory.getCloudTexture(),
        color: 0xffffff,
        transparent: true,
        opacity: 0.5,
        roughness: 0.95,
        metalness: 0,
        depthWrite: false,
      });
      clouds = new THREE.Mesh(cloudGeometry, cloudMaterial);
      clouds.rotation.z = mesh.rotation.z;
      group.add(clouds);
    }

    let atmosphere = null;
    if (body.atmosphereColor) {
      const atmosphereGeometry = new THREE.SphereGeometry(body.radius * 1.08, 40, 26);
      const atmosphereMaterial = new THREE.MeshBasicMaterial({
        color: body.atmosphereColor,
        transparent: true,
        opacity: body.name === "Earth" ? 0.11 : 0.075,
        side: THREE.BackSide,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      });
      atmosphere = new THREE.Mesh(atmosphereGeometry, atmosphereMaterial);
      group.add(atmosphere);
    }

    let rings = null;
    if (body.rings) {
      const ringGeometry = new THREE.RingGeometry(
        body.radius * body.rings.inner,
        body.radius * body.rings.outer,
        160,
        5,
      );
      rotateRingUvs(ringGeometry);
      const ringTexture = this.textureFactory.getRingTexture();
      const ringMaterial = new THREE.MeshStandardMaterial({
        map: ringTexture,
        alphaMap: ringTexture,
        color: 0xffffff,
        transparent: true,
        opacity: 0.92,
        side: THREE.DoubleSide,
        depthWrite: false,
        roughness: 0.88,
        metalness: 0,
      });
      rings = new THREE.Mesh(ringGeometry, ringMaterial);
      rings.rotation.x = Math.PI / 2;
      rings.rotation.z = THREE.MathUtils.degToRad(body.axialTilt ?? 0);
      group.add(rings);
    }

    let glow = null;
    if (isSun) {
      const glowMaterial = new THREE.SpriteMaterial({
        map: this.textureFactory.getRadialGlowTexture("#ffb13b"),
        color: 0xffb13b,
        transparent: true,
        opacity: 0.83,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      });
      glow = new THREE.Sprite(glowMaterial);
      glow.scale.set(body.radius * 8.5, body.radius * 8.5, 1);
      group.add(glow);
    }

    return {
      body,
      group,
      mesh,
      material,
      clouds,
      atmosphere,
      rings,
      glow,
    };
  }

  createBlackHoleVisual(body) {
    const group = new THREE.Group();
    group.name = `${body.name}Visual`;

    const eventHorizon = new THREE.Mesh(
      new THREE.SphereGeometry(body.radius, 64, 48),
      new THREE.MeshBasicMaterial({ color: 0x000000 }),
    );
    eventHorizon.name = body.name;
    eventHorizon.userData.selectableName = body.name;
    group.add(eventHorizon);
    this.selectableMeshes.push(eventHorizon);

    const photonRing = new THREE.Mesh(
      new THREE.TorusGeometry(body.radius * 1.18, body.radius * 0.075, 18, 160),
      new THREE.MeshBasicMaterial({
        color: 0xe5a2ff,
        transparent: true,
        opacity: 0.9,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    );
    photonRing.rotation.x = Math.PI / 2;
    group.add(photonRing);

    const diskTexture = this.textureFactory.getRingTexture();
    const disk = new THREE.Mesh(
      new THREE.RingGeometry(body.radius * 1.35, body.radius * 4.4, 256, 12),
      new THREE.MeshBasicMaterial({
        map: diskTexture,
        alphaMap: diskTexture,
        color: 0xff7a38,
        transparent: true,
        opacity: 0.82,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    );
    disk.rotation.x = Math.PI / 2.25;
    disk.rotation.z = THREE.MathUtils.degToRad(body.axialTilt ?? 0);
    group.add(disk);

    const outerGlow = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: this.textureFactory.getRadialGlowTexture("#a94cff"),
        color: 0xa94cff,
        transparent: true,
        opacity: 0.27,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    );
    outerGlow.scale.set(body.radius * 10, body.radius * 10, 1);
    group.add(outerGlow);

    const particleCount = 1200;
    const positions = new Float32Array(particleCount * 3);
    const random = seededRandom(501991);
    for (let index = 0; index < particleCount; index += 1) {
      const angle = random() * Math.PI * 2;
      const radius = body.radius * (1.5 + Math.pow(random(), 0.7) * 3.2);
      positions[index * 3] = Math.cos(angle) * radius;
      positions[index * 3 + 1] = (random() - 0.5) * body.radius * 0.22;
      positions[index * 3 + 2] = Math.sin(angle) * radius;
    }
    const particleGeometry = new THREE.BufferGeometry();
    particleGeometry.setAttribute(
      "position",
      new THREE.BufferAttribute(positions, 3),
    );
    const particles = new THREE.Points(
      particleGeometry,
      new THREE.PointsMaterial({
        color: 0xffb16a,
        size: 1.8,
        transparent: true,
        opacity: 0.72,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    );
    particles.rotation.x = Math.PI / 2.25;
    particles.rotation.z = disk.rotation.z;
    group.add(particles);

    return {
      body,
      group,
      mesh: eventHorizon,
      material: eventHorizon.material,
      photonRing,
      disk,
      particles,
      outerGlow,
    };
  }

  createMiningAsteroids() {
    const random = seededRandom(70271);
    for (const asteroid of MINING_ASTEROIDS) {
      const geometry = new THREE.IcosahedronGeometry(asteroid.radius, 2);
      const positions = geometry.attributes.position;
      for (let index = 0; index < positions.count; index += 1) {
        const scale = 0.82 + random() * 0.34;
        positions.setXYZ(
          index,
          positions.getX(index) * scale,
          positions.getY(index) * scale,
          positions.getZ(index) * scale,
        );
      }
      positions.needsUpdate = true;
      geometry.computeVertexNormals();

      const material = new THREE.MeshStandardMaterial({
        color: asteroid.color,
        roughness: 0.88,
        metalness: asteroid.type.includes("M-type") ? 0.48 : 0.12,
        emissive: asteroid.name === "Nyx Crystal" ? 0x2b155d : 0x000000,
        emissiveIntensity: asteroid.name === "Nyx Crystal" ? 0.7 : 0,
      });
      const mesh = new THREE.Mesh(geometry, material);
      mesh.name = asteroid.name;
      mesh.userData.selectableName = asteroid.name;
      const group = new THREE.Group();
      group.add(mesh);
      this.scene.add(group);
      this.selectableMeshes.push(mesh);
      this.bodyVisuals.set(asteroid.name, {
        body: asteroid,
        group,
        mesh,
        material,
        asteroid: true,
      });
    }
  }

  createOrbitLines() {
    for (const planet of PLANETS) {
      const geometry = new THREE.BufferGeometry();
      const material = new THREE.LineBasicMaterial({
        color: 0x315c88,
        transparent: true,
        opacity: 0.28,
        depthWrite: false,
      });
      const line = new THREE.LineLoop(geometry, material);
      line.name = `${planet.name}Orbit`;
      this.orbitLines.set(planet.name, line);
      this.scene.add(line);
    }
  }

  rebuildOrbitLines(solarSystem) {
    for (const planet of solarSystem.planets) {
      const line = this.orbitLines.get(planet.name);
      if (!line) continue;
      const points = solarSystem.getOrbitPoints(planet, 256).map((position) =>
        this.toSceneVector(position),
      );
      line.geometry.dispose();
      line.geometry = new THREE.BufferGeometry().setFromPoints(points);
    }
  }

  createAsteroidBelt() {
    const count = 1500;
    const positions = new Float32Array(count * 3);
    const random = seededRandom(300184);
    for (let index = 0; index < count; index += 1) {
      const angle = random() * Math.PI * 2;
      const radius = 208 + random() * 31;
      const inclination = (random() - 0.5) * 0.1;
      positions[index * 3] = Math.cos(angle) * radius;
      positions[index * 3 + 1] = Math.sin(angle * 2.3) * 2.8 + inclination * radius;
      positions[index * 3 + 2] = Math.sin(angle) * radius;
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    const material = new THREE.PointsMaterial({
      color: 0xaab8c9,
      size: 0.8,
      transparent: true,
      opacity: 0.48,
      depthWrite: false,
    });
    this.asteroidBelt = new THREE.Points(geometry, material);
    this.scene.add(this.asteroidBelt);
  }

  createShip() {
    this.shipGroup = new THREE.Group();
    this.shipGroup.name = "SammiumVoyager3D";

    const hullMaterial = new THREE.MeshStandardMaterial({
      color: 0xdff9ff,
      roughness: 0.27,
      metalness: 0.72,
      emissive: 0x062535,
      emissiveIntensity: 0.7,
    });
    const accentMaterial = new THREE.MeshStandardMaterial({
      color: 0x37cfff,
      roughness: 0.2,
      metalness: 0.78,
      emissive: 0x0b6d9c,
      emissiveIntensity: 1.25,
    });
    const darkMaterial = new THREE.MeshStandardMaterial({
      color: 0x091322,
      roughness: 0.34,
      metalness: 0.68,
    });
    const glassMaterial = new THREE.MeshPhysicalMaterial({
      color: 0x4ccfff,
      transparent: true,
      opacity: 0.55,
      roughness: 0.08,
      metalness: 0.05,
      transmission: 0.3,
      thickness: 0.5,
      emissive: 0x073a58,
      emissiveIntensity: 1.2,
    });

    const fuselage = new THREE.Mesh(
      new THREE.CylinderGeometry(1.65, 2.15, 8.2, 20),
      hullMaterial,
    );
    fuselage.rotation.x = Math.PI / 2;
    fuselage.position.z = 0.2;
    this.shipGroup.add(fuselage);

    const nose = new THREE.Mesh(
      new THREE.ConeGeometry(1.7, 4.2, 20),
      hullMaterial,
    );
    nose.rotation.x = Math.PI / 2;
    nose.position.z = -5.8;
    this.shipGroup.add(nose);

    const cockpit = new THREE.Mesh(
      new THREE.SphereGeometry(1.25, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.64),
      glassMaterial,
    );
    cockpit.scale.set(1, 0.55, 1.5);
    cockpit.position.set(0, 1.15, -2.55);
    cockpit.rotation.x = -0.15;
    this.shipGroup.add(cockpit);

    const wingGeometry = new THREE.BoxGeometry(6.8, 0.24, 2.3);
    const wings = new THREE.Mesh(wingGeometry, darkMaterial);
    wings.position.z = 1.1;
    this.shipGroup.add(wings);

    const wingAccent = new THREE.Mesh(
      new THREE.BoxGeometry(5.9, 0.1, 0.34),
      accentMaterial,
    );
    wingAccent.position.set(0, 0.16, 1.05);
    this.shipGroup.add(wingAccent);

    for (const side of [-1, 1]) {
      const engine = new THREE.Mesh(
        new THREE.CylinderGeometry(0.55, 0.75, 2.8, 18),
        darkMaterial,
      );
      engine.rotation.x = Math.PI / 2;
      engine.position.set(side * 2.05, -0.1, 3.2);
      this.shipGroup.add(engine);
    }

    const flameTexture = this.textureFactory.getRadialGlowTexture("#54e8ff");
    const flameMaterial = new THREE.SpriteMaterial({
      map: flameTexture,
      color: 0x54e8ff,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    this.engineFlame = new THREE.Sprite(flameMaterial);
    this.engineFlame.position.set(0, 0, 5.2);
    this.engineFlame.scale.set(4, 7.5, 1);
    this.shipGroup.add(this.engineFlame);

    this.engineLight = new THREE.PointLight(0x45ddff, 0, 45, 2);
    this.engineLight.position.set(0, 0, 5.2);
    this.shipGroup.add(this.engineLight);

    this.scene.add(this.shipGroup);

    this.shipTrailGeometry = new THREE.BufferGeometry();
    this.shipTrailMaterial = new THREE.LineBasicMaterial({
      color: 0x55e8ff,
      transparent: true,
      opacity: 0.44,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    this.shipTrail = new THREE.Line(this.shipTrailGeometry, this.shipTrailMaterial);
    this.scene.add(this.shipTrail);
  }

  createGuidanceObjects() {
    this.selectionSprite = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: this.textureFactory.getSelectionRingTexture("#55e8ff"),
        color: 0xffffff,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    );
    this.scene.add(this.selectionSprite);

    this.missionZone = new THREE.Mesh(
      new THREE.SphereGeometry(1, 32, 20),
      new THREE.MeshBasicMaterial({
        color: 0x4ef0aa,
        transparent: true,
        opacity: 0.09,
        wireframe: true,
        depthWrite: false,
      }),
    );
    this.missionZone.visible = false;
    this.scene.add(this.missionZone);
  }

  createLabels() {
    if (!this.labelsLayer) return;
    this.labels = new Map();
    for (const body of [SUN, ...PLANETS, ...DEEP_SPACE_OBJECTS, ...MINING_ASTEROIDS]) {
      const label = document.createElement("span");
      label.className = "space-label";
      label.textContent = body.name;
      label.dataset.object = body.name;
      this.labelsLayer.append(label);
      this.labels.set(body.name, label);
    }
    const shipLabel = document.createElement("span");
    shipLabel.className = "space-label ship-label";
    shipLabel.textContent = "VOYAGER";
    this.labelsLayer.append(shipLabel);
    this.labels.set("Sammium Voyager", shipLabel);
  }

  resize() {
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.camera.aspect = this.width / this.height;
    this.camera.updateProjectionMatrix();
    this.applyQualitySettings();
    this.webgl.setSize(this.width, this.height, false);

    if (this.minimapCanvas) {
      const size = this.width < 700 ? 128 : 158;
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      this.minimapCanvas.width = Math.floor(size * ratio);
      this.minimapCanvas.height = Math.floor(size * ratio);
      this.minimapCanvas.style.width = `${size}px`;
      this.minimapCanvas.style.height = `${size}px`;
      this.minimapContext?.setTransform(ratio, 0, 0, ratio, 0, 0);
    }
  }

  setSettings(settings) {
    this.settings = { ...this.settings, ...settings };
    this.flags.inclination = this.settings.orbitalInclination !== false;
    this.flags.textures = this.settings.proceduralTextures !== false;
    this.applyQualitySettings();
    this.updateMaterialVisibility();
    if (this.minimapPanel) {
      this.minimapPanel.hidden = !this.settings.minimap;
    }
    if (this.lastState) this.rebuildOrbitLines(this.lastState.solarSystem);
    this.updateCockpitVisibility();
  }

  applyQualitySettings() {
    const quality = this.settings.graphicsQuality ?? "high";
    const deviceRatio = window.devicePixelRatio || 1;
    const ratio = quality === "performance"
      ? Math.min(deviceRatio, 1)
      : quality === "balanced"
        ? Math.min(deviceRatio, 1.5)
        : Math.min(deviceRatio, 2);
    this.webgl.setPixelRatio(ratio);
    this.scene.fog.density = quality === "performance" ? 0.00052 : 0.00038;
    if (this.webglBadge) {
      this.webglBadge.textContent = `WEBGL 2 · ${quality.toUpperCase()} · PBR`;
    }
  }

  updateMaterialVisibility() {
    for (const visual of this.bodyVisuals.values()) {
      if (visual.body?.textureStyle === "blackhole" || visual.asteroid) {
        continue;
      }
      if (visual.material) {
        visual.material.map = this.flags.textures
          ? this.textureFactory.getPlanetTextures(visual.body).map
          : null;
        visual.material.bumpMap = this.flags.textures
          ? this.textureFactory.getPlanetTextures(visual.body).bumpMap
          : null;
        visual.material.color.set(this.flags.textures ? 0xffffff : visual.body.color);
        if (visual.body.name === "Sun") {
          visual.material.emissiveMap = this.flags.textures
            ? this.textureFactory.getPlanetTextures(visual.body).map
            : null;
        }
        visual.material.needsUpdate = true;
      }
      if (visual.clouds) visual.clouds.visible = this.flags.textures;
    }
  }

  setFlags(nextFlags) {
    this.flags = { ...this.flags, ...nextFlags };
    if ("textures" in nextFlags) this.updateMaterialVisibility();
  }

  setCameraMode(mode, targetName = null) {
    this.cameraRig.cinematic = null;
    this.cameraRig.mode = mode;
    if (targetName) this.cameraRig.targetName = targetName;

    if (mode === "system") {
      this.cameraRig.desiredDistance = this.width < 800 ? 2100 : 1750;
      this.cameraRig.yaw = 0.72;
      this.cameraRig.pitch = 0.53;
    } else if (mode === "ship") {
      this.cameraRig.desiredDistance = 44;
    } else if (mode === "target") {
      this.cameraRig.desiredDistance = 72;
    } else if (mode === "cockpit") {
      this.cameraRig.desiredDistance = 1;
    }

    const targetFov = mode === "cockpit" ? 72 : mode === "ship" ? 54 : 48;
    this.camera.fov = targetFov;
    this.camera.updateProjectionMatrix();
    this.updateCockpitVisibility();
  }

  toggleCockpit() {
    this.setCameraMode(this.cameraRig.mode === "cockpit" ? "ship" : "cockpit");
  }

  focusObject(name) {
    this.setCameraMode("target", name);
  }

  pan(dx, dy) {
    if (this.cameraRig.mode === "cockpit") return;
    this.cameraRig.cinematic = null;
    this.cameraRig.mode = "free";
    this.cameraRig.yaw -= dx * 0.005;
    this.cameraRig.pitch = clamp(
      this.cameraRig.pitch + dy * 0.004,
      -0.12,
      Math.PI * 0.47,
    );
  }

  zoomAt(_screenX, _screenY, deltaY) {
    if (this.cameraRig.mode === "cockpit") return;
    this.cameraRig.cinematic = null;
    if (this.cameraRig.mode !== "ship" && this.cameraRig.mode !== "target") {
      this.cameraRig.mode = "free";
    }
    const factor = Math.exp(deltaY * 0.0012);
    this.cameraRig.desiredDistance = clamp(
      this.cameraRig.desiredDistance * factor,
      16,
      3600,
    );
  }

  hitTest(screenX, screenY) {
    const rect = this.canvas.getBoundingClientRect();
    this.pointer.x = ((screenX - rect.left) / rect.width) * 2 - 1;
    this.pointer.y = -((screenY - rect.top) / rect.height) * 2 + 1;
    this.raycaster.setFromCamera(this.pointer, this.camera);
    const intersections = this.raycaster.intersectObjects(this.selectableMeshes, false);
    return intersections[0]?.object?.userData?.selectableName ?? null;
  }

  shake(amount) {
    if (this.settings.reducedMotion) return;
    this.cameraRig.shake = Math.max(this.cameraRig.shake, amount);
  }

  emitCollision({ x, y, z = 0, body, damage }) {
    const origin = this.toSceneVector({ x, y, z }, true);
    const count = Math.round(22 + damage * 1.3);
    const positions = new Float32Array(count * 3);
    const velocities = [];
    const random = seededRandom(Math.round(performance.now()));

    for (let index = 0; index < count; index += 1) {
      positions[index * 3] = origin.x;
      positions[index * 3 + 1] = origin.y;
      positions[index * 3 + 2] = origin.z;
      velocities.push(
        new THREE.Vector3(
          (random() - 0.5) * 28,
          (random() - 0.5) * 28,
          (random() - 0.5) * 28,
        ),
      );
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    const material = new THREE.PointsMaterial({
      color: body?.color ?? "#ffd166",
      size: 1.8,
      transparent: true,
      opacity: 1,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const points = new THREE.Points(geometry, material);
    this.scene.add(points);
    this.effects.push({ type: "sparks", object: points, velocities, age: 0, life: 1.15 });
    this.shake(Math.min(22, 5 + damage * 0.42));
  }

  emitScanPulse(targetPosition, color) {
    const material = new THREE.MeshBasicMaterial({
      color,
      transparent: true,
      opacity: 0.68,
      wireframe: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const pulse = new THREE.Mesh(new THREE.SphereGeometry(1, 28, 18), material);
    pulse.position.copy(this.toSceneVector(targetPosition));
    this.scene.add(pulse);
    this.effects.push({ type: "scan", object: pulse, age: 0, life: 1.05 });
  }

  emitMiningBeam(targetPosition, color, progress = 0) {
    if (!this.lastState) return;
    const origin = this.toSceneVector(this.lastState.ship, true);
    const target = this.toSceneVector(targetPosition, true);
    const geometry = new THREE.BufferGeometry().setFromPoints([origin, target]);
    const material = new THREE.LineBasicMaterial({
      color: color ?? "#55e8ff",
      transparent: true,
      opacity: 0.82,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const beam = new THREE.Line(geometry, material);
    this.scene.add(beam);
    this.effects.push({ type: "mining", object: beam, age: 0, life: 0.22, progress });
  }

  playJumpEffect(direction = "out") {
    const overlay = document.getElementById("jumpFlash");
    if (overlay) {
      overlay.classList.remove("active", "jump-in");
      void overlay.offsetWidth;
      overlay.classList.add("active");
      if (direction === "in") overlay.classList.add("jump-in");
      window.setTimeout(() => overlay.classList.remove("active", "jump-in"), 900);
    }
    this.shake(direction === "out" ? 8 : 5);
  }

  updateRemoteFleet(state) {
    const peers = state.fleetState?.peers ?? [];
    const activeIds = new Set();

    for (const peer of peers) {
      if (!peer.ship) continue;
      activeIds.add(peer.clientId);
      let visual = this.remoteFleetVisuals.get(peer.clientId);
      if (!visual) {
        visual = this.createRemoteShipVisual(peer.callsign);
        this.remoteFleetVisuals.set(peer.clientId, visual);
        this.scene.add(visual.group);
      }
      visual.group.position.copy(this.toSceneVector(peer.ship, true));
      visual.group.rotation.set(0, -peer.ship.angle - Math.PI / 2, 0);
      visual.flame.material.opacity = peer.ship.boosting ? 0.9 : 0.28;
    }

    for (const [id, visual] of this.remoteFleetVisuals) {
      if (activeIds.has(id)) continue;
      this.scene.remove(visual.group);
      this.remoteFleetVisuals.delete(id);
    }
  }

  createRemoteShipVisual(callsign) {
    const group = new THREE.Group();
    group.name = callsign || "FleetWingman";
    const material = new THREE.MeshStandardMaterial({
      color: 0x72ffb1,
      emissive: 0x0c5c38,
      emissiveIntensity: 1.4,
      metalness: 0.6,
      roughness: 0.3,
    });
    const hull = new THREE.Mesh(new THREE.ConeGeometry(2.2, 7.8, 12), material);
    hull.rotation.x = Math.PI / 2;
    group.add(hull);
    const flame = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: this.textureFactory.getRadialGlowTexture("#72ffb1"),
        color: 0x72ffb1,
        transparent: true,
        opacity: 0.3,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    );
    flame.position.z = 5;
    flame.scale.set(3, 6, 1);
    group.add(flame);
    return { group, flame };
  }

  playLaunchCinematic(targetName, onComplete) {
    this.startCinematic(
      [
        { kind: "body", name: "Earth", distance: 82, duration: 0.95 },
        { kind: "ship", distance: 34, duration: 0.9 },
        { kind: "body", name: targetName, distance: 90, duration: 1.05 },
        { kind: "ship", distance: 44, duration: 0.7 },
      ],
      onComplete,
    );
  }

  playCompletionCinematic(onComplete) {
    this.startCinematic(
      [
        { kind: "ship", distance: 30, duration: 0.7 },
        { kind: "body", name: "Earth", distance: 80, duration: 0.9 },
        { kind: "system", distance: 860, duration: 0.85 },
      ],
      onComplete,
    );
  }

  startCinematic(sequence, onComplete) {
    this.cameraRig.cinematic = { sequence, index: 0, elapsed: 0, onComplete };
    this.cameraRig.mode = "cinematic";
    this.updateCockpitVisibility();
  }

  update(dt, state) {
    this.lastState = state;
    this.updateBodies(dt, state);
    this.updateShip(dt, state);
    this.updateRemoteFleet(state);
    this.updateEffects(dt);
    this.updateGuidance(state);
    this.updateCamera(dt, state);
    this.updateLabels(state);
    this.updateNavigationMarker(state);
    this.cameraRig.shake = Math.max(0, this.cameraRig.shake - dt * 22);

    if (state.ship.boosting && !this.settings.reducedMotion) {
      this.cameraRig.shake = Math.max(this.cameraRig.shake, 1.8);
    }
  }

  updateBodies(dt, state) {
    if (!this.orbitLines.get("Earth")?.geometry?.attributes?.position) {
      this.rebuildOrbitLines(state.solarSystem);
    }

    for (const body of state.solarSystem.inspectableObjects) {
      const visual = this.bodyVisuals.get(body.name);
      if (!visual) continue;
      const position = state.solarSystem.getBodyPosition(body);
      visual.group.position.copy(this.toSceneVector(position));

      const rotationSpeed = body.rotationSpeed ?? 0.12;
      visual.mesh.rotation.y += dt * rotationSpeed;
      if (visual.clouds) visual.clouds.rotation.y += dt * 0.08;
      if (visual.glow) visual.glow.material.rotation += dt * 0.015;
    }

    if (this.blackHoleVisual) {
      this.blackHoleVisual.disk.rotation.z += dt * 0.12;
      this.blackHoleVisual.particles.rotation.z -= dt * 0.18;
      this.blackHoleVisual.photonRing.rotation.z += dt * 0.08;
      const pulse = 1 + Math.sin(performance.now() * 0.0014) * 0.035;
      this.blackHoleVisual.outerGlow.scale.setScalar(
        this.blackHoleVisual.body.radius * 10 * pulse,
      );
    }

    const moonVisual = this.bodyVisuals.get("Moon");
    if (moonVisual) {
      moonVisual.group.position.copy(
        this.toSceneVector(state.solarSystem.getMoonPosition()),
      );
      moonVisual.mesh.rotation.y += dt * MOON.rotationSpeed;
    }

    this.starfield.rotation.y += dt * 0.0022;
    if (this.galaxyDisk) this.galaxyDisk.rotation.y += dt * 0.00012;
    this.distantStarfield.rotation.y -= dt * 0.0008;
    this.asteroidBelt.rotation.y += dt * 0.0025;

    for (const [name, line] of this.orbitLines.entries()) {
      line.visible = this.flags.orbits;
      const highlighted =
        name === state.selectedName || name === state.missionState.mission.target;
      line.material.color.set(highlighted ? 0x55e8ff : 0x315c88);
      line.material.opacity = highlighted ? 0.55 : 0.24;
    }
    this.asteroidBelt.visible = this.flags.asteroidBelt;
  }

  updateShip(dt, state) {
    const { ship } = state;
    const scenePosition = this.toSceneVector(ship, true);
    this.shipGroup.position.copy(scenePosition);
    this.shipGroup.rotation.set(0, -ship.angle - Math.PI / 2, 0);
    this.shipGroup.rotation.z = clamp(-ship.vz * 0.025, -0.18, 0.18);

    const burn = ship.thrusting || ship.reversing;
    const flameOpacity = burn ? (ship.boosting ? 1 : 0.72) : 0;
    const reverseFactor = ship.reversing ? -1 : 1;
    this.engineFlame.material.opacity = flameOpacity;
    this.engineFlame.position.z = 5.2 * reverseFactor;
    this.engineFlame.scale.set(
      ship.boosting ? 5.4 : 4,
      ship.boosting ? 11 : 7.5,
      1,
    );
    this.engineLight.intensity = burn ? (ship.boosting ? 110 : 48) : 0;
    this.engineLight.position.z = 5.2 * reverseFactor;

    const trailPoints = ship.trail.slice(-170).map((point) =>
      this.toSceneVector({ x: point.x, y: point.y, z: point.z ?? 0 }, true),
    );
    this.shipTrail.geometry.dispose();
    this.shipTrail.geometry = new THREE.BufferGeometry().setFromPoints(trailPoints);
    this.shipTrail.material.opacity = ship.boosting ? 0.78 : 0.4;

    if (this.cameraRig.mode === "cockpit") {
      this.shipGroup.visible = false;
    } else {
      this.shipGroup.visible = true;
    }

    this.updateCockpitReadouts(state);
  }

  updateEffects(dt) {
    for (const effect of this.effects) {
      effect.age += dt;
      const normalized = effect.age / effect.life;

      if (effect.type === "scan") {
        const scale = 1 + normalized * 42;
        effect.object.scale.setScalar(scale);
        effect.object.material.opacity = Math.max(0, 0.7 * (1 - normalized));
      }

      if (effect.type === "mining") {
        effect.object.material.opacity = Math.max(0, 0.82 * (1 - normalized));
      }

      if (effect.type === "sparks") {
        const positions = effect.object.geometry.attributes.position;
        for (let index = 0; index < effect.velocities.length; index += 1) {
          const velocity = effect.velocities[index];
          positions.array[index * 3] += velocity.x * dt;
          positions.array[index * 3 + 1] += velocity.y * dt;
          positions.array[index * 3 + 2] += velocity.z * dt;
          velocity.multiplyScalar(Math.pow(0.35, dt));
        }
        positions.needsUpdate = true;
        effect.object.material.opacity = Math.max(0, 1 - normalized);
      }
    }

    for (let index = this.effects.length - 1; index >= 0; index -= 1) {
      const effect = this.effects[index];
      if (effect.age < effect.life) continue;
      this.scene.remove(effect.object);
      effect.object.geometry?.dispose();
      effect.object.material?.dispose();
      this.effects.splice(index, 1);
    }
  }

  updateGuidance(state) {
    const selected = state.solarSystem.getObject(state.selectedName);
    const selectedPosition = state.solarSystem.getBodyPosition(selected);
    const selectionScale = Math.max(18, selected.radius * 3.2);
    this.selectionSprite.position.copy(this.toSceneVector(selectedPosition));
    this.selectionSprite.scale.set(selectionScale, selectionScale, 1);
    this.selectionSprite.material.rotation += 0.004;
    this.selectionSprite.visible = true;

    const phase = state.missionState.phase;
    const targetName = ["approach", "mine"].includes(phase?.type)
      ? phase.target
      : state.missionState.mission.target;
    if (targetName && !state.missionState.completed && ["approach", "mine"].includes(phase?.type)) {
      const target = state.solarSystem.getObject(targetName);
      const targetPosition = state.solarSystem.getBodyPosition(targetName);
      this.missionZone.position.copy(this.toSceneVector(targetPosition));
      this.missionZone.scale.setScalar(phase?.type === "mine" ? target.miningRange : target.scanRange + 12);
      this.missionZone.rotation.y += 0.003;
      this.missionZone.visible = true;
    } else {
      this.missionZone.visible = false;
    }
  }

  updateCamera(dt, state) {
    this.updateCinematic(dt, state);
    if (!this.cameraRig.cinematic) {
      this.computeCameraTarget(state);
    }

    const reduced = this.settings.reducedMotion;
    const positionBlend = reduced ? 1 : 1 - Math.pow(0.075, dt * 3.2);
    const focusBlend = reduced ? 1 : 1 - Math.pow(0.09, dt * 3.2);

    this.cameraRig.position.lerp(this.cameraRig.desiredPosition, positionBlend);
    this.cameraRig.focus.lerp(this.cameraRig.desiredFocus, focusBlend);

    const shakeAmount = reduced ? 0 : this.cameraRig.shake;
    TEMP_VECTOR.set(
      (Math.random() - 0.5) * shakeAmount,
      (Math.random() - 0.5) * shakeAmount,
      (Math.random() - 0.5) * shakeAmount,
    );

    this.camera.position.copy(this.cameraRig.position).add(TEMP_VECTOR);
    this.camera.lookAt(this.cameraRig.focus);
  }

  computeCameraTarget(state) {
    const shipPosition = this.toSceneVector(state.ship, true);
    const forward = this.getShipForward(state.ship);
    const selectedPosition = this.toSceneVector(
      state.solarSystem.getBodyPosition(state.selectedName),
    );
    const mode = this.cameraRig.mode;

    if (mode === "system" || mode === "free") {
      if (mode === "system") {
        this.cameraRig.desiredFocus.set(0, 0, 0);
        this.cameraRig.desiredDistance = this.width < 800 ? 2100 : 1750;
      }
      const focus = this.cameraRig.desiredFocus;
      const distance = this.cameraRig.desiredDistance;
      const horizontal = Math.cos(this.cameraRig.pitch) * distance;
      this.cameraRig.desiredPosition.set(
        focus.x + Math.cos(this.cameraRig.yaw) * horizontal,
        focus.y + Math.sin(this.cameraRig.pitch) * distance,
        focus.z + Math.sin(this.cameraRig.yaw) * horizontal,
      );
      return;
    }

    if (mode === "ship") {
      this.cameraRig.desiredFocus.copy(shipPosition).addScaledVector(forward, 10);
      this.cameraRig.desiredPosition
        .copy(shipPosition)
        .addScaledVector(forward, -38)
        .addScaledVector(UP, 19);
      return;
    }

    if (mode === "cockpit") {
      const lateral = new THREE.Vector3(-forward.z, 0, forward.x);
      this.cameraRig.desiredPosition
        .copy(shipPosition)
        .addScaledVector(forward, 3.2)
        .addScaledVector(UP, 1.9)
        .addScaledVector(lateral, 0);
      this.cameraRig.desiredFocus
        .copy(shipPosition)
        .addScaledVector(forward, 130)
        .addScaledVector(UP, state.ship.vz * 0.8);
      return;
    }

    if (mode === "target") {
      const targetBody = state.solarSystem.getObject(state.selectedName);
      const distance = Math.max(45, targetBody.radius * 5.5);
      this.cameraRig.desiredFocus.copy(selectedPosition);
      this.cameraRig.desiredPosition.set(
        selectedPosition.x + distance * 0.86,
        selectedPosition.y + distance * 0.48,
        selectedPosition.z + distance,
      );
      return;
    }
  }

  updateCinematic(dt, state) {
    const cinematic = this.cameraRig.cinematic;
    if (!cinematic) return;
    const point = cinematic.sequence[cinematic.index];

    if (!point) {
      const callback = cinematic.onComplete;
      this.cameraRig.cinematic = null;
      this.setCameraMode("ship");
      callback?.();
      return;
    }

    cinematic.elapsed += dt;
    let focus;
    if (point.kind === "ship") {
      focus = this.toSceneVector(state.ship, true);
    } else if (point.kind === "body") {
      focus = this.toSceneVector(state.solarSystem.getBodyPosition(point.name));
    } else {
      focus = new THREE.Vector3(0, 0, 0);
    }

    this.cameraRig.desiredFocus.copy(focus);
    const angle = 0.62 + cinematic.index * 0.72;
    const distance = point.distance;
    this.cameraRig.desiredPosition.set(
      focus.x + Math.cos(angle) * distance,
      focus.y + distance * 0.46,
      focus.z + Math.sin(angle) * distance,
    );

    if (cinematic.elapsed >= point.duration) {
      cinematic.index += 1;
      cinematic.elapsed = 0;
    }
  }

  updateLabels(state) {
    if (!this.labelsLayer || !this.labels) return;
    this.labelsLayer.hidden = !this.flags.labels || this.cameraRig.mode === "cockpit";
    if (this.labelsLayer.hidden) return;

    for (const body of state.solarSystem.inspectableObjects) {
      const label = this.labels.get(body.name);
      if (!label) continue;
      const position = this.toSceneVector(state.solarSystem.getBodyPosition(body));
      position.y += body.radius * 1.4 + 5;
      this.positionLabel(label, position, body.name === state.selectedName);
    }

    const shipLabel = this.labels.get("Sammium Voyager");
    const shipPosition = this.toSceneVector(state.ship, true);
    shipPosition.y += 10;
    this.positionLabel(shipLabel, shipPosition, true);
  }

  positionLabel(label, worldPosition, highlighted) {
    const projected = worldPosition.clone().project(this.camera);
    const visible = projected.z > -1 && projected.z < 1;
    label.hidden = !visible;
    if (!visible) return;

    const x = (projected.x * 0.5 + 0.5) * this.width;
    const y = (-projected.y * 0.5 + 0.5) * this.height;
    label.style.transform = `translate(-50%, -50%) translate(${x}px, ${y}px)`;
    label.classList.toggle("highlighted", highlighted);
  }

  updateNavigationMarker(state) {
    if (!this.navMarker) return;
    const targetName = state.navigationTarget;
    if (!targetName || this.cameraRig.mode === "target") {
      this.navMarker.hidden = true;
      return;
    }

    const target = this.toSceneVector(state.solarSystem.getBodyPosition(targetName));
    const projected = target.clone().project(this.camera);
    const onScreen =
      projected.z > -1 && projected.z < 1 &&
      Math.abs(projected.x) < 0.86 &&
      Math.abs(projected.y) < 0.76;

    if (onScreen) {
      this.navMarker.hidden = true;
      return;
    }

    const angle = Math.atan2(-projected.y, projected.x);
    const radiusX = this.width * 0.39;
    const radiusY = this.height * 0.34;
    const x = this.width / 2 + Math.cos(angle) * radiusX;
    const y = this.height / 2 - Math.sin(angle) * radiusY;
    this.navMarker.hidden = false;
    this.navMarker.style.transform = `translate(-50%, -50%) translate(${x}px, ${y}px) rotate(${angle}rad)`;
    const name = this.navMarker.querySelector("strong");
    if (name) name.textContent = targetName.toUpperCase();
  }

  updateCockpitVisibility() {
    if (!this.cockpitOverlay) return;
    const active = this.cameraRig.mode === "cockpit" && this.settings.cockpitHud !== false;
    this.cockpitOverlay.classList.toggle("active", active);
    this.cockpitOverlay.setAttribute("aria-hidden", String(!active));
    document.body.classList.toggle("cockpit-active", active);
  }

  updateCockpitReadouts(state) {
    if (!this.cockpitOverlay) return;
    this.updateCockpitVisibility();
    const speed = state.ship.getSpeed();
    const heading = ((THREE.MathUtils.radToDeg(state.ship.angle) + 90 + 360) % 360);
    setText("cockpitHeading", `${heading.toFixed(0).padStart(3, "0")}°`);
    setText("cockpitSpeed", `${speed.toFixed(1)} U/S`);
    setText("cockpitVertical", `${state.ship.vz.toFixed(1)} V/S`);
    setText("cockpitFuel", `${state.ship.fuel.toFixed(0)}%`);
    setText("cockpitTarget", state.navigationTarget ?? "NO TARGET");
    const targetDistance = state.navigationTarget
      ? state.solarSystem.getDistance(state.ship, state.navigationTarget)
      : null;
    setText("cockpitDistance", targetDistance == null ? "—" : `${targetDistance.toFixed(1)} U`);
    setText("cockpitCargo", `${state.miningState?.cargoTotal ?? 0}/${state.miningState?.capacity ?? 100}`);
    setText("cockpitJump", state.jumpState?.ready ? "READY" : `${state.jumpState?.charge?.toFixed(0) ?? 0}%`);
    setText("cockpitFleet", state.fleetState?.enabled ? `${state.fleetState.peerCount + 1} SHIPS` : "OFFLINE");
    const horizon = document.getElementById("cockpitHorizon");
    if (horizon) {
      horizon.style.transform = `translateY(${clamp(state.ship.vz * -1.6, -28, 28)}px) rotate(${clamp(state.ship.vx * -0.06, -8, 8)}deg)`;
    }
  }

  render(_interpolation, now, state) {
    this.lastState = state;
    this.webgl.render(this.scene, this.camera);
    this.drawMinimap(state);
    this.pauseOverlay?.classList.toggle("active", state.paused);
    this.updateStats(now);
  }

  drawMinimap(state) {
    if (!this.minimapContext || !this.settings.minimap || !this.minimapPanel) return;
    this.minimapPanel.hidden = false;
    const canvas = this.minimapCanvas;
    const size = parseFloat(canvas.style.width) || 158;
    const context = this.minimapContext;
    context.clearRect(0, 0, size, size);
    context.save();
    context.translate(size / 2, size / 2);

    const selectedPosition = state.solarSystem.getBodyPosition(state.selectedName);
    const mapRadius = Math.max(475, Math.hypot(selectedPosition.x, selectedPosition.y) * 1.12);
    const scale = (size * 0.42) / mapRadius;
    context.strokeStyle = "rgba(90, 190, 230, 0.16)";
    context.lineWidth = 1;
    for (const planet of state.solarSystem.planets) {
      context.beginPath();
      context.arc(0, 0, planet.orbitRadius * scale, 0, Math.PI * 2);
      context.stroke();
    }

    context.fillStyle = "#ffd166";
    context.beginPath();
    context.arc(0, 0, 3, 0, Math.PI * 2);
    context.fill();

    for (const planet of [...state.solarSystem.planets, ...state.solarSystem.deepSpaceObjects, ...state.solarSystem.asteroids]) {
      const position = state.solarSystem.getBodyPosition(planet);
      context.fillStyle = planet.color;
      context.beginPath();
      context.arc(position.x * scale, position.y * scale, planet.name === state.selectedName ? 3 : 1.7, 0, Math.PI * 2);
      context.fill();
    }

    for (const peer of state.fleetState?.peers ?? []) {
      if (!peer.ship) continue;
      context.fillStyle = "#72ffb1";
      context.beginPath();
      context.arc(peer.ship.x * scale, peer.ship.y * scale, 2.4, 0, Math.PI * 2);
      context.fill();
    }

    context.save();
    context.translate(state.ship.x * scale, state.ship.y * scale);
    context.rotate(state.ship.angle + Math.PI / 2);
    context.fillStyle = "#55e8ff";
    context.beginPath();
    context.moveTo(0, -5);
    context.lineTo(3.4, 4);
    context.lineTo(-3.4, 4);
    context.closePath();
    context.fill();
    context.restore();

    context.restore();
  }

  updateStats(now) {
    this.frameCounter += 1;
    if (now - this.lastStatsAt < 500) return;
    this.lastFps = Math.round((this.frameCounter * 1000) / (now - this.lastStatsAt));
    this.frameCounter = 0;
    this.lastStatsAt = now;
    const info = this.webgl.info.render;
    if (this.renderStats) {
      this.renderStats.textContent = `${this.lastFps} FPS · ${info.calls} DRAWS · ${formatNumber(info.triangles)} TRI`;
    }
  }

  getShipForward(ship) {
    return new THREE.Vector3(Math.cos(ship.angle), 0, Math.sin(ship.angle)).normalize();
  }

  toSceneVector(position, preserveElevation = false) {
    const elevation = preserveElevation || this.flags.inclination ? position.z ?? 0 : 0;
    return new THREE.Vector3(position.x ?? 0, elevation, position.y ?? 0);
  }

  dispose() {
    this.textureFactory.dispose();
    this.webgl.dispose();
  }
}

function createEnvironmentCube() {
  const colors = ["#0b1730", "#071023", "#102341", "#02050e", "#081b35", "#050916"];
  const images = colors.map((color, index) => {
    const canvas = document.createElement("canvas");
    canvas.width = 64;
    canvas.height = 64;
    const context = canvas.getContext("2d");
    const gradient = context.createRadialGradient(
      index % 2 ? 18 : 42,
      index < 3 ? 20 : 44,
      0,
      32,
      32,
      64,
    );
    gradient.addColorStop(0, color);
    gradient.addColorStop(1, "#01030a");
    context.fillStyle = gradient;
    context.fillRect(0, 0, 64, 64);
    return canvas;
  });
  const texture = new THREE.CubeTexture(images);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

function createStarfieldGeometry(count, radius, seed, innerRatio = 0.48) {
  const random = seededRandom(seed);
  const positions = new Float32Array(count * 3);
  for (let index = 0; index < count; index += 1) {
    const theta = random() * Math.PI * 2;
    const phi = Math.acos(2 * random() - 1);
    const r = radius * (innerRatio + random() * (1 - innerRatio));
    positions[index * 3] = r * Math.sin(phi) * Math.cos(theta);
    positions[index * 3 + 1] = r * Math.cos(phi);
    positions[index * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  return geometry;
}

function rotateRingUvs(geometry) {
  const positions = geometry.attributes.position;
  const uv = geometry.attributes.uv;
  let minimum = Infinity;
  let maximum = -Infinity;
  const radii = [];
  for (let index = 0; index < positions.count; index += 1) {
    const radius = Math.hypot(positions.getX(index), positions.getY(index));
    radii.push(radius);
    minimum = Math.min(minimum, radius);
    maximum = Math.max(maximum, radius);
  }
  const range = Math.max(0.001, maximum - minimum);
  for (let index = 0; index < positions.count; index += 1) {
    uv.setXY(index, (radii[index] - minimum) / range, 0.5);
  }
  uv.needsUpdate = true;
}

function seededRandom(seed) {
  let value = seed || 1;
  return () => {
    value = Math.imul(48271, value) % 2147483647;
    if (value <= 0) value += 2147483646;
    return (value - 1) / 2147483646;
  };
}

function clamp(value, minimum, maximum) {
  return Math.max(minimum, Math.min(maximum, value));
}

function setText(id, value) {
  const element = document.getElementById(id);
  if (element) element.textContent = value;
}

function formatNumber(value) {
  if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(1)}M`;
  if (value >= 1_000) return `${(value / 1_000).toFixed(1)}K`;
  return String(value);
}
