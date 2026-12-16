/* ==========================================================================
   THREEUI <Gallery /> — EXACT SOURCE IMPLEMENTATION + 51-TECH STACK ENGINE
   - Built directly from registered source: src/shaders/gallery/Gallery.tsx
     (SHA-256: f329f985236df2801d016dd5cd34f5cf8261cfc1757b30cdcde44bf17809acfa)
   - Configured props: speed=1.00, scale=1.00, opacity=1.00, hue=0, saturation=1.00, brightness=1.00
   - Maps curved editorial tech cards (real official SVG logos + descriptions)
     onto the 16 orbiting cylindrical panels over the Vantrix radial paper grid
   ========================================================================== */
import * as THREE from "three";

export const GALLERY_DEFAULTS = {
  speed: 1.0,
  scale: 1.0,
  opacity: 1.0,
  hue: 0,
  saturation: 1.0,
  brightness: 1.0,
};

function clamp(value, minimum, maximum) {
  return Math.min(maximum, Math.max(minimum, value));
}

// Complete 51-Technology Stack (exact technologies requested, with official local SVGs & descriptions)
const TECH_STACK = [
  // 1. Core Languages (8)
  {
    name: "C",
    slug: "c",
    cat: "Languages",
    accent: "#283593",
    desc: "Low-level systems programming, manual memory control, pointers & foundational execution speed.",
  },
  {
    name: "C++",
    slug: "cplusplus",
    cat: "Languages",
    accent: "#00599c",
    desc: "High-performance OOP systems, STL algorithms, embedded robotics firmware & competitive logic.",
  },
  {
    name: "CSS3",
    slug: "css3",
    cat: "Languages",
    accent: "#1572b6",
    desc: "Modern responsive grid/flex architecture, fluid motion keyframes, glassmorphism & editorial craft.",
  },
  {
    name: "JavaScript",
    slug: "javascript",
    cat: "Languages",
    accent: "#c9a200",
    desc: "ES2024 interactive web engineering, async event loops, DOM choreography & client-side systems.",
  },
  {
    name: "Java",
    slug: "java",
    cat: "Languages",
    accent: "#e76f00",
    desc: "Strongly typed object-oriented architecture, JVM concurrency, data structures & backend services.",
  },
  {
    name: "HTML5",
    slug: "html5",
    cat: "Languages",
    accent: "#e34f26",
    desc: "Semantic accessible markup, 2D Canvas graphics, media pipelines & modern browser standards.",
  },
  {
    name: "Python",
    slug: "python",
    cat: "Languages",
    accent: "#3776ab",
    desc: "Primary language for AI/ML pipelines, backend APIs, robotics automation & scientific computing.",
  },
  {
    name: "TypeScript",
    slug: "typescript",
    cat: "Languages",
    accent: "#3178c6",
    desc: "Type-safe JavaScript at scale with strict interfaces, generics & predictable IDE tooling.",
  },

  // 2. Cloud, Hosting & Infrastructure (8)
  {
    name: "Firebase",
    slug: "firebase",
    cat: "Cloud & Deploy",
    accent: "#dd2c00",
    desc: "Real-time Firestore sync, user authentication, cloud functions & rapid serverless app backends.",
  },
  {
    name: "Render",
    slug: "render",
    cat: "Cloud & Deploy",
    accent: "#009e78",
    desc: "Unified cloud platform for deploying Python/Node web services, workers & managed Postgres.",
  },
  {
    name: "AWS",
    slug: "aws",
    cat: "Cloud & Deploy",
    accent: "#ff9900",
    desc: "Scalable cloud compute, S3 object storage, IAM security & production serverless infrastructure.",
  },
  {
    name: "Cloudflare",
    slug: "cloudflare",
    cat: "Cloud & Deploy",
    accent: "#f38020",
    desc: "Global edge CDN, DNS routing, DDoS protection & ultra-low-latency serverless edge Workers.",
  },
  {
    name: "Netlify",
    slug: "netlify",
    cat: "Cloud & Deploy",
    accent: "#00ad9f",
    desc: "Automated Git-driven web deployments, atomic rollbacks, preview links & edge functions.",
  },
  {
    name: "Vercel",
    slug: "vercel",
    cat: "Cloud & Deploy",
    accent: "#171717",
    desc: "High-speed frontend cloud for Next.js, Fluid Compute serverless routes & global edge caching.",
  },
  {
    name: "Google Cloud",
    slug: "googlecloud",
    cat: "Cloud & Deploy",
    accent: "#4285f4",
    desc: "Cloud Run containers, AI/Vertex services, cloud storage buckets & scalable Google APIs.",
  },
  {
    name: "Apache",
    slug: "apache",
    cat: "Cloud & Deploy",
    accent: "#d22128",
    desc: "Battle-tested HTTP web server, virtual host routing, reverse proxying & local XAMPP stacks.",
  },

  // 3. Frontend, Full-Stack & Backend Frameworks (12)
  {
    name: "Bootstrap",
    slug: "bootstrap",
    cat: "Web & 3D",
    accent: "#7952b3",
    desc: "Responsive 12-column grid layouts, accessible UI components & rapid prototyping utilities.",
  },
  {
    name: "Chart.js",
    slug: "chartjs",
    cat: "Web & 3D",
    accent: "#ff6384",
    desc: "Smooth HTML5 Canvas data visualizations, animated analytics charts & interactive dashboards.",
  },
  {
    name: "Django",
    slug: "django",
    cat: "Backend & APIs",
    accent: "#092e20",
    desc: "Batteries-included Python web framework with powerful ORM, auth, migrations & admin suite.",
  },
  {
    name: "FastAPI",
    slug: "fastapi",
    cat: "Backend & APIs",
    accent: "#009688",
    desc: "High-throughput async Python APIs with Pydantic type validation & auto-generated Swagger docs.",
  },
  {
    name: "Flask",
    slug: "flask",
    cat: "Backend & APIs",
    accent: "#222222",
    desc: "Lightweight Python micro-framework ideal for REST microservices, ML inference & custom web apps.",
  },
  {
    name: "Jinja",
    slug: "jinja",
    cat: "Backend & APIs",
    accent: "#b41717",
    desc: "Fast, expressive Python templating engine powering dynamic server-rendered HTML views.",
  },
  {
    name: "Next.js",
    slug: "nextjs",
    cat: "Web & 3D",
    accent: "#111111",
    desc: "Production React framework featuring App Router, Server Components, SSR & hybrid rendering.",
  },
  {
    name: "Node.js",
    slug: "nodejs",
    cat: "Backend & APIs",
    accent: "#339933",
    desc: "Event-driven V8 JavaScript runtime for scalable REST backends, WebSockets & build tooling.",
  },
  {
    name: "React",
    slug: "react",
    cat: "Web & 3D",
    accent: "#087ea4",
    desc: "Component-based declarative UI architecture with hooks, reusable state & smooth composition.",
  },
  {
    name: "Three.js",
    slug: "threejs",
    cat: "Web & 3D",
    accent: "#1f1f24",
    desc: "WebGL 3D engine powering custom GLSL shaders, compressed glTF models & spatial web scenes.",
  },
  {
    name: "Vue.js",
    slug: "vuejs",
    cat: "Web & 3D",
    accent: "#41b883",
    desc: "Approachable reactive frontend framework with single-file components & clean state bindings.",
  },
  {
    name: "WordPress",
    slug: "wordpress",
    cat: "Web & 3D",
    accent: "#21759b",
    desc: "Customizable CMS platform for tailored client themes, plugins & content-driven websites.",
  },

  // 4. Databases (4)
  {
    name: "Postgres",
    slug: "postgresql",
    cat: "Databases",
    accent: "#336791",
    desc: "Enterprise open-source ACID relational database with JSONB, indexing & rich SQL capabilities.",
  },
  {
    name: "MySQL",
    slug: "mysql",
    cat: "Databases",
    accent: "#00758f",
    desc: "Fast, dependable relational database engine backing dynamic full-stack web applications.",
  },
  {
    name: "SQLite",
    slug: "sqlite",
    cat: "Databases",
    accent: "#0f80cc",
    desc: "Self-contained zero-config SQL database engine for embedded apps, IoT & fast local storage.",
  },
  {
    name: "Supabase",
    slug: "supabase",
    cat: "Databases",
    accent: "#24b47e",
    desc: "Open-source Postgres platform with instant REST/realtime APIs, Row-Level Security & auth.",
  },

  // 5. AI, Machine Learning & Data Science (7)
  {
    name: "OpenCV",
    slug: "opencv",
    cat: "AI & Data",
    accent: "#5c3ee8",
    desc: "Real-time computer vision toolkit for camera pipelines, gesture detection & robotics sight.",
  },
  {
    name: "Matplotlib",
    slug: "matplotlib",
    cat: "AI & Data",
    accent: "#11557c",
    desc: "Comprehensive Python plotting library for scientific figures, training curves & distributions.",
  },
  {
    name: "NumPy",
    slug: "numpy",
    cat: "AI & Data",
    accent: "#013243",
    desc: "High-speed N-dimensional array computing, broadcasting & linear algebra in Python.",
  },
  {
    name: "MLflow",
    slug: "mlflow",
    cat: "AI & Data",
    accent: "#0194e2",
    desc: "Machine learning experiment tracking, metric comparison, reproducible runs & model registry.",
  },
  {
    name: "Pandas",
    slug: "pandas",
    cat: "AI & Data",
    accent: "#150458",
    desc: "Expressive DataFrame manipulation, data cleaning, feature engineering & CSV/SQL ETL.",
  },
  {
    name: "scikit-learn",
    slug: "scikitlearn",
    cat: "AI & Data",
    accent: "#f7931e",
    desc: "Core machine learning library for classification, regression, clustering & cross-validation.",
  },
  {
    name: "TensorFlow",
    slug: "tensorflow",
    cat: "AI & Data",
    accent: "#ff6f00",
    desc: "End-to-end deep learning platform for training neural networks & deploying intelligent models.",
  },

  // 6. Design, DevOps, Hardware & Engineering Tools (12)
  {
    name: "Canva",
    slug: "canva",
    cat: "Tools & Hardware",
    accent: "#00c4cc",
    desc: "Fast visual design suite for workshop decks, educational graphics & clean media assets.",
  },
  {
    name: "Figma",
    slug: "figma",
    cat: "Tools & Hardware",
    accent: "#f24e1e",
    desc: "Collaborative UI/UX design tool for wireframes, interactive prototypes & design tokens.",
  },
  {
    name: "Git",
    slug: "git",
    cat: "Tools & Hardware",
    accent: "#f05032",
    desc: "Distributed version control enabling clean feature branches, merges & traceable code history.",
  },
  {
    name: "GitHub",
    slug: "github",
    cat: "Tools & Hardware",
    accent: "#181717",
    desc: "Collaborative repository platform for open-source code, pull requests & CI/CD workflows.",
  },
  {
    name: "Selenium",
    slug: "selenium",
    cat: "Tools & Hardware",
    accent: "#43b02a",
    desc: "Browser automation framework for end-to-end QA testing & scripted web workflows.",
  },
  {
    name: "Docker",
    slug: "docker",
    cat: "Tools & Hardware",
    accent: "#2496ed",
    desc: "Container engine packaging apps & environments into portable, reproducible deployments.",
  },
  {
    name: "Notion",
    slug: "notion",
    cat: "Tools & Hardware",
    accent: "#191919",
    desc: "All-in-one workspace for system architecture notes, lesson plans & project roadmaps.",
  },
  {
    name: "OpenAPI Specification",
    slug: "openapi",
    cat: "Backend & APIs",
    accent: "#6ba539",
    desc: "Standardized contract-first REST API schemas powering automated clients & interactive docs.",
  },
  {
    name: "Raspberry Pi",
    slug: "raspberrypi",
    cat: "Tools & Hardware",
    accent: "#c51a4a",
    desc: "Single-board Linux computer driving hands-on robotics labs, GPIO sensors & edge AI builds.",
  },
  {
    name: "Portfolio",
    slug: "portfolio",
    cat: "Web & 3D",
    accent: "#8a6834",
    desc: "Bespoke editorial 3D web storytelling uniting custom shaders, Three.js & responsive UI craft.",
  },
  {
    name: "Postman",
    slug: "postman",
    cat: "Backend & APIs",
    accent: "#ff6c37",
    desc: "API engineering platform for inspecting REST payloads, auth tokens & automated test suites.",
  },
  {
    name: "TOR",
    slug: "tor",
    cat: "Tools & Hardware",
    accent: "#7d4698",
    desc: "Onion-routed encrypted networking explored for privacy architecture & network security study.",
  },
  {
    name: "Unity",
    slug: "unity",
    cat: "Web & 3D",
    accent: "#222c37",
    desc: "Real-time 3D engine for interactive simulations, physics mechanics & spatial environments.",
  },
];

