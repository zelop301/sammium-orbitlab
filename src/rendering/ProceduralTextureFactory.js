import * as THREE from "three";

export class ProceduralTextureFactory {
  constructor(renderer) {
    this.renderer = renderer;
    this.cache = new Map();
    this.maxAnisotropy = Math.min(
      8,
      renderer.capabilities.getMaxAnisotropy?.() ?? 1,
    );
  }

  getPlanetTextures(body) {
    const key = `${body.name}:${body.textureStyle ?? "rocky"}`;
    if (this.cache.has(key)) return this.cache.get(key);

    const colorCanvas = createCanvas(512, 256);
    const bumpCanvas = createCanvas(512, 256);
    const colorContext = colorCanvas.getContext("2d");
    const bumpContext = bumpCanvas.getContext("2d");
    const random = seededRandom(hashString(key));

    drawPlanetTexture(colorContext, bumpContext, body, random);

    const map = new THREE.CanvasTexture(colorCanvas);
    map.colorSpace = THREE.SRGBColorSpace;
    map.wrapS = THREE.RepeatWrapping;
    map.wrapT = THREE.ClampToEdgeWrapping;
    map.anisotropy = this.maxAnisotropy;

    const bumpMap = new THREE.CanvasTexture(bumpCanvas);
    bumpMap.colorSpace = THREE.NoColorSpace;
    bumpMap.wrapS = THREE.RepeatWrapping;
    bumpMap.wrapT = THREE.ClampToEdgeWrapping;
    bumpMap.anisotropy = this.maxAnisotropy;

    const textures = { map, bumpMap };
    this.cache.set(key, textures);
    return textures;
  }

  getCloudTexture() {
    if (this.cache.has("clouds")) return this.cache.get("clouds");

    const canvas = createCanvas(512, 256);
    const context = canvas.getContext("2d");
    const random = seededRandom(94821);
    context.clearRect(0, 0, canvas.width, canvas.height);

    for (let index = 0; index < 260; index += 1) {
      const x = random() * canvas.width;
      const y = random() * canvas.height;
      const radiusX = 8 + random() * 34;
      const radiusY = 2 + random() * 9;
      const opacity = 0.04 + random() * 0.18;
      const gradient = context.createRadialGradient(x, y, 0, x, y, radiusX);
      gradient.addColorStop(0, `rgba(255,255,255,${opacity})`);
      gradient.addColorStop(1, "rgba(255,255,255,0)");
      context.save();
      context.scale(1, radiusY / radiusX);
      context.fillStyle = gradient;
      context.beginPath();
      context.arc(x, y * (radiusX / radiusY), radiusX, 0, Math.PI * 2);
      context.fill();
      context.restore();
    }

    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.ClampToEdgeWrapping;
    texture.anisotropy = this.maxAnisotropy;
    this.cache.set("clouds", texture);
    return texture;
  }

  getRingTexture() {
    if (this.cache.has("rings")) return this.cache.get("rings");

    const canvas = createCanvas(1024, 64);
    const context = canvas.getContext("2d");
    const gradient = context.createLinearGradient(0, 0, canvas.width, 0);
    gradient.addColorStop(0, "rgba(226,202,141,0)");
    gradient.addColorStop(0.05, "rgba(226,202,141,0.24)");
    gradient.addColorStop(0.15, "rgba(245,224,175,0.78)");
    gradient.addColorStop(0.23, "rgba(126,105,72,0.3)");
    gradient.addColorStop(0.32, "rgba(243,221,166,0.86)");
    gradient.addColorStop(0.46, "rgba(85,68,49,0.18)");
    gradient.addColorStop(0.62, "rgba(231,208,151,0.76)");
    gradient.addColorStop(0.8, "rgba(151,129,88,0.42)");
    gradient.addColorStop(0.94, "rgba(229,208,161,0.42)");
    gradient.addColorStop(1, "rgba(226,202,141,0)");
    context.fillStyle = gradient;
    context.fillRect(0, 0, canvas.width, canvas.height);

    const random = seededRandom(78231);
    for (let index = 0; index < 120; index += 1) {
      const x = random() * canvas.width;
      const width = 1 + random() * 7;
      context.fillStyle = `rgba(255,255,255,${0.02 + random() * 0.12})`;
      context.fillRect(x, 0, width, canvas.height);
    }

    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.wrapS = THREE.ClampToEdgeWrapping;
    texture.wrapT = THREE.ClampToEdgeWrapping;
    texture.anisotropy = this.maxAnisotropy;
    this.cache.set("rings", texture);
    return texture;
  }

