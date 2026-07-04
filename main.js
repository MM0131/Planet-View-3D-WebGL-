const canvas = document.getElementById("planet-canvas");
const loading = document.getElementById("loading");
const loadingSteps = document.getElementById("loading-steps");
const loadingProgressBar = document.getElementById("loading-progress-bar");
const ewsLog = document.getElementById("ews-log");
const realClock = document.getElementById("real-clock");
const autoStatus = document.getElementById("auto-status");
const scrollArrow = document.getElementById("scroll-arrow");
const guide = document.getElementById("guide");
const navButtons = Array.from(document.querySelectorAll(".nav-tab"));
const sections = Array.from(document.querySelectorAll("[data-section]"));

if ("scrollRestoration" in history) {
  history.scrollRestoration = "manual";
}
window.scrollTo(0, 0);

function lcg(seed) {
  let s = seed | 0;
  return () => {
    s = (s * 1664525 + 1013904223) & 0x7fffffff;
    return s / 0x7fffffff;
  };
}

function radGrad(ctx, x1, y1, r1, x2, y2, r2) {
  return ctx.createRadialGradient(x1, y1, Math.max(0.01, r1), x2, y2, Math.max(0.02, r2));
}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function createCanvas(width, height) {
  const canvasEl = document.createElement("canvas");
  canvasEl.width = width;
  canvasEl.height = height;
  return canvasEl;
}

function makeTexture(canvasEl) {
  const texture = new THREE.CanvasTexture(canvasEl);
  texture.needsUpdate = true;
  texture.anisotropy = 8;
  return texture;
}

function fillBackground(ctx, width, height, top, bottom) {
  const gradient = ctx.createLinearGradient(0, 0, 0, height);
  gradient.addColorStop(0, top);
  gradient.addColorStop(1, bottom);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, width, height);
}