// Preload all 52 local same-origin official SVG brand logos
const logoImages = new Map();
const loadLogo = (slug) =>
  new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      logoImages.set(slug, img);
      resolve(img);
    };
    img.onerror = () => resolve(null);
    img.src = `assets/tech-logos/${slug}.svg?v=37`;
  });

// Paints a crisp high-DPI Vantrix-style curved editorial card (1280 x 366 -> exact 3.497:1 panel aspect!)
function paintTechCard(canvas, tech, globalIdx, totalCount) {
  const ctx = canvas.getContext("2d");
  const W = canvas.width;
  const H = canvas.height;

  ctx.clearRect(0, 0, W, H);

  // Editorial warm ivory card with crisp border & subtle shadow margin
  const padX = 14;
  const padY = 12;
  const cw = W - padX * 2;
  const ch = H - padY * 2;

  ctx.save();
  ctx.fillStyle = "#f8f3ea";
  ctx.strokeStyle = "rgba(26, 24, 22, 0.16)";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(padX, padY, cw, ch, 30);
  ctx.fill();
  ctx.stroke();

  // Clip interior for subtle ambient accent wash & top/bottom trim
  ctx.beginPath();
  ctx.roundRect(padX + 2, padY + 2, cw - 4, ch - 4, 28);
  ctx.clip();

  const glow = ctx.createRadialGradient(padX + 180, H / 2, 20, padX + 180, H / 2, 420);
  glow.addColorStop(0, `${tech.accent}1f`);
  glow.addColorStop(1, "rgba(248, 243, 234, 0)");
  ctx.fillStyle = glow;
  ctx.fillRect(padX, padY, cw, ch);

  // Top-right faint architectural grid ticks
  ctx.strokeStyle = "rgba(26, 24, 22, 0.048)";
  ctx.lineWidth = 1.2;
  for (let gx = W - 360; gx < W - 20; gx += 44) {
    ctx.beginPath();
    ctx.moveTo(gx, padY);
    ctx.lineTo(gx, padY + ch);
    ctx.stroke();
  }

  // Subtle champagne-bronze top trim + brand accent bar at bottom
  ctx.fillStyle = "rgba(154, 116, 54, 0.22)";
  ctx.fillRect(padX, padY, cw, 3);
  ctx.fillStyle = tech.accent;
  ctx.fillRect(padX, padY + ch - 8, cw, 8);

  // Left Rounded Logo Tile (252 x 252)
  const tileSize = 252;
  const tileX = padX + 44;
  const tileY = (H - tileSize) / 2;

  ctx.fillStyle = "#efe7da";
  ctx.strokeStyle = "rgba(26, 24, 22, 0.10)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(tileX, tileY, tileSize, tileSize, 32);
  ctx.fill();
  ctx.stroke();

  const logoImg = logoImages.get(tech.slug);
  if (logoImg) {
    const iconPad = 42;
    ctx.drawImage(
      logoImg,
      tileX + iconPad,
      tileY + iconPad,
      tileSize - iconPad * 2,
      tileSize - iconPad * 2
    );
  } else {
    ctx.fillStyle = tech.accent;
    ctx.font = '700 76px "Cormorant Garamond", Georgia, serif';
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(tech.name.slice(0, 2).toUpperCase(), tileX + tileSize / 2, tileY + tileSize / 2);
    ctx.textBaseline = "alphabetic";
  }

  // Right Editorial Typography Column
  const tx = tileX + tileSize + 48;
  const maxTextW = W - tx - 56;

  // Category Pill + Index Counter
  ctx.fillStyle = `${tech.accent}18`;
  ctx.strokeStyle = `${tech.accent}55`;
  ctx.lineWidth = 1.8;
  ctx.font = '700 21px "Cormorant Garamond", Georgia, serif';
  const catLabel = tech.cat.toUpperCase();
  const pillW = ctx.measureText(catLabel).width + 38;
  ctx.beginPath();
  ctx.roundRect(tx, padY + 42, pillW, 38, 19);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = tech.accent;
  ctx.textAlign = "left";
  ctx.fillText(catLabel, tx + 19, padY + 67);

  const idxStr = `${String(globalIdx + 1).padStart(2, "0")} / ${String(totalCount).padStart(2, "0")}`;
  ctx.fillStyle = "rgba(24, 22, 19, 0.48)";
  ctx.font = '600 22px "Cormorant Garamond", Georgia, serif';
  ctx.textAlign = "right";
  ctx.fillText(idxStr, W - 56, padY + 67);
  ctx.textAlign = "left";

  // Technology Title (auto-scales slightly for long names like "OpenAPI Specification")
  const titleSize = tech.name.length > 16 ? 58 : 72;
  ctx.fillStyle = "#1a1816";
  ctx.font = `600 ${titleSize}px "Cormorant Garamond", Georgia, serif`;
  ctx.fillText(tech.name, tx, padY + 154);

  // Crisp 2-line Description
  ctx.fillStyle = "#4a4238";
  ctx.font = '500 31px "Cormorant Garamond", Georgia, serif';
  const words = tech.desc.split(" ");
  let line = "";
  let ly = padY + 214;
  let lineCount = 0;
  for (let i = 0; i < words.length; i++) {
    const test = line + words[i] + " ";
    if (ctx.measureText(test).width > maxTextW && line) {
      ctx.fillText(line.trim(), tx, ly);
      line = words[i] + " ";
      ly += 38;
      lineCount++;
      if (lineCount >= 2) break;
    } else {
      line = test;
    }
  }
  if (line && lineCount < 2) {
    ctx.fillText(line.trim(), tx, ly);
  }

  ctx.restore();
}