  getRadialGlowTexture(color = "#ffffff") {
    const key = `glow:${color}`;
    if (this.cache.has(key)) return this.cache.get(key);

    const canvas = createCanvas(256, 256);
    const context = canvas.getContext("2d");
    const gradient = context.createRadialGradient(128, 128, 0, 128, 128, 128);
    gradient.addColorStop(0, colorWithAlpha(color, 1));
    gradient.addColorStop(0.18, colorWithAlpha(color, 0.75));
    gradient.addColorStop(0.48, colorWithAlpha(color, 0.2));
    gradient.addColorStop(1, colorWithAlpha(color, 0));
    context.fillStyle = gradient;
    context.fillRect(0, 0, 256, 256);

    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    this.cache.set(key, texture);
    return texture;
  }

  getSelectionRingTexture(color = "#55e8ff") {
    const key = `selection:${color}`;
    if (this.cache.has(key)) return this.cache.get(key);

    const canvas = createCanvas(256, 256);
    const context = canvas.getContext("2d");
    context.clearRect(0, 0, 256, 256);
    context.strokeStyle = color;
    context.lineWidth = 6;
    context.setLineDash([18, 12]);
    context.shadowColor = color;
    context.shadowBlur = 18;
    context.beginPath();
    context.arc(128, 128, 103, 0, Math.PI * 2);
    context.stroke();

    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    this.cache.set(key, texture);
    return texture;
  }

  dispose() {
    for (const value of this.cache.values()) {
      if (value?.isTexture) value.dispose();
      if (value?.map?.isTexture) value.map.dispose();
      if (value?.bumpMap?.isTexture) value.bumpMap.dispose();
    }
    this.cache.clear();
  }
}

function drawPlanetTexture(colorContext, bumpContext, body, random) {
  const style = body.textureStyle ?? "rocky";
  const width = colorContext.canvas.width;
  const height = colorContext.canvas.height;
  const base = body.color ?? "#888888";

  drawLatitudinalBase(colorContext, base, style);
  bumpContext.fillStyle = "rgb(128,128,128)";
  bumpContext.fillRect(0, 0, width, height);

  if (style === "sun") {
    drawSun(colorContext, bumpContext, random);
    return;
  }

  if (style === "earth") {
    drawEarth(colorContext, bumpContext, random);
    return;
  }

  if (["jupiter", "saturn", "gas"].includes(style)) {
    drawGasGiant(colorContext, bumpContext, body, random);
    return;
  }

  if (["ice", "neptune"].includes(style)) {
    drawIceGiant(colorContext, bumpContext, body, random);
    return;
  }

  drawRocky(colorContext, bumpContext, body, random);
}

function drawLatitudinalBase(context, base, style) {
  const width = context.canvas.width;
  const height = context.canvas.height;
  const color = new THREE.Color(base);
  const gradient = context.createLinearGradient(0, 0, 0, height);
  gradient.addColorStop(0, rgbString(color.clone().offsetHSL(0, -0.03, -0.22)));
  gradient.addColorStop(0.22, rgbString(color.clone().offsetHSL(0, 0, 0.06)));
  gradient.addColorStop(0.5, rgbString(color.clone().offsetHSL(0, 0.02, 0.12)));
  gradient.addColorStop(0.78, rgbString(color.clone().offsetHSL(0, 0, 0.02)));
  gradient.addColorStop(1, rgbString(color.clone().offsetHSL(0, -0.02, -0.24)));
  context.fillStyle = gradient;
  context.fillRect(0, 0, width, height);

  if (style !== "earth") {
    const vignette = context.createLinearGradient(0, 0, width, 0);
    vignette.addColorStop(0, "rgba(0,0,0,0.18)");
    vignette.addColorStop(0.5, "rgba(255,255,255,0.03)");
    vignette.addColorStop(1, "rgba(0,0,0,0.18)");
    context.fillStyle = vignette;
    context.fillRect(0, 0, width, height);
  }
}