function drawEllipseBlob(ctx, rand, x, y, rx, ry, color, alpha, rotate = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rotate);
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function createDiffTex(seed) {
  const rand = lcg(seed);
  const canvasEl = createCanvas(2048, 1024);
  const ctx = canvasEl.getContext("2d");
  fillBackground(ctx, canvasEl.width, canvasEl.height, "#0a1430", "#040913");

  const oceanGlow = ctx.createRadialGradient(920, 460, 60, 1024, 512, 980);
  oceanGlow.addColorStop(0, "rgba(53, 104, 163, 0.34)");
  oceanGlow.addColorStop(0.55, "rgba(19, 42, 79, 0.18)");
  oceanGlow.addColorStop(1, "rgba(4, 8, 18, 0)");
  ctx.fillStyle = oceanGlow;
  ctx.fillRect(0, 0, canvasEl.width, canvasEl.height);

  for (let i = 0; i < 7; i += 1) {
    const x = 170 + rand() * 1680;
    const y = 220 + rand() * 540;
    const rx = 70 + rand() * 150;
    const ry = 48 + rand() * 110;
    const gradient = radGrad(ctx, x, y, 8, x, y, Math.max(rx, ry));
    gradient.addColorStop(0, "rgba(33, 69, 130, 0.12)");
    gradient.addColorStop(0.55, "rgba(24, 55, 108, 0.78)");
    gradient.addColorStop(1, "rgba(18, 34, 79, 0.98)");
    drawEllipseBlob(ctx, rand, x, y, rx, ry, gradient, 1, (rand() - 0.5) * 1.9);
  }

  for (let i = 0; i < 5; i += 1) {
    const y = 120 + i * 180 + (rand() - 0.5) * 34;
    const gradient = ctx.createLinearGradient(0, y - 34, canvasEl.width, y + 34);
    gradient.addColorStop(0, "rgba(79, 115, 180, 0)");
    gradient.addColorStop(0.35, "rgba(94, 142, 205, 0.16)");
    gradient.addColorStop(0.5, "rgba(138, 174, 226, 0.22)");
    gradient.addColorStop(0.65, "rgba(94, 142, 205, 0.16)");
    gradient.addColorStop(1, "rgba(79, 115, 180, 0)");
    ctx.globalAlpha = 1;
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.ellipse(canvasEl.width * 0.5, y, canvasEl.width * 0.58, 28 + rand() * 18, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  for (let i = 0; i < 90; i += 1) {
    const x = rand() * canvasEl.width;
    const y = rand() * canvasEl.height;
    const rx = 30 + rand() * 95;
    const ry = 18 + rand() * 52;
    const gradient = radGrad(ctx, x, y, 2, x, y, Math.max(rx, ry));
    gradient.addColorStop(0, "rgba(166, 202, 248, 0.22)");
    gradient.addColorStop(1, "rgba(166, 202, 248, 0)");
    drawEllipseBlob(ctx, rand, x, y, rx, ry, gradient, 0.8, rand() * Math.PI);
  }

  for (let i = 0; i < 280; i += 1) {
    const x = rand() * canvasEl.width;
    const y = rand() * canvasEl.height;
    const size = 1 + rand() * 3.2;
    ctx.fillStyle = rand() > 0.55 ? "rgba(160, 207, 255, 0.65)" : "rgba(245, 248, 255, 0.54)";
    ctx.beginPath();
    ctx.arc(x, y, size, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.globalAlpha = 1;
  const polarTop = radGrad(ctx, canvasEl.width * 0.5, 0, 0, canvasEl.width * 0.5, 0, canvasEl.width * 0.42);
  polarTop.addColorStop(0, "rgba(238, 246, 255, 0.96)");
  polarTop.addColorStop(0.55, "rgba(180, 212, 255, 0.84)");
  polarTop.addColorStop(1, "rgba(180, 212, 255, 0)");
  ctx.fillStyle = polarTop;
  ctx.beginPath();
  ctx.ellipse(canvasEl.width * 0.5, 68, canvasEl.width * 0.46, 96, 0, 0, Math.PI * 2);
  ctx.fill();

  const polarBottom = radGrad(ctx, canvasEl.width * 0.5, canvasEl.height, 0, canvasEl.width * 0.5, canvasEl.height, canvasEl.width * 0.42);
  polarBottom.addColorStop(0, "rgba(238, 246, 255, 0.95)");
  polarBottom.addColorStop(0.55, "rgba(180, 212, 255, 0.82)");
  polarBottom.addColorStop(1, "rgba(180, 212, 255, 0)");
  ctx.fillStyle = polarBottom;
  ctx.beginPath();
  ctx.ellipse(canvasEl.width * 0.5, canvasEl.height - 68, canvasEl.width * 0.46, 96, 0, 0, Math.PI * 2);
  ctx.fill();

  return makeTexture(canvasEl);
}

function createNormTex(seed) {
  const rand = lcg(seed);
  const canvasEl = createCanvas(1024, 512);
  const ctx = canvasEl.getContext("2d");
  ctx.fillStyle = "rgb(128,128,255)";
  ctx.fillRect(0, 0, canvasEl.width, canvasEl.height);

  for (let i = 0; i < 600; i += 1) {
    const x = rand() * canvasEl.width;
    const y = rand() * canvasEl.height;
    const r = 4 + rand() * 52;
    const shade = Math.floor(122 + rand() * 22);
    const gradient = radGrad(ctx, x, y, 1, x, y, r);
    gradient.addColorStop(0, `rgba(${shade}, ${shade}, 255, 0.92)`);
    gradient.addColorStop(1, "rgba(128, 128, 255, 0)");
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  return makeTexture(canvasEl);
}

function createRoughTex(seed) {
  const rand = lcg(seed);
  const canvasEl = createCanvas(512, 256);
  const ctx = canvasEl.getContext("2d");
  ctx.fillStyle = "#2a2840";
  ctx.fillRect(0, 0, canvasEl.width, canvasEl.height);

  for (let i = 0; i < 350; i += 1) {
    const x = rand() * canvasEl.width;
    const y = rand() * canvasEl.height;
    const r = 1 + rand() * 10;
    const tone = 92 + rand() * 54;
    const gradient = radGrad(ctx, x, y, 0.5, x, y, r);
    gradient.addColorStop(0, `rgba(${tone}, ${tone + 8}, ${tone + 16}, 0.7)`);
    gradient.addColorStop(1, "rgba(42, 40, 64, 0)");
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  return makeTexture(canvasEl);
}

function createEmitTex(seed) {
  const rand = lcg(seed);
  const canvasEl = createCanvas(1024, 512);
  const ctx = canvasEl.getContext("2d");
  ctx.fillStyle = "#000000";
  ctx.fillRect(0, 0, canvasEl.width, canvasEl.height);

  for (let cluster = 0; cluster < 7; cluster += 1) {
    const baseX = 120 + cluster * 120 + rand() * 40;
    const baseY = 220 + Math.sin(cluster * 0.8) * 40 + (rand() - 0.5) * 60;
    for (let i = 0; i < 65; i += 1) {
      const x = baseX + (rand() - 0.5) * 52;
      const y = baseY + (rand() - 0.5) * 32;
      const r = 1 + rand() * 3.2;
      const color = rand() > 0.4 ? "rgba(255, 238, 166, 0.92)" : "rgba(255, 255, 255, 0.82)";
      const gradient = radGrad(ctx, x, y, 0.4, x, y, r);
      gradient.addColorStop(0, color);
      gradient.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  return makeTexture(canvasEl);
}

function createCloudTex(seed) {
  const rand = lcg(seed);
  const canvasEl = createCanvas(1024, 512);
  const ctx = canvasEl.getContext("2d");
  ctx.clearRect(0, 0, canvasEl.width, canvasEl.height);

  for (let i = 0; i < 130; i += 1) {
    const x = rand() * canvasEl.width;
    const y = rand() * canvasEl.height;
    const r = 28 + rand() * 72;
    const gradient = radGrad(ctx, x, y, 0.8, x, y, r);
    gradient.addColorStop(0, `rgba(255, 255, 255, ${0.26 + rand() * 0.22})`);
    gradient.addColorStop(1, "rgba(255, 255, 255, 0)");
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  return makeTexture(canvasEl);
}

function createMoonTex(seed) {
  const rand = lcg(seed);
  const canvasEl = createCanvas(512, 512);
  const ctx = canvasEl.getContext("2d");
  fillBackground(ctx, canvasEl.width, canvasEl.height, "#413f56", "#2b2a3c");

  const tonal = radGrad(ctx, 220, 160, 18, 250, 240, 260);
  tonal.addColorStop(0, "rgba(255, 255, 255, 0.14)");
  tonal.addColorStop(1, "rgba(0, 0, 0, 0.16)");
  ctx.fillStyle = tonal;
  ctx.fillRect(0, 0, canvasEl.width, canvasEl.height);

  for (let i = 0; i < 55; i += 1) {
    const x = rand() * canvasEl.width;
    const y = rand() * canvasEl.height;
    const r = 8 + rand() * 26;
    const gradient = radGrad(ctx, x, y, 0.4, x, y, r);
    gradient.addColorStop(0, "rgba(19, 17, 28, 0.78)");
    gradient.addColorStop(1, "rgba(19, 17, 28, 0)");
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  for (let i = 0; i < 200; i += 1) {
    const x = rand() * canvasEl.width;
    const y = rand() * canvasEl.height;
    const r = 0.8 + rand() * 2.8;
    ctx.fillStyle = rand() > 0.7 ? "rgba(255,255,255,0.58)" : "rgba(101,99,120,0.54)";
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  return makeTexture(canvasEl);
}

function createMilkyWayTex(seed) {
  const rand = lcg(seed);
  const canvasEl = createCanvas(1024, 512);
  const ctx = canvasEl.getContext("2d");
  ctx.fillStyle = "#020305";
  ctx.fillRect(0, 0, canvasEl.width, canvasEl.height);

  const bandPoints = [];
  const amplitude = 78;
  for (let x = 0; x <= canvasEl.width; x += 8) {
    const y = canvasEl.height * 0.5 + Math.sin(x * 0.0085) * amplitude + Math.sin(x * 0.021) * 14;
    bandPoints.push({ x, y });
  }

  bandPoints.forEach((point, index) => {
    const radius = 90 + Math.sin(index * 0.22) * 22;
    const gradient = radGrad(ctx, point.x, point.y, 0.2, point.x, point.y, radius);
    gradient.addColorStop(0, "rgba(200, 223, 255, 0.20)");
    gradient.addColorStop(0.4, "rgba(86, 122, 214, 0.14)");
    gradient.addColorStop(1, "rgba(86, 122, 214, 0)");
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.arc(point.x, point.y, radius, 0, Math.PI * 2);
    ctx.fill();
  });

  for (let i = 0; i < 180; i += 1) {
    const x = rand() * canvasEl.width;
    const y = canvasEl.height * 0.28 + rand() * canvasEl.height * 0.45;
    const r = 30 + rand() * 84;
    const gradient = radGrad(ctx, x, y, 1, x, y, r);
    gradient.addColorStop(0, rand() > 0.5 ? "rgba(255, 164, 104, 0.18)" : "rgba(255, 94, 76, 0.16)");
    gradient.addColorStop(1, "rgba(255, 94, 76, 0)");
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  for (let i = 0; i < 1400; i += 1) {
    const x = rand() * canvasEl.width;
    const y = rand() * canvasEl.height;
    const r = rand() > 0.96 ? 2.1 + rand() * 1.3 : 0.7 + rand() * 1.2;
    ctx.fillStyle = rand() > 0.7 ? "rgba(239, 246, 255, 0.9)" : "rgba(181, 200, 255, 0.6)";
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  return makeTexture(canvasEl);
}

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x020307);

const renderer = new THREE.WebGLRenderer({
  canvas,
  antialias: true,
  alpha: false,
  powerPreference: "high-performance",
});
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.setSize(window.innerWidth, window.innerHeight, false);

const camera = new THREE.PerspectiveCamera(38, window.innerWidth / window.innerHeight, 0.1, 12000);

const root = new THREE.Group();
scene.add(root);

const skySphere = new THREE.Mesh(
  new THREE.SphereGeometry(4000, 32, 32),
  new THREE.MeshBasicMaterial({ map: createMilkyWayTex(13), side: THREE.BackSide, depthWrite: false })
);
skySphere.renderOrder = -10;
scene.add(skySphere);

const axisGroup = new THREE.Group();
axisGroup.rotation.z = THREE.MathUtils.degToRad(23);
root.add(axisGroup);

const planetGroup = new THREE.Group();
axisGroup.add(planetGroup);

const ringGroup = new THREE.Group();
ringGroup.rotation.x = Math.PI / 2;
ringGroup.rotation.z = 0;
axisGroup.add(ringGroup);

const planet = new THREE.Mesh(
  new THREE.SphereGeometry(120, 128, 128),
  new THREE.MeshStandardMaterial({
    map: createDiffTex(777),
    normalMap: createNormTex(42),
    normalScale: new THREE.Vector2(0.45, 0.45),
    roughnessMap: createRoughTex(55),
    roughness: 0.72,
    metalness: 0.04,
    emissiveMap: createEmitTex(99),
    emissive: new THREE.Color(1, 0.82, 0.38),
    emissiveIntensity: 0.55,
  })
);
planetGroup.add(planet);

const clouds = new THREE.Mesh(
  new THREE.SphereGeometry(121.8, 128, 128),
  new THREE.MeshPhongMaterial({
    map: createCloudTex(11),
    transparent: true,
    opacity: 0.24,
    depthWrite: false,
    color: 0xf3f7ff,
  })
);
planetGroup.add(clouds);

const sunDirection = new THREE.Vector3(1.0, 0.5, 0.8).normalize();

const innerAtmosphere = new THREE.Mesh(
  new THREE.SphereGeometry(124, 128, 128),
  new THREE.ShaderMaterial({
    side: THREE.BackSide,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uSun: { value: sunDirection.clone() },
    },
    vertexShader: `
      varying vec3 vN;
      varying vec3 vP;
      void main(){
        vN = normalize(normalMatrix * normal);
        vP = (modelViewMatrix * vec4(position, 1.0)).xyz;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      varying vec3 vN;
      varying vec3 vP;
      uniform vec3 uSun;
      void main(){
        vec3 vd = normalize(-vP);
        float rim = pow(1.0 - max(dot(vd, vN), 0.0), 3.2);
        float sun = dot(normalize(vN), normalize(uSun)) * 0.5 + 0.5;
        vec3 col = mix(vec3(0.10, 0.06, 0.24), vec3(0.18, 0.36, 0.92), sun);
        gl_FragColor = vec4(col, rim * 0.52);
      }
    `,
  })
);
planetGroup.add(innerAtmosphere);

const outerHaze = new THREE.Mesh(
  new THREE.SphereGeometry(130, 128, 128),
  new THREE.ShaderMaterial({
    side: THREE.BackSide,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uSun: { value: sunDirection.clone() },
    },
    vertexShader: `
      varying vec3 vN;
      varying vec3 vP;
      void main(){
        vN = normalize(normalMatrix * normal);
        vP = (modelViewMatrix * vec4(position, 1.0)).xyz;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      varying vec3 vN;
      varying vec3 vP;
      uniform vec3 uSun;
      void main(){
        vec3 vd = normalize(-vP);
        float rim = pow(1.0 - max(dot(vd, vN), 0.0), 5.5);
        float sun = dot(normalize(vN), normalize(uSun)) * 0.5 + 0.5;
        vec3 col = mix(vec3(0.16, 0.26, 0.86), vec3(0.25, 0.45, 1.0), sun);
        gl_FragColor = vec4(col, rim * 0.22);
      }
    `,
  })
);
planetGroup.add(outerHaze);

const moonPivot = new THREE.Object3D();
moonPivot.rotation.x = 0.2;
moonPivot.rotation.z = -0.12;
scene.add(moonPivot);

const moon = new THREE.Mesh(
  new THREE.SphereGeometry(17, 64, 64),
  new THREE.MeshStandardMaterial({
    map: createMoonTex(7),
    roughness: 0.94,
    metalness: 0.02,
    color: 0xffffff,
  })
);
moon.position.set(255, 22, 0);
moonPivot.add(moon);

function addRingBand(innerRadius, outerRadius, opacity, colorA, colorB, hueShift) {
  const geometry = new THREE.RingGeometry(innerRadius, outerRadius, 320, 1);
  const count = geometry.attributes.position.count;
  const colors = new Float32Array(count * 3);
  const c1 = new THREE.Color(colorA);
  const c2 = new THREE.Color(colorB);
  const position = geometry.attributes.position;

  for (let i = 0; i < count; i += 1) {
    const x = position.getX(i);
    const y = position.getY(i);
    const t = clamp((Math.hypot(x, y) - innerRadius) / (outerRadius - innerRadius), 0, 1);
    const mixColor = c1.clone().lerp(c2, t);
    mixColor.offsetHSL(hueShift, 0, 0);
    colors[i * 3] = mixColor.r;
    colors[i * 3 + 1] = mixColor.g;
    colors[i * 3 + 2] = mixColor.b;
  }

  geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  const mesh = new THREE.Mesh(
    geometry,
    new THREE.MeshBasicMaterial({
      vertexColors: true,
      transparent: true,
      opacity,
      side: THREE.DoubleSide,
      depthWrite: false,
      toneMapped: false,
    })
  );
  ringGroup.add(mesh);
}

function addCassiniGap(innerRadius, outerRadius, opacity, color) {
  const mesh = new THREE.Mesh(
    new THREE.RingGeometry(innerRadius, outerRadius, 320, 1),
    new THREE.MeshBasicMaterial({
      color,
      transparent: true,
      opacity,
      side: THREE.DoubleSide,
      depthWrite: false,
      toneMapped: false,
    })
  );
  ringGroup.add(mesh);
}

addRingBand(143, 155, 0.82, 0x8a7040, 0x4e3e22, 0.005);
addRingBand(155, 175, 0.7, 0x7a6848, 0x3e3220, 0.004);
addRingBand(175, 225, 0.62, 0x685c44, 0x302818, 0.003);
addRingBand(225, 258, 0.44, 0x504030, 0x1e1810, 0.002);
addRingBand(258, 278, 0.22, 0x2c2418, 0x141008, 0.001);
addCassiniGap(138, 143, 0.92, 0x0c0a08);

function createDebrisPoints(count, minRadius, maxRadius) {
  const rand = lcg(2024);
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  const warm = new THREE.Color();

  for (let i = 0; i < count; i += 1) {
    const radius = minRadius + Math.pow(rand(), 0.58) * (maxRadius - minRadius);
    const angle = rand() * Math.PI * 2;
    const x = Math.cos(angle) * radius;
    const y = (rand() - 0.5) * 2.2;
    const z = Math.sin(angle) * radius;

    positions[i * 3] = x;
    positions[i * 3 + 1] = y;
    positions[i * 3 + 2] = z;

    warm.setHSL(0.09 + rand() * 0.04, 0.28, 0.34 + rand() * 0.22);
    colors[i * 3] = warm.r;
    colors[i * 3 + 1] = warm.g;
    colors[i * 3 + 2] = warm.b;
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));

  return new THREE.Points(
    geometry,
    new THREE.PointsMaterial({
      size: 1.3,
      sizeAttenuation: true,
      transparent: true,
      opacity: 0.74,
      vertexColors: true,
      depthWrite: false,
    })
  );
}

function createStarField(count) {
  const rand = lcg(9001);
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  const purple = new THREE.Color(0xbda3ff);
  const orange = new THREE.Color(0xf6b38a);
  const white = new THREE.Color(0xf8fbff);

  for (let i = 0; i < count; i += 1) {
    const radius = 3500 + rand() * 900;
    const theta = rand() * Math.PI * 2;
    const phi = Math.acos(2 * rand() - 1);
    const sinPhi = Math.sin(phi);

    positions[i * 3] = Math.cos(theta) * sinPhi * radius;
    positions[i * 3 + 1] = Math.cos(phi) * radius;
    positions[i * 3 + 2] = Math.sin(theta) * sinPhi * radius;

    const roll = rand();
    let color;
    if (roll < 0.46) {
      color = purple.clone().offsetHSL(0.02 * rand(), 0, 0.08 + rand() * 0.1);
    } else if (roll < 0.8) {
      color = orange.clone().offsetHSL(-0.01 * rand(), 0, -0.02 + rand() * 0.08);
    } else {
      color = white.clone().offsetHSL(0, 0, -0.03 + rand() * 0.08);
    }

    colors[i * 3] = color.r;
    colors[i * 3 + 1] = color.g;
    colors[i * 3 + 2] = color.b;
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));

  const points = new THREE.Points(
    geometry,
    new THREE.PointsMaterial({
      size: 1.2,
      sizeAttenuation: true,
      transparent: true,
      opacity: 0.88,
      vertexColors: true,
      depthWrite: false,
    })
  );
  points.renderOrder = -5;
  return points;
}

const debrisPoints = createDebrisPoints(5000, 140, 285);
axisGroup.add(debrisPoints);

const starField = createStarField(9000);
scene.add(starField);

const keyLight = new THREE.DirectionalLight(0xfff2e0, 2.4);
keyLight.position.set(580, 200, 380);
scene.add(keyLight);

const fillLight = new THREE.DirectionalLight(0x2838a0, 0.32);
fillLight.position.set(-1, -0.3, -0.8);
scene.add(fillLight);

const ambient = new THREE.AmbientLight(0x070818, 0.65);
scene.add(ambient);

const rimLight = new THREE.PointLight(0x5070ff, 0.75, 600);
rimLight.position.set(-90, 55, 70);
scene.add(rimLight);

const state = {
  rotX: 0.08,
  rotY: 0.55,
  tRotX: 0.08,
  tRotY: 0.55,
  camDist: 430,
  tCamDist: 430,
  autoRotate: false,
  dragging: false,
  dragId: null,
  lastX: 0,
  lastY: 0,
  pinchStartDist: 0,
  pinchStartCamDist: 0,
};

function setCamera() {
  const phi = Math.PI / 2 - state.rotX;
  const sinPhi = Math.sin(phi);
  camera.position.set(
    state.camDist * sinPhi * Math.sin(state.rotY),
    state.camDist * Math.cos(phi),
    state.camDist * sinPhi * Math.cos(state.rotY)
  );
  camera.lookAt(0, 0, 0);
}

function updateClock() {
  const now = new Date();
  realClock.textContent = now.toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
}

function updateAutoStatus() {
  autoStatus.textContent = state.autoRotate ? "On" : "Off";
}

const ewsStates = [
  ["ปกติ · ปลอดภัย", "วัตถุในวงโคจร: 2,847,392", "Transit Lane A/B: เปิด"],
  ["ปกติ · เฝ้าระวัง", "Sector 9: debris +23%", "Nav sys: standby"],
  ["ปกติ · ปลอดภัย", "Ring-Iron Grade A+: confirmed", "ส่ง report → Trade Arbiter"],
  ["ปกติ · ปลอดภัย", "ชั้น 7 หน่วยแพทย์: ไฟเปิด", "1 คน · ไม่ใช่งานของฉัน"],
  ["ปกติ · ปลอดภัย", "Open Sky Minute: 365 วัน", "ทั้งดาวจะเงียบ 1 นาที"],
];

let ewsIndex = 0;
function renderEwsState() {
  const lines = ewsStates[ewsIndex];
  ewsLog.innerHTML = lines.map((line) => `<span>${line}</span>`).join("");
  ewsIndex = (ewsIndex + 1) % ewsStates.length;
}

navButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const target = document.getElementById(button.dataset.target);
    if (!target) {
      return;
    }

    setActiveNav(button.dataset.target);
    guide.scrollIntoView({ behavior: "smooth", block: "start" });
    requestAnimationFrame(() => {
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  });
});

scrollArrow.addEventListener("click", () => {
  guide.scrollIntoView({ behavior: "smooth", block: "start" });
});

function setActiveNav(sectionId) {
  navButtons.forEach((button) => {
    const active = button.dataset.target === sectionId;
    button.classList.toggle("is-active", active);
    button.setAttribute("aria-selected", String(active));
  });
}

const observer = new IntersectionObserver(
  (entries) => {
    const visible = entries.filter((entry) => entry.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
    if (visible) {
      setActiveNav(visible.target.id);
    }
  },
  { threshold: [0.2, 0.4, 0.6], rootMargin: "-28% 0px -42% 0px" }
);

sections.forEach((section) => observer.observe(section));

function resizeRenderer() {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(window.innerWidth, window.innerHeight, false);
}

window.addEventListener("resize", resizeRenderer);

canvas.addEventListener("pointerdown", (event) => {
  state.dragging = true;
  state.dragId = event.pointerId;
  state.lastX = event.clientX;
  state.lastY = event.clientY;
  canvas.setPointerCapture(event.pointerId);
});

canvas.addEventListener("pointermove", (event) => {
  if (!state.dragging || state.dragId !== event.pointerId) {
    return;
  }

  const deltaX = event.clientX - state.lastX;
  const deltaY = event.clientY - state.lastY;
  state.lastX = event.clientX;
  state.lastY = event.clientY;
  state.tRotY += deltaX * 0.0042;
  state.tRotX = clamp(state.tRotX + deltaY * 0.0032, -0.82, 0.82);
});

function endDrag(event) {
  if (state.dragId !== event.pointerId) {
    return;
  }
  state.dragging = false;
  state.dragId = null;
  if (canvas.hasPointerCapture(event.pointerId)) {
    canvas.releasePointerCapture(event.pointerId);
  }
}

canvas.addEventListener("pointerup", endDrag);
canvas.addEventListener("pointercancel", endDrag);
canvas.addEventListener("pointerleave", endDrag);

canvas.addEventListener("wheel", (event) => {
  state.tCamDist = clamp(state.tCamDist + event.deltaY * 0.55, 120, 950);
}, { passive: true });

canvas.addEventListener("dblclick", () => {
  state.autoRotate = !state.autoRotate;
  updateAutoStatus();
});

window.addEventListener("touchstart", (event) => {
  if (event.touches.length === 1) {
    const touch = event.touches[0];
    state.dragging = true;
    state.lastX = touch.clientX;
    state.lastY = touch.clientY;
  } else if (event.touches.length === 2) {
    const [a, b] = event.touches;
    state.pinchStartDist = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY);
    state.pinchStartCamDist = state.tCamDist;
  }
}, { passive: true });

window.addEventListener("touchmove", (event) => {
  if (event.touches.length === 1 && state.dragging) {
    const touch = event.touches[0];
    const deltaX = touch.clientX - state.lastX;
    const deltaY = touch.clientY - state.lastY;
    state.lastX = touch.clientX;
    state.lastY = touch.clientY;
    state.tRotY += deltaX * 0.0042;
    state.tRotX = clamp(state.tRotX + deltaY * 0.0032, -0.82, 0.82);
  } else if (event.touches.length === 2 && state.pinchStartDist > 0) {
    const [a, b] = event.touches;
    const currentDist = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY);
    const pinchRatio = currentDist / state.pinchStartDist;
    state.tCamDist = clamp(state.pinchStartCamDist / pinchRatio, 120, 950);
  }
}, { passive: true });

window.addEventListener("touchend", (event) => {
  if (event.touches.length === 0) {
    state.dragging = false;
    state.pinchStartDist = 0;
  }
}, { passive: true });

let tick = 0;
const TIME_SCALE = 0.024;
let lastTime = performance.now();

function animate(time) {
  const delta = Math.min(0.05, (time - lastTime) / 1000);
  lastTime = time;

  if (state.autoRotate) {
    state.tRotY += 0.0014;
  }

  state.rotX += (state.tRotX - state.rotX) * 0.062;
  state.rotY += (state.tRotY - state.rotY) * 0.062;
  state.camDist += (state.tCamDist - state.camDist) * 0.062;
  setCamera();

  tick += 0.01;
  const dayProgress = tick * TIME_SCALE;
  planet.rotation.y = dayProgress * 1.12;
  clouds.rotation.y = dayProgress * 1.42;
  ringGroup.rotation.y = dayProgress * 0.015;
  moonPivot.rotation.y = dayProgress * 0.062;
  moon.rotation.y = -dayProgress * 0.062;
  debrisPoints.rotation.y += delta * 0.008;
  starField.rotation.y += delta * 0.0008;
  skySphere.rotation.y += delta * 0.0004;

  renderer.render(scene, camera);
  requestAnimationFrame(animate);
}

function buildLoadingSequence() {
  const steps = [
    "Loading debris field",
    "Building atmosphere",
    "Generating surface",
    "Calibrating Ring-Iron",
    "Computing transit lanes",
    "Rendering Veris",
    "Online",
  ];

  loadingSteps.innerHTML = steps.map((step, index) => `<div class="loading-step" data-step-index="${index}">${step}</div>`).join("");
  const stepEls = Array.from(loadingSteps.querySelectorAll(".loading-step"));
  let index = 0;

  const timer = window.setInterval(() => {
    stepEls.forEach((el, stepIndex) => el.classList.toggle("is-active", stepIndex === index));
    loadingProgressBar.style.width = `${((index + 1) / steps.length) * 100}%`;
    index += 1;
    if (index >= steps.length) {
      window.clearInterval(timer);
      window.setTimeout(() => {
        loading.classList.add("is-hidden");
      }, 280);
    }
  }, 360);
}

window.addEventListener("load", () => {
  buildLoadingSequence();
  updateAutoStatus();
  updateClock();
  renderEwsState();
  setInterval(updateClock, 1000);
  setInterval(renderEwsState, 5200);
  resizeRenderer();
  requestAnimationFrame(animate);
  window.scrollTo(0, 0);
});