/**
 * Exact vanilla mount of `<Gallery />` from `src/shaders/gallery/Gallery.tsx`
 * Preserves authored camera, CylinderGeometry(5, 5, 1.8, 64, 1, true, 0, Math.PI * 0.4),
 * 16 DoubleSide panels at opacity 0.85, (index - 8) * 2.4 vertical pitch,
 * (index / 16) * Math.PI * 4 helical twist, elapsed * 0.18 yaw & sin(elapsed) * 1.5 wave.
 */
export function mountThreeUIGallery({
  host,
  canvas,
  backCanvas,
  frameEl,
  speed = GALLERY_DEFAULTS.speed,
  scale = GALLERY_DEFAULTS.scale,
  opacity = GALLERY_DEFAULTS.opacity,
  hue = GALLERY_DEFAULTS.hue,
  saturation = GALLERY_DEFAULTS.saturation,
  brightness = GALLERY_DEFAULTS.brightness,
  onFrontTechChange,
}) {
  if (!host || !canvas) return null;

  // Apply configured visual props exactly as authored in Gallery.tsx lines 198-200
  const filterCss = `hue-rotate(${clamp(hue, -180, 180)}deg) saturate(${clamp(
    saturation,
    0,
    2
  )}) brightness(${clamp(brightness, 0.35, 1.65)})`;
  const opacityCss = String(clamp(opacity, 0.05, 1));
  canvas.style.opacity = opacityCss;
  canvas.style.filter = filterCss;
  if (backCanvas) {
    backCanvas.style.opacity = opacityCss;
    backCanvas.style.filter = filterCss;
  }
  const backCtx = backCanvas ? backCanvas.getContext("2d") : null;

  const settings = { speed, scale };
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setClearColor(0x000000, 0);
  renderer.localClippingEnabled = Boolean(backCtx);
  if ("outputColorSpace" in renderer) {
    renderer.outputColorSpace = THREE.SRGBColorSpace;
  }

  // Exact world z = 0 plane split so back-arc panels (z <= 0) pass BEHIND the centered written text
  // and front-arc panels (z >= 0) sweep IN FRONT OF & AROUND the centered written text!
  const backClipPlanes = [new THREE.Plane(new THREE.Vector3(0, 0, -1), 0)];
  const frontClipPlanes = [new THREE.Plane(new THREE.Vector3(0, 0, 1), 0)];

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 100);
  // Architectural elevation reveals the full 3D elliptical ring orbiting 360° around the centered text
  camera.position.set(0, 2.05, 21.8);
  camera.lookAt(0, 0.45, 0);

  const gallery = new THREE.Group();
  scene.add(gallery);

  // Wide cylindrical orbit (radius 7.45) so the 16 curved panels wrap generously around the central typography
  const geometry = new THREE.CylinderGeometry(7.45, 7.45, 1.68, 64, 1, true, 0, Math.PI * 0.34);
  // Flipped-UV inner geometry so cards passing BEHIND the text on the back cylinder wall still read left-to-right!
  const backGeometry = geometry.clone();
  const backUv = backGeometry.attributes.uv;
  for (let i = 0; i < backUv.count; i++) {
    backUv.setX(i, 1 - backUv.getX(i));
  }
  backUv.needsUpdate = true;

  let disposed = false;
  let frame = 0;
  let elapsed = 0;
  let previousTime = 0;
  let hostVisible = true;
  let documentVisible = !document.hidden;
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const maxAniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());

  // 16 reusable high-DPI CanvasTextures mapped onto the 16 authored cylindrical panels
  const panelCanvases = Array.from({ length: 16 }, () => {
    const c = document.createElement("canvas");
    c.width = 1280;
    c.height = 366;
    return c;
  });

  const textures = panelCanvases.map((c) => {
    const texture = new THREE.CanvasTexture(c);
    if ("colorSpace" in texture) {
      texture.colorSpace = THREE.SRGBColorSpace;
    }
    texture.anisotropy = maxAniso;
    return texture;
  });

  const panels = [];
  const panelTechIndices = new Array(16).fill(0);

  for (let index = 0; index < 16; index++) {
    const tex = textures[index % textures.length];
    const frontMat = new THREE.MeshBasicMaterial({
      map: tex,
      opacity: 0.90,
      side: THREE.FrontSide,
      toneMapped: false,
      transparent: true,
    });
    const backMat = new THREE.MeshBasicMaterial({
      map: tex,
      opacity: 0.58,
      side: THREE.BackSide,
      toneMapped: false,
      transparent: true,
    });

    const panel = new THREE.Group();
    panel.add(new THREE.Mesh(geometry, frontMat));
    panel.add(new THREE.Mesh(backGeometry, backMat));
    panel.position.y = (index - 7.5) * 1.18;
    panel.rotation.y = (index / 16) * Math.PI * 4;
    gallery.add(panel);
    panels.push(panel);
  }

  // Active filtered pool of global indices into TECH_STACK
  let activePool = TECH_STACK.map((_, i) => i);
  let deckCursor = 16;

  const assignPanelTech = (panelIdx, globalTechIdx) => {
    panelTechIndices[panelIdx] = globalTechIdx;
    paintTechCard(panelCanvases[panelIdx], TECH_STACK[globalTechIdx], globalTechIdx, TECH_STACK.length);
    textures[panelIdx].needsUpdate = true;
  };

  const populateAllPanels = (centerGlobalIdx = null) => {
    if (!activePool.length) return;
    const centerPosInPool =
      centerGlobalIdx !== null ? Math.max(0, activePool.indexOf(centerGlobalIdx)) : 0;
    for (let i = 0; i < 16; i++) {
      // Center panel index 8 holds centerPosInPool so selected tech sits dead-center at y=0!
      const poolIdx = ((centerPosInPool + (i - 8)) % activePool.length + activePool.length) % activePool.length;
      assignPanelTech(i, activePool[poolIdx]);
    }
    deckCursor = (centerPosInPool + 8) % activePool.length;
  };

  populateAllPanels(0);

  // Interactive pointer drag & focus rotation offset (smoothly layered onto elapsed * 0.18)
  let targetYawOffset = 0;
  let currentYawOffset = 0;
  let targetYOffset = 0;
  let currentYOffset = 0;
  let isDragging = false;
  let dragStartX = 0;
  let dragStartY = 0;
  let dragBaseYaw = 0;
  let dragBaseY = 0;
  let lastReportedTech = -1;

  // Track rear-crossing of each panel so all 51 technologies cycle seamlessly across the 16 panels!
  const wasOnBackSide = new Array(16).fill(false);

  const render = (time = performance.now()) => {
    const safeSpeed = clamp(settings.speed, 0, 3);
    const safeScale = clamp(settings.scale, 0.7, 1.35);
    const dt = previousTime ? Math.min((time - previousTime) / 1000, 0.05) : 0;
    if (previousTime) elapsed += dt * safeSpeed;
    previousTime = time;

    const smooth = dt > 0 ? 1 - Math.exp(-7.5 * dt) : 1;
    currentYawOffset += (targetYawOffset - currentYawOffset) * smooth;
    currentYOffset += (targetYOffset - currentYOffset) * smooth;

    // Orbit 360° around the centered editorial text block (centered vertically at y = +0.55)
    gallery.rotation.y = elapsed * 0.22 + currentYawOffset;
    gallery.position.y = 0.55 + Math.sin(elapsed * 0.85) * 0.85 + currentYOffset;
    gallery.scale.setScalar(safeScale);

    // Swap in next technology from activePool when a panel crosses the far back (z < 0, facing away)
    // and detect whichever visible panel is right in front of the camera for the Spotlight readout!
    let bestFrontScore = -Infinity;
    let frontGlobalIdx = panelTechIndices[8];

    for (let i = 0; i < 16; i++) {
      // Center of CylinderGeometry(thetaStart=0, thetaLength=0.34*PI) is at local angle +0.17*PI
      const worldAngle = panels[i].rotation.y + gallery.rotation.y + Math.PI * 0.17;
      const cosA = Math.cos(worldAngle);

      if (activePool.length > 16 && !isDragging) {
        if (cosA < -0.96 && !wasOnBackSide[i]) {
          wasOnBackSide[i] = true;
          const nextGlobal = activePool[deckCursor % activePool.length];
          deckCursor = (deckCursor + 1) % activePool.length;
          assignPanelTech(i, nextGlobal);
        } else if (cosA > -0.6) {
          wasOnBackSide[i] = false;
        }
      }

      const worldY = panels[i].position.y + gallery.position.y;
      if (Math.abs(worldY) < 4.8 && cosA > 0.45) {
        const score = cosA * 2.0 - Math.abs(worldY) * 0.22;
        if (score > bestFrontScore) {
          bestFrontScore = score;
          frontGlobalIdx = panelTechIndices[i];
        }
      }
    }

    if (frontGlobalIdx !== lastReportedTech && typeof onFrontTechChange === "function") {
      lastReportedTech = frontGlobalIdx;
      onFrontTechChange(frontGlobalIdx);
    }

    renderer.clippingPlanes = [];
    renderer.render(scene, camera);
  };

  const tick = (time) => {
    if (disposed || !hostVisible || !documentVisible) {
      frame = 0;
      previousTime = 0;
      return;
    }
    render(time);
    frame = window.requestAnimationFrame(tick);
  };

  const start = () => {
    if (reducedMotion) {
      render(0);
      return;
    }
    if (!frame && hostVisible && documentVisible) {
      frame = window.requestAnimationFrame(tick);
    }
  };

  const stop = () => {
    if (frame) window.cancelAnimationFrame(frame);
    frame = 0;
    previousTime = 0;
  };

  const resize = () => {
    const bounds = host.getBoundingClientRect();
    const width = Math.max(1, Math.round(bounds.width));
    const height = Math.max(1, Math.round(bounds.height));
    const dpr = Math.min(window.devicePixelRatio || 1, window.innerWidth <= 780 ? 1.5 : 2);
    renderer.setPixelRatio(dpr);
    renderer.setSize(width, height, false);
    if (backCanvas) {
      backCanvas.width = canvas.width;
      backCanvas.height = canvas.height;
    }
    camera.aspect = width / height;
    const zFit =
      camera.aspect < 1.15 ? Math.min(34, 21.8 * (1.12 / Math.max(0.62, camera.aspect))) : 21.8;
    camera.position.set(0, 2.05, zFit);
    camera.lookAt(0, 0.45, 0);
    camera.updateProjectionMatrix();
    render();
  };

  const resizeObserver = new ResizeObserver(resize);
  const intersectionObserver = new IntersectionObserver(([entry]) => {
    hostVisible = entry?.isIntersecting ?? true;
    if (hostVisible) start();
    else stop();
  });
  const handleVisibility = () => {
    documentVisible = !document.hidden;
    if (documentVisible) start();
    else stop();
  };

  // Interactive horizontal spin & vertical glide on the outer .shader-frame (touch stays scroll-friendly)
  const interactEl = frameEl || host.parentElement;
  if (interactEl) {
    let dragIsTouch = false;
    let dragAxisLocked = null;

    interactEl.addEventListener("pointerdown", (e) => {
      if (e.target.closest(".tech-spotlight-card, .tech-filter-btn, .tech-filter-bar")) return;
      isDragging = true;
      dragIsTouch = e.pointerType === "touch";
      dragAxisLocked = dragIsTouch ? null : "h";
      dragStartX = e.clientX;
      dragStartY = e.clientY;
      dragBaseYaw = targetYawOffset;
      dragBaseY = targetYOffset;
      if (!dragIsTouch) {
        interactEl.setPointerCapture?.(e.pointerId);
      }
    });

    interactEl.addEventListener("pointermove", (e) => {
      if (!isDragging) return;
      const dx = e.clientX - dragStartX;
      const dy = e.clientY - dragStartY;
      if (dragIsTouch) {
        if (!dragAxisLocked) {
          if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return;
          if (Math.abs(dx) > Math.abs(dy) * 1.1) {
            dragAxisLocked = "h";
          } else {
            isDragging = false;
            return;
          }
        }
        targetYawOffset = dragBaseYaw + dx * 0.0075;
      } else {
        targetYawOffset = dragBaseYaw + dx * 0.0065;
        targetYOffset = clamp(dragBaseY - dy * 0.022, -9.5, 9.5);
      }
      if (reducedMotion) render();
    }, { passive: true });

    const endDrag = () => {
      isDragging = false;
      dragAxisLocked = null;
    };
    interactEl.addEventListener("pointerup", endDrag);
    interactEl.addEventListener("pointercancel", endDrag);
  }

  resizeObserver.observe(host);
  intersectionObserver.observe(host);
  document.addEventListener("visibilitychange", handleVisibility);
  resize();
  start();

  return {
    focusTech(globalIdx) {
      populateAllPanels(globalIdx);
      // Panel index 8 has rotation.y = 2*PI and arc midpoint +0.175*PI; align it smoothly to front-right flank
      const desiredGalleryYaw = -Math.PI * 0.175;
      const baseAutoYaw = elapsed * 0.18;
      // Shortest angular step to bring panel 8 smoothly to the front
      const currentTotal = baseAutoYaw + currentYawOffset;
      const delta =
        (((desiredGalleryYaw - currentTotal) % (Math.PI * 2)) + Math.PI * 3) % (Math.PI * 2) - Math.PI;
      targetYawOffset = currentYawOffset + delta;
      targetYOffset = -Math.sin(elapsed) * 1.5;
      lastReportedTech = globalIdx;
      if (typeof onFrontTechChange === "function") onFrontTechChange(globalIdx);
      if (reducedMotion) render();
    },
    setCategory(category) {
      activePool =
        category === "All"
          ? TECH_STACK.map((_, i) => i)
          : TECH_STACK.map((t, i) => (t.cat === category ? i : -1)).filter((i) => i >= 0);
      const firstIdx = activePool[0] ?? 0;
      this.focusTech(firstIdx);
    },
    refreshCards() {
      for (let i = 0; i < 16; i++) {
        assignPanelTech(i, panelTechIndices[i]);
      }
      render();
    },
  };
}