function drawRocky(colorContext, bumpContext, body, random) {
  const width = colorContext.canvas.width;
  const height = colorContext.canvas.height;
  const baseColor = new THREE.Color(body.color);

  for (let index = 0; index < 850; index += 1) {
    const x = random() * width;
    const y = random() * height;
    const radius = 0.6 + random() * 10;
    const lightness = (random() - 0.5) * 0.42;
    const color = baseColor.clone().offsetHSL((random() - 0.5) * 0.03, 0, lightness);
    colorContext.fillStyle = rgbString(color, 0.12 + random() * 0.35);
    colorContext.beginPath();
    colorContext.ellipse(x, y, radius * (0.7 + random()), radius, random() * Math.PI, 0, Math.PI * 2);
    colorContext.fill();

    const bump = Math.round(92 + random() * 82);
    bumpContext.fillStyle = `rgba(${bump},${bump},${bump},${0.1 + random() * 0.35})`;
    bumpContext.beginPath();
    bumpContext.arc(x, y, radius, 0, Math.PI * 2);
    bumpContext.fill();
  }

  for (let index = 0; index < 54; index += 1) {
    const x = random() * width;
    const y = random() * height;
    const radius = 2 + random() * 11;
    colorContext.strokeStyle = `rgba(20,18,18,${0.14 + random() * 0.25})`;
    colorContext.lineWidth = 0.8 + random() * 1.5;
    colorContext.beginPath();
    colorContext.arc(x, y, radius, 0, Math.PI * 2);
    colorContext.stroke();
  }
}

function drawEarth(colorContext, bumpContext, random) {
  const width = colorContext.canvas.width;
  const height = colorContext.canvas.height;
  colorContext.fillStyle = "#174c9b";
  colorContext.fillRect(0, 0, width, height);

  const oceanGradient = colorContext.createLinearGradient(0, 0, 0, height);
  oceanGradient.addColorStop(0, "rgba(13,40,93,0.75)");
  oceanGradient.addColorStop(0.5, "rgba(27,111,182,0.36)");
  oceanGradient.addColorStop(1, "rgba(10,32,75,0.72)");
  colorContext.fillStyle = oceanGradient;
  colorContext.fillRect(0, 0, width, height);

  const landColors = ["#4d7d42", "#72924b", "#8d8750", "#3f6f42"];
  for (let continent = 0; continent < 34; continent += 1) {
    const cx = random() * width;
    const cy = 25 + random() * (height - 50);
    const points = 9 + Math.floor(random() * 10);
    const radius = 10 + random() * 42;
    colorContext.fillStyle = landColors[Math.floor(random() * landColors.length)];
    colorContext.beginPath();
    for (let point = 0; point < points; point += 1) {
      const angle = (point / points) * Math.PI * 2;
      const r = radius * (0.45 + random() * 0.7);
      const x = cx + Math.cos(angle) * r * 1.5;
      const y = cy + Math.sin(angle) * r * 0.72;
      if (point === 0) colorContext.moveTo(x, y);
      else colorContext.lineTo(x, y);
    }
    colorContext.closePath();
    colorContext.fill();
  }

  colorContext.fillStyle = "rgba(240,249,255,0.78)";
  colorContext.fillRect(0, 0, width, 12);
  colorContext.fillRect(0, height - 12, width, 12);

  for (let index = 0; index < 460; index += 1) {
    const value = Math.round(100 + random() * 120);
    bumpContext.fillStyle = `rgba(${value},${value},${value},${0.08 + random() * 0.25})`;
    bumpContext.beginPath();
    bumpContext.arc(random() * width, random() * height, 0.6 + random() * 5, 0, Math.PI * 2);
    bumpContext.fill();
  }
}

function drawGasGiant(colorContext, bumpContext, body, random) {
  const width = colorContext.canvas.width;
  const height = colorContext.canvas.height;
  const base = new THREE.Color(body.color);
  let y = 0;

  while (y < height) {
    const bandHeight = 2 + random() * 13;
    const shift = (random() - 0.5) * (body.textureStyle === "jupiter" ? 0.34 : 0.18);
    const bandColor = base.clone().offsetHSL((random() - 0.5) * 0.035, shift * 0.2, shift);
    colorContext.fillStyle = rgbString(bandColor, 0.45 + random() * 0.5);
    colorContext.fillRect(0, y, width, bandHeight);

    const bump = Math.round(105 + random() * 48);
    bumpContext.fillStyle = `rgba(${bump},${bump},${bump},0.45)`;
    bumpContext.fillRect(0, y, width, bandHeight);
    y += bandHeight;
  }

  for (let index = 0; index < 130; index += 1) {
    const x = random() * width;
    const py = random() * height;
    const rx = 5 + random() * 35;
    const ry = 1 + random() * 5;
    colorContext.strokeStyle = `rgba(255,246,220,${0.03 + random() * 0.1})`;
    colorContext.lineWidth = 1 + random() * 2;
    colorContext.beginPath();
    colorContext.ellipse(x, py, rx, ry, 0, 0, Math.PI * 2);
    colorContext.stroke();
  }

  if (body.textureStyle === "jupiter") {
    colorContext.fillStyle = "rgba(153,67,42,0.78)";
    colorContext.beginPath();
    colorContext.ellipse(width * 0.73, height * 0.62, 26, 10, -0.12, 0, Math.PI * 2);
    colorContext.fill();
    colorContext.strokeStyle = "rgba(255,225,190,0.38)";
    colorContext.lineWidth = 2;
    colorContext.stroke();
  }
}