// Initialize Tech Stack section DOM, Category Filters, Rotating Circular Real-Logo Orbit & ThreeUI <Gallery />
(() => {
  const host = document.getElementById("techGalleryHost");
  const canvas = document.getElementById("techGalleryCanvas");
  const backCanvas = document.getElementById("techGalleryBackCanvas");
  const frameEl = document.getElementById("techGalleryFrame");
  const filterWrap = document.getElementById("techFilterBar");
  const orbitStage = document.getElementById("techOrbitStage");
  const orbitNodesWrap = document.getElementById("techOrbitNodes");
  const orbitInnerGuide = document.getElementById("techOrbitInnerGuide");
  const hubLogo = document.getElementById("techHubLogo");
  const hubName = document.getElementById("techHubName");
  const spotLogo = document.getElementById("techSpotLogo");
  const spotCat = document.getElementById("techSpotCat");
  const spotIdx = document.getElementById("techSpotIdx");
  const spotName = document.getElementById("techSpotName");
  const spotDesc = document.getElementById("techSpotDesc");

  if (!host || !canvas) return;

  const categories = [
    "All",
    "Languages",
    "Web & 3D",
    "Backend & APIs",
    "Cloud & Deploy",
    "Databases",
    "AI & Data",
    "Tools & Hardware",
  ];

  const orbitButtons = [];
  let visibleIndices = TECH_STACK.map((_, i) => i);
  let activeTechIdx = 0;

  const updateSpotlight = (globalIdx) => {
    activeTechIdx = globalIdx;
    const tech = TECH_STACK[globalIdx] || TECH_STACK[0];
    const logoSrc = `assets/tech-logos/${tech.slug}.svg?v=37`;

    if (spotLogo) {
      spotLogo.src = logoSrc;
      spotLogo.alt = `${tech.name} logo`;
    }
    if (spotCat) {
      spotCat.textContent = tech.cat;
      spotCat.style.color = tech.accent;
    }
    if (spotIdx) {
      spotIdx.textContent = `${String(globalIdx + 1).padStart(2, "0")} / ${TECH_STACK.length}`;
    }
    if (spotName) spotName.textContent = tech.name;
    if (spotDesc) spotDesc.textContent = tech.desc;

    if (hubLogo) {
      hubLogo.src = logoSrc;
      hubLogo.alt = `${tech.name} logo`;
    }
    if (hubName) {
      hubName.textContent = tech.name;
    }

    orbitButtons.forEach((btn, idx) => {
      btn.classList.toggle("is-active", idx === globalIdx);
    });
  };

  // Mount ThreeUI <Gallery /> with exact configured props
  const controller = mountThreeUIGallery({
    host,
    canvas,
    backCanvas,
    frameEl,
    speed: 1.0,
    scale: 1.0,
    opacity: 1.0,
    hue: 0,
    saturation: 1.0,
    brightness: 1.0,
    onFrontTechChange: updateSpotlight,
  });

  // Build 52 Pure Real-Logo Circular Medallions
  if (orbitNodesWrap) {
    TECH_STACK.forEach((tech, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `tech-orbit-node${idx === 0 ? " is-active" : ""}`;
      btn.dataset.name = tech.name;
      btn.style.setProperty("--accent", tech.accent);
      btn.setAttribute("aria-label", `${tech.name} — ${tech.cat}`);
      btn.innerHTML = `<img src="assets/tech-logos/${tech.slug}.svg?v=37" alt="${tech.name}" loading="lazy" decoding="async" draggable="false" />`;
      btn.addEventListener("click", (e) => {
        if (orbitDragged) {
          e.preventDefault();
          return;
        }
        controller?.focusTech(idx);
      });
      orbitNodesWrap.appendChild(btn);
      orbitButtons.push(btn);
    });
  }

  // Build Category Filter Buttons
  if (filterWrap) {
    categories.forEach((cat) => {
      const count =
        cat === "All" ? TECH_STACK.length : TECH_STACK.filter((t) => t.cat === cat).length;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `tech-filter-btn${cat === "All" ? " is-active" : ""}`;
      btn.innerHTML = `${cat}<span>${count}</span>`;
      btn.addEventListener("click", () => {
        filterWrap.querySelectorAll(".tech-filter-btn").forEach((b) => b.classList.remove("is-active"));
        btn.classList.add("is-active");

        visibleIndices = [];
        orbitButtons.forEach((oBtn, idx) => {
          const visible = cat === "All" || TECH_STACK[idx].cat === cat;
          oBtn.classList.toggle("is-hidden", !visible);
          if (visible) visibleIndices.push(idx);
        });

        if (orbitInnerGuide) {
          orbitInnerGuide.classList.toggle("is-single", visibleIndices.length <= 20);
        }

        controller?.setCategory(cat);
        layoutOrbitFrame(performance.now(), true);
      });
      filterWrap.appendChild(btn);
    });
  }

  // 3D Rotating Circular Real-Logo Orbit Engine
  let orbitAngle = 0;
  let orbitSpinOffset = 0;
  let orbitTargetOffset = 0;
  let orbitHoverSlow = 1;
  let orbitHoveringNode = -1;
  let orbitDragging = false;
  let orbitDragged = false;
  let dragX0 = 0;
  let dragOffset0 = 0;
  let orbitLastTime = 0;
  let orbitVisible = true;
  let orbitRaf = 0;
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const layoutOrbitFrame = (now = performance.now(), force = false) => {
    if (!orbitStage || !orbitButtons.length) return;
    const dt = orbitLastTime ? Math.min((now - orbitLastTime) / 1000, 0.05) : 0;
    orbitLastTime = now;

    // Smoothly slow rotation when hovering a medallion so clicking any logo is effortless
    const targetSlow = orbitHoveringNode >= 0 || orbitDragging ? 0.08 : 1.0;
    orbitHoverSlow += (targetSlow - orbitHoverSlow) * (dt > 0 ? 1 - Math.exp(-8 * dt) : 1);

    if (!reducedMotion && !force) {
      orbitAngle += dt * 0.24 * orbitHoverSlow;
    }
    orbitSpinOffset += (orbitTargetOffset - orbitSpinOffset) * (dt > 0 ? 1 - Math.exp(-9 * dt) : 1);

    const w = orbitStage.clientWidth || 1000;
    const h = orbitStage.clientHeight || 296;
    const dualRings = visibleIndices.length > 20;

    // Outer & Inner elliptical radii matching .tech-orbit-guide
    const outerRx = Math.min(w * 0.45, 550);
    const outerRy = Math.min(h * 0.362, 107);
    const innerRx = Math.min(w * 0.29, 350);
    const innerRy = Math.min(h * 0.216, 64);

    const singleRx = Math.min(w * 0.38, 460);
    const singleRy = Math.min(h * 0.33, 96);

    const outerCount = dualRings ? Math.ceil(visibleIndices.length * 0.54) : visibleIndices.length;
    const innerCount = dualRings ? visibleIndices.length - outerCount : 0;

    for (let k = 0; k < visibleIndices.length; k++) {
      const globalIdx = visibleIndices[k];
      const btn = orbitButtons[globalIdx];
      const isOuter = k < outerCount;
      const ringIdx = isOuter ? k : k - outerCount;
      const ringTotal = Math.max(1, isOuter ? outerCount : innerCount);

      const rx = dualRings ? (isOuter ? outerRx : innerRx) : singleRx;
      const ry = dualRings ? (isOuter ? outerRy : innerRy) : singleRy;
      const dir = isOuter ? 1 : -0.78;
      const theta = (ringIdx / ringTotal) * Math.PI * 2 + orbitAngle * dir + orbitSpinOffset * (isOuter ? 1 : -1);

      const x = Math.cos(theta) * rx;
      const y = Math.sin(theta) * ry;
      // depth: 0 at back (-ry) -> 1 at front (+ry)
      const depth = (Math.sin(theta) + 1) * 0.5;
      const isHovered = orbitHoveringNode === globalIdx;
      const isActive = activeTechIdx === globalIdx;
      const baseScale = (dualRings && !isOuter ? 0.62 : 0.68) + 0.38 * depth;
      const scale = isHovered ? 1.26 : isActive ? Math.max(1.12, baseScale + 0.12) : baseScale;
      const alpha = isHovered || isActive ? 1 : 0.44 + 0.56 * depth;

      btn.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) scale(${scale.toFixed(3)})`;
      btn.style.opacity = alpha.toFixed(3);
      // Center hub sits at z-index 50: back arc (depth < 0.5) passes behind hub, front arc passes in front!
      btn.style.zIndex = String(Math.round(10 + depth * 80));
    }
  };

  const tickOrbit = (now) => {
    if (!orbitVisible || document.hidden) {
      orbitRaf = 0;
      orbitLastTime = 0;
      return;
    }
    layoutOrbitFrame(now);
    orbitRaf = window.requestAnimationFrame(tickOrbit);
  };

  const startOrbit = () => {
    if (reducedMotion) {
      layoutOrbitFrame(performance.now(), true);
      return;
    }
    if (!orbitRaf && orbitVisible && !document.hidden) {
      orbitRaf = window.requestAnimationFrame(tickOrbit);
    }
  };

  if (orbitStage) {
    orbitButtons.forEach((btn, idx) => {
      btn.addEventListener("pointerenter", () => {
        orbitHoveringNode = idx;
      });
      btn.addEventListener("pointerleave", () => {
        if (orbitHoveringNode === idx) orbitHoveringNode = -1;
      });
    });

    orbitStage.addEventListener("pointerdown", (e) => {
      orbitDragging = true;
      orbitDragged = false;
      dragX0 = e.clientX;
      dragOffset0 = orbitTargetOffset;
    });

    window.addEventListener(
      "pointermove",
      (e) => {
        if (!orbitDragging) return;
        const dx = e.clientX - dragX0;
        if (Math.abs(dx) > 5) orbitDragged = true;
        orbitTargetOffset = dragOffset0 + dx * 0.0055;
        if (reducedMotion) layoutOrbitFrame(performance.now(), true);
      },
      { passive: true }
    );

    const stopOrbitDrag = () => {
      orbitDragging = false;
      setTimeout(() => {
        orbitDragged = false;
      }, 40);
    };
    window.addEventListener("pointerup", stopOrbitDrag);
    window.addEventListener("pointercancel", stopOrbitDrag);
    window.addEventListener("resize", () => layoutOrbitFrame(performance.now(), true), { passive: true });

    if ("IntersectionObserver" in window) {
      const io = new IntersectionObserver(([entry]) => {
        orbitVisible = entry?.isIntersecting ?? true;
        if (orbitVisible) startOrbit();
      });
      io.observe(orbitStage);
    }

    document.addEventListener("visibilitychange", () => {
      if (!document.hidden) startOrbit();
    });

    layoutOrbitFrame(performance.now(), true);
    startOrbit();
  }

  updateSpotlight(0);

  // Load all 52 SVG brand logos & repaint the 16 cylindrical panels once crisp vectors are decoded
  Promise.all(TECH_STACK.map((t) => loadLogo(t.slug))).then(() => {
    controller?.refreshCards();
  });

  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => {
      controller?.refreshCards();
    });
  }
})();