function drawIceGiant(colorContext, bumpContext, body, random) {
  const width = colorContext.canvas.width;
  const height = colorContext.canvas.height;
  const base = new THREE.Color(body.color);

  for (let y = 0; y < height; y += 1) {
    const wave = Math.sin(y * 0.17) * 0.035 + Math.sin(y * 0.052) * 0.025;
    const color = base.clone().offsetHSL(wave, 0, wave * 0.8);
    colorContext.fillStyle = rgbString(color);
    colorContext.fillRect(0, y, width, 1);
  }

  for (let index = 0; index < 65; index += 1) {
    const y = random() * height;
    colorContext.strokeStyle = `rgba(224,250,255,${0.018 + random() * 0.06})`;
    colorContext.lineWidth = 0.5 + random() * 1.7;
    colorContext.beginPath();
    colorContext.moveTo(0, y);
    colorContext.bezierCurveTo(width * 0.3, y + random() * 8, width * 0.7, y - random() * 8, width, y);
    colorContext.stroke();
  }

  if (body.textureStyle === "neptune") {
    colorContext.fillStyle = "rgba(25,43,111,0.58)";
    colorContext.beginPath();
    colorContext.ellipse(width * 0.68, height * 0.58, 18, 5, 0, 0, Math.PI * 2);
    colorContext.fill();
  }

  bumpContext.fillStyle = "rgb(126,126,126)";
  bumpContext.fillRect(0, 0, width, height);
}

function drawSun(colorContext, bumpContext, random) {
  const width = colorContext.canvas.width;
  const height = colorContext.canvas.height;
  const gradient = colorContext.createLinearGradient(0, 0, 0, height);
  gradient.addColorStop(0, "#ff8f2d");
  gradient.addColorStop(0.5, "#ffd866");
  gradient.addColorStop(1, "#ff7a22");
  colorContext.fillStyle = gradient;
  colorContext.fillRect(0, 0, width, height);

  for (let index = 0; index < 1500; index += 1) {
    const x = random() * width;
    const y = random() * height;
    const radius = 0.5 + random() * 5;
    const alpha = 0.04 + random() * 0.24;
    colorContext.fillStyle = random() > 0.5
      ? `rgba(255,255,220,${alpha})`
      : `rgba(220,70,10,${alpha})`;
    colorContext.beginPath();
    colorContext.arc(x, y, radius, 0, Math.PI * 2);
    colorContext.fill();

    const bump = Math.round(110 + random() * 80);
    bumpContext.fillStyle = `rgba(${bump},${bump},${bump},${0.1 + random() * 0.4})`;
    bumpContext.beginPath();
    bumpContext.arc(x, y, radius, 0, Math.PI * 2);
    bumpContext.fill();
  }
}

function createCanvas(width, height) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  return canvas;
}

function hashString(value) {
  let hash = 2166136261;
  for (let index = 0; index < value.length; index += 1) {
    hash ^= value.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function seededRandom(seed) {
  let value = seed || 1;
  return () => {
    value = Math.imul(48271, value) % 2147483647;
    if (value <= 0) value += 2147483646;
    return (value - 1) / 2147483646;
  };
}

function rgbString(color, alpha = 1) {
  const r = Math.round(color.r * 255);
  const g = Math.round(color.g * 255);
  const b = Math.round(color.b * 255);
  return `rgba(${r},${g},${b},${alpha})`;
}

function colorWithAlpha(hex, alpha) {
  const color = new THREE.Color(hex);
  return rgbString(color, alpha);
}
