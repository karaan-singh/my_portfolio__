/* ==========================================================================
   THREE.JS 3D FOLDABLE SMARTPHONE ENGINE — 03 · EXPERIENCE
   - Loads compressed Draco + WebP 3D foldable smartphone (assets/smartphone-fold.glb)
   - Drives skeletal multi-link hinge animation ("open-close") smoothly on scroll
   - Renders dual-pane Foldable Experience OS on Inner OLED + Lockscreen on Outer Cover OLED
   - Smooth 360-deg 3D spin transitions between Experience 01 -> 02 -> 03
   ========================================================================== */
import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { DRACOLoader } from "three/addons/loaders/DRACOLoader.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

const canvas = document.getElementById("expPhoneCanvas");
if (canvas) {
  // Load crisp 512px EDUGENIUS company logo & KS personal brand crest for CanvasTexture rendering
  const edugeniusImg = new Image();
  let edugeniusLoaded = false;
  const ksLogoImg = new Image();
  let ksLogoLoaded = false;

  // 3 Distinct Experience Profiles with rich OLED color palettes & tech icons
  const experiences = [
    {
      num: "01",
      tag: "EXPERIENCE 01 · EDUCATION & TECH",
      company: "EDUGENIUS",
      role: "AI & Robotics\nEducator",
      period: "MENTORSHIP · LABS · WORKSHOPS",
      summary:
        "Taught students AI, Robotics, and core programming—sparking curiosity through hands-on builds and real-world experimentation.",
      highlights: [
        "Led interactive AI & Robotics workshops for young learners",
        "Designed practical projects turning theory into prototypes",
        "Mentored students in logical thinking & problem-solving",
      ],
      logoType: "edugenius",
      theme: {
        bgTop: "#241c15",
        bgMid: "#19130f",
        bgBot: "#100d0b",
        glow1: "rgba(230, 200, 138, 0.28)",
        glow2: "rgba(182, 140, 74, 0.20)",
        accent: "#e6c88a",
        accentSoft: "rgba(230, 200, 138, 0.14)",
        accentBorder: "rgba(230, 200, 138, 0.48)",
        cardBg: "rgba(28, 22, 17, 0.72)",
      },
      techs: [
        { key: "python", label: "Python", color: "#3776ab", accent: "#ffd43b" },
        { key: "ai", label: "AI / ML", color: "#8b5cf6", accent: "#c4b5fd" },
        { key: "robotics", label: "Robotics", color: "#f59e0b", accent: "#fde68a" },
        { key: "cpp", label: "C / C++", color: "#00599c", accent: "#60a5fa" },
        { key: "sensors", label: "IoT & Labs", color: "#10b981", accent: "#6ee7b7" },
        { key: "logic", label: "DSA Logic", color: "#ec4899", accent: "#f9a8d4" },
      ],
    },
    {
      num: "02",
      tag: "EXPERIENCE 02 · SOFTWARE ENGINEERING",
      company: "INOCRYPT INFOSOFT PVT LTD",
      role: "Software\nDeveloper",
      period: "WEB APPS · APIS · ARCHITECTURE",
      summary:
        "Engineered end-to-end web applications—combining clean frontend craft with reliable backend APIs, databases, and scalable architecture.",
      highlights: [
        "Built responsive, high-performance user interfaces from scratch",
        "Architected REST APIs, auth flows & optimized SQL databases",
        "Delivered maintainable, production-ready software systems",
      ],
      logoType: "dev",
      theme: {
        bgTop: "#1f1b17",
        bgMid: "#15120f",
        bgBot: "#0e0c0a",
        glow1: "rgba(223, 191, 130, 0.26)",
        glow2: "rgba(196, 168, 122, 0.18)",
        accent: "#dfbf82",
        accentSoft: "rgba(223, 191, 130, 0.14)",
        accentBorder: "rgba(223, 191, 130, 0.48)",
        cardBg: "rgba(25, 20, 16, 0.72)",
      },
      techs: [
        { key: "js", label: "JavaScript", color: "#f7df1e", accent: "#1a1a1a" },
        { key: "react", label: "React", color: "#61dafb", accent: "#0b2530" },
        { key: "node", label: "Node.js", color: "#3c873a", accent: "#a7f3d0" },
        { key: "sql", label: "SQL & DB", color: "#38bdf8", accent: "#e0f2fe" },
        { key: "html", label: "HTML / CSS", color: "#f97316", accent: "#ffedd5" },
        { key: "git", label: "Git & CI", color: "#f05032", accent: "#fee2e2" },
      ],
    },
    {
      num: "03",
      tag: "EXPERIENCE 03 · INDEPENDENT & OPEN WORLD",
      company: "FREELANCING & OPEN WORLD",
      role: "Freelance &\nOpen Projects",
      period: "CLIENT BUILDS · 3D WEB · AI TOOLS",
      summary:
        "Partnering with clients and exploring open-world builds—crafting custom web apps, AI automations, developer tools, and 3D experiences.",
      highlights: [
        "Shipped bespoke portfolios, business tools & web platforms",
        "Built interactive 3D web storytelling & creative UI systems",
        "Explored Python AI assistants, automation & open-source builds",
      ],
      logoType: "openworld",
      theme: {
        bgTop: "#271c14",
        bgMid: "#1b140f",
        bgBot: "#110d0a",
        glow1: "rgba(232, 184, 120, 0.28)",
        glow2: "rgba(202, 148, 86, 0.18)",
        accent: "#e8b878",
        accentSoft: "rgba(232, 184, 120, 0.14)",
        accentBorder: "rgba(232, 184, 120, 0.48)",
        cardBg: "rgba(31, 22, 16, 0.72)",
      },
      techs: [
        { key: "three", label: "Three.js 3D", color: "#c084fc", accent: "#faf5ff" },
        { key: "python", label: "Python AI", color: "#3776ab", accent: "#ffd43b" },
        { key: "react", label: "Next.js", color: "#e2e8f0", accent: "#0f172a" },
        { key: "auto", label: "Automation", color: "#f59e0b", accent: "#fef3c7" },
        { key: "cloud", label: "Cloud APIs", color: "#38bdf8", accent: "#e0f2fe" },
        { key: "open", label: "Open Source", color: "#34d399", accent: "#d1fae5" },
      ],
    },
  ];

  // 1. Renderer, Scene, Studio Environment & Camera
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
    powerPreference: "high-performance",
  });
  const maxDpr = () => (window.innerWidth <= 780 ? 1.5 : 2);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxDpr()));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.18;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = envTex;
  scene.environmentIntensity = 1.12;
  pmrem.dispose();

  const camera = new THREE.PerspectiveCamera(29, 1, 0.1, 100);
  camera.position.set(0, 0.04, 9.0);
  camera.lookAt(0, 0, 0);

  // Studio rim & key lights to make Night Sky anodized rails & camera rings gleam
  scene.add(new THREE.AmbientLight(0xffffff, 0.55));

  const keyLight = new THREE.DirectionalLight(0xfff8ec, 1.65);
  keyLight.position.set(4.8, 6.2, 7.5);
  scene.add(keyLight);

  const fillLight = new THREE.DirectionalLight(0xdbe8ff, 0.95);
  fillLight.position.set(-5.6, 2.4, 5.2);
  scene.add(fillLight);

  const rimLight = new THREE.DirectionalLight(0xf6d492, 1.25);
  rimLight.position.set(0.5, 4.5, -6.5);
  scene.add(rimLight);

  // 2. High-DPI Live CanvasTextures for Inner Foldable Display & Outer Cover Display
  // Matches exact physical aspect ratio of Front_Screen (158.56mm x 110.92mm -> 1.4295:1)
  const innerCanvas = document.createElement("canvas");
  innerCanvas.width = 1720;
  innerCanvas.height = 1204;
  const ictx = innerCanvas.getContext("2d");

  // Matches exact physical aspect ratio of Back_Screen (77.7mm x 112.4mm -> 0.691:1)
  const outerCanvas = document.createElement("canvas");
  outerCanvas.width = 720;
  outerCanvas.height = 1040;
  const octx = outerCanvas.getContext("2d");

  const maxAniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());

  const innerTex = new THREE.CanvasTexture(innerCanvas);
  innerTex.flipY = false;
  innerTex.colorSpace = THREE.SRGBColorSpace;
  innerTex.anisotropy = maxAniso;
  innerTex.minFilter = THREE.LinearMipmapLinearFilter;
  innerTex.magFilter = THREE.LinearFilter;

  const outerTex = new THREE.CanvasTexture(outerCanvas);
  outerTex.flipY = false;
  outerTex.colorSpace = THREE.SRGBColorSpace;
  outerTex.anisotropy = maxAniso;
  outerTex.minFilter = THREE.LinearMipmapLinearFilter;
  outerTex.magFilter = THREE.LinearFilter;

  // Vector technology icon painter
  const drawTechIcon = (ctx, key, cx, cy, r, color, accent) => {
    ctx.save();
    ctx.translate(cx, cy);

    ctx.fillStyle = "rgba(255, 255, 255, 0.08)";
    ctx.strokeStyle = color;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    if (key === "python") {
      ctx.fillStyle = "#3776ab";
      ctx.beginPath();
      ctx.roundRect(-13, -14, 18, 13, 5);
      ctx.fill();
      ctx.fillStyle = "#ffd43b";
      ctx.beginPath();
      ctx.roundRect(-5, 1, 18, 13, 5);
      ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(-7, -8, 2.1, 0, Math.PI * 2);
      ctx.arc(7, 8, 2.1, 0, Math.PI * 2);
      ctx.fill();
    } else if (key === "react") {
      ctx.strokeStyle = color;
      ctx.lineWidth = 2.2;
      for (let a = 0; a < 3; a++) {
        ctx.save();
        ctx.rotate((a * Math.PI) / 3);
        ctx.beginPath();
        ctx.ellipse(0, 0, 15, 6.2, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(0, 0, 3.2, 0, Math.PI * 2);
      ctx.fill();
    } else if (key === "js") {
      ctx.fillStyle = "#f7df1e";
      ctx.beginPath();
      ctx.roundRect(-14, -14, 28, 28, 5);
      ctx.fill();
      ctx.fillStyle = "#18181b";
      ctx.font = '800 18px "Cormorant Garamond", Georgia, serif';
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("JS", 1.5, 2.5);
    } else if (key === "node") {
      ctx.strokeStyle = "#4ade80";
      ctx.fillStyle = "rgba(74, 222, 128, 0.2)";
      ctx.lineWidth = 2.3;
      ctx.beginPath();
      for (let i = 0; i < 6; i++) {
        const a = (i * Math.PI) / 3 - Math.PI / 6;
        const x = Math.cos(a) * 15;
        const y = Math.sin(a) * 15;
        i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#bbf7d0";
      ctx.font = '700 13px "Cormorant Garamond", Georgia, serif';
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("JS", 0, 1);
    } else if (key === "sql") {
      ctx.strokeStyle = color;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.ellipse(0, -9, 13, 4.6, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-13, -9);
      ctx.lineTo(-13, 9);
      ctx.ellipse(0, 9, 13, 4.6, 0, Math.PI, 0, true);
      ctx.lineTo(13, -9);
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(0, 0, 13, 4.2, 0, 0, Math.PI);
      ctx.stroke();
    } else if (key === "ai") {
      ctx.fillStyle = accent;
      ctx.beginPath();
      ctx.moveTo(0, -15);
      ctx.quadraticCurveTo(2.8, -2.8, 15, 0);
      ctx.quadraticCurveTo(2.8, 2.8, 0, 15);
      ctx.quadraticCurveTo(-2.8, 2.8, -15, 0);
      ctx.quadraticCurveTo(-2.8, -2.8, 0, -15);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(10, -10, 2.5, 0, Math.PI * 2);
      ctx.fill();
    } else if (key === "robotics") {
      ctx.strokeStyle = accent;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.roundRect(-13, -8, 26, 18, 5);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, -8);
      ctx.lineTo(0, -15);
      ctx.stroke();
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(-5.5, 1, 2.8, 0, Math.PI * 2);
      ctx.arc(5.5, 1, 2.8, 0, Math.PI * 2);
      ctx.arc(0, -16, 2.3, 0, Math.PI * 2);
      ctx.fill();
    } else if (key === "three") {
      ctx.strokeStyle = accent;
      ctx.lineWidth = 2.1;
      ctx.beginPath();
      ctx.moveTo(0, -15);
      ctx.lineTo(15, 11);
      ctx.lineTo(-15, 11);
      ctx.closePath();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, -15);
      ctx.lineTo(0, 11);
      ctx.moveTo(-7.5, -2);
      ctx.lineTo(7.5, -2);
      ctx.stroke();
    } else if (key === "html") {
      ctx.strokeStyle = color;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(-5, -9);
      ctx.lineTo(-14, 0);
      ctx.lineTo(-5, 9);
      ctx.moveTo(5, -9);
      ctx.lineTo(14, 0);
      ctx.lineTo(5, 9);
      ctx.moveTo(2, -11);
      ctx.lineTo(-2, 11);
      ctx.stroke();
    } else if (key === "git") {
      ctx.strokeStyle = color;
      ctx.fillStyle = color;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(-7, -10);
      ctx.lineTo(-7, 10);
      ctx.moveTo(-7, -2);
      ctx.quadraticCurveTo(7, -2, 7, -9);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(-7, -10, 3.2, 0, Math.PI * 2);
      ctx.arc(-7, 10, 3.2, 0, Math.PI * 2);
      ctx.arc(7, -9, 3.2, 0, Math.PI * 2);
      ctx.fill();
    } else if (key === "cpp") {
      ctx.fillStyle = accent;
      ctx.font = '800 16px "Cormorant Garamond", Georgia, serif';
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("C++", 0, 1);
    } else if (key === "auto") {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(3, -14);
      ctx.lineTo(-9, 2);
      ctx.lineTo(0, 2);
      ctx.lineTo(-3, 14);
      ctx.lineTo(9, -2);
      ctx.lineTo(0, -2);
      ctx.closePath();
      ctx.fill();
    } else if (key === "open" || key === "cloud") {
      ctx.strokeStyle = color;
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.arc(0, 0, 13, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(0, 0, 6, 13, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-13, 0);
      ctx.lineTo(13, 0);
      ctx.stroke();
    } else {
      ctx.strokeStyle = accent;
      ctx.fillStyle = color;
      ctx.lineWidth = 2.1;
      ctx.beginPath();
      ctx.moveTo(-10, 0);
      ctx.lineTo(10, 0);
      ctx.moveTo(0, -10);
      ctx.lineTo(0, 10);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, 0, 4.5, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  };

  // Company Logo Emblem Painter
  const drawCompanyLogo = (ctx, type, x, y, size, theme) => {
    ctx.save();
    ctx.fillStyle = "rgba(255, 255, 255, 0.08)";
    ctx.strokeStyle = theme.accentBorder;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(x, y, size, size, Math.round(size * 0.2));
    ctx.fill();
    ctx.stroke();

    const pad = Math.round(size * 0.05);
    const rad = Math.round(size * 0.16);
    const cx = x + size / 2;
    const cy = y + size / 2;

    if (type === "edugenius" && edugeniusLoaded) {
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(x + pad, y + pad, size - pad * 2, size - pad * 2, rad);
      ctx.clip();
      ctx.drawImage(edugeniusImg, x + pad, y + pad, size - pad * 2, size - pad * 2);
      ctx.restore();
    } else if (type === "edugenius") {
      ctx.strokeStyle = "#f7d469";
      ctx.lineWidth = 2.8;
      for (let i = 0; i < 3; i++) {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate((i * Math.PI) / 3);
        ctx.beginPath();
        ctx.ellipse(0, 0, size * 0.34, size * 0.14, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
      ctx.fillStyle = "#f7d469";
      ctx.beginPath();
      ctx.arc(cx, cy, size * 0.06, 0, Math.PI * 2);
      ctx.fill();
    } else if (type === "dev") {
      const grad = ctx.createLinearGradient(x, y, x + size, y + size);
      grad.addColorStop(0, "#0f4c5c");
      grad.addColorStop(1, "#09252d");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.roundRect(x + pad, y + pad, size - pad * 2, size - pad * 2, rad);
      ctx.fill();

      const s = size / 134;
      ctx.strokeStyle = "#2dd4bf";
      ctx.lineWidth = 5 * s;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.beginPath();
      ctx.moveTo(cx - 14 * s, cy - 22 * s);
      ctx.lineTo(cx - 34 * s, cy);
      ctx.lineTo(cx - 14 * s, cy + 22 * s);
      ctx.moveTo(cx + 14 * s, cy - 22 * s);
      ctx.lineTo(cx + 34 * s, cy);
      ctx.lineTo(cx + 14 * s, cy + 22 * s);
      ctx.moveTo(cx + 5 * s, cy - 26 * s);
      ctx.lineTo(cx - 5 * s, cy + 26 * s);
      ctx.stroke();
    } else if (ksLogoLoaded) {
      ctx.fillStyle = "#050507";
      ctx.beginPath();
      ctx.roundRect(x + pad, y + pad, size - pad * 2, size - pad * 2, rad);
      ctx.fill();

      ctx.save();
      ctx.beginPath();
      ctx.roundRect(x + pad + 2, y + pad + 2, size - (pad + 2) * 2, size - (pad + 2) * 2, Math.max(4, rad - 2));
      ctx.clip();
      ctx.drawImage(ksLogoImg, x + pad + 2, y + pad + 2, size - (pad + 2) * 2, size - (pad + 2) * 2);
      ctx.restore();
    } else {
      const grad = ctx.createLinearGradient(x, y, x + size, y + size);
      grad.addColorStop(0, "#3b1d68");
      grad.addColorStop(1, "#180b2e");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.roundRect(x + pad, y + pad, size - pad * 2, size - pad * 2, rad);
      ctx.fill();

      const s = size / 134;
      ctx.strokeStyle = "#e9b872";
      ctx.lineWidth = 3.4 * s;
      ctx.beginPath();
      ctx.arc(cx, cy, 34 * s, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(cx, cy, 16 * s, 34 * s, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(cx - 34 * s, cy);
      ctx.lineTo(cx + 34 * s, cy);
      ctx.stroke();

      ctx.fillStyle = "#c084fc";
      ctx.beginPath();
      ctx.arc(cx + 26 * s, cy - 24 * s, 7 * s, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  };

  const mrEl = document.getElementById("expMobileReadout");
  const mrCompany = document.getElementById("expMrCompany");
  const mrNum = document.getElementById("expMrNum");
  const mrRole = document.getElementById("expMrRole");
  const mrSummary = document.getElementById("expMrSummary");
  const mrTechs = document.getElementById("expMrTechs");

  const syncMobileReadout = (idx) => {
    if (!mrEl) return;
    const exp = experiences[idx] || experiences[0];
    mrEl.style.setProperty("--exp-mr-accent", exp.theme.accent);
    if (mrCompany) mrCompany.textContent = exp.company;
    if (mrNum) mrNum.textContent = `${exp.num} / 03`;
    if (mrRole) mrRole.textContent = exp.role.replace(/\n/g, " ");
    if (mrSummary) mrSummary.textContent = exp.summary;
    if (mrTechs) {
      mrTechs.textContent = "";
      exp.techs.forEach((t) => {
        const pill = document.createElement("span");
        pill.className = "exp-mr-pill";
        pill.textContent = t.label;
        mrTechs.appendChild(pill);
      });
    }
  };

  let activeJobIndex = 0;

  // Paints BOTH the wide Dual-Pane Inner Foldable OLED & the Outer Cover OLED!
  const drawExperienceScreen = (idx) => {
    syncMobileReadout(idx);
    const exp = experiences[idx] || experiences[0];
    const th = exp.theme;

    /* =====================================================================
       A) WIDE DUAL-PANE INNER FOLDABLE DISPLAY (1720 x 1204)
          Left Leaf (x: 0..860) | Center Crease (x: 860) | Right Leaf (x: 860..1720)
       ===================================================================== */
    const W = innerCanvas.width;
    const H = innerCanvas.height;
    const MID = W / 2; // 860px exact vertical fold spine

    const bg = ictx.createLinearGradient(0, 0, W, H);
    bg.addColorStop(0, th.bgTop);
    bg.addColorStop(0.5, th.bgMid);
    bg.addColorStop(1, th.bgBot);
    ictx.fillStyle = bg;
    ictx.fillRect(0, 0, W, H);

    // Ambient OLED glows on left & right leaves
    const g1 = ictx.createRadialGradient(W * 0.22, H * 0.24, 24, W * 0.22, H * 0.24, 540);
    g1.addColorStop(0, th.glow1);
    g1.addColorStop(1, "rgba(0,0,0,0)");
    ictx.fillStyle = g1;
    ictx.fillRect(0, 0, W, H);

    const g2 = ictx.createRadialGradient(W * 0.78, H * 0.74, 24, W * 0.78, H * 0.74, 560);
    g2.addColorStop(0, th.glow2);
    g2.addColorStop(1, "rgba(0,0,0,0)");
    ictx.fillStyle = g2;
    ictx.fillRect(0, 0, W, H);

    // Subtle precision grid
    ictx.strokeStyle = "rgba(255, 255, 255, 0.038)";
    ictx.lineWidth = 1;
    for (let gx = 72; gx < W; gx += 72) {
      ictx.beginPath();
      ictx.moveTo(gx, 0);
      ictx.lineTo(gx, H);
      ictx.stroke();
    }

    // Top Foldable OS Status Bar
    ictx.fillStyle = "rgba(255, 255, 255, 0.90)";
    ictx.font = '600 25px "Cormorant Garamond", Georgia, serif';
    ictx.textAlign = "left";
    ictx.fillText("9:41  ·  KARAN.DEV", 64, 56);

    // Top-right inner punch-hole / Dynamic Island pill on right leaf
    ictx.fillStyle = "rgba(0, 0, 0, 0.72)";
    ictx.beginPath();
    ictx.roundRect(MID - 86, 26, 172, 34, 17);
    ictx.fill();

    ictx.fillStyle = th.accent;
    ictx.font = '700 25px "Cormorant Garamond", Georgia, serif';
    ictx.textAlign = "right";
    ictx.fillText(`EXPERIENCE  ${exp.num} / 03`, W - 64, 56);
    ictx.textAlign = "left";

    // Subtle vertical center fold crease shimmer along X = MID (860)
    const creaseGrad = ictx.createLinearGradient(MID - 16, 0, MID + 16, 0);
    creaseGrad.addColorStop(0, "rgba(0,0,0,0)");
    creaseGrad.addColorStop(0.42, "rgba(0,0,0,0.28)");
    creaseGrad.addColorStop(0.55, "rgba(255,255,255,0.12)");
    creaseGrad.addColorStop(1, "rgba(0,0,0,0)");
    ictx.fillStyle = creaseGrad;
    ictx.fillRect(MID - 16, 76, 32, H - 180);

    // --- LEFT PANE (x: 64 .. 816): Role Identity, Company Emblem & Narrative ---
    ictx.fillStyle = th.accentSoft;
    ictx.strokeStyle = th.accentBorder;
    ictx.lineWidth = 2;
    ictx.beginPath();
    ictx.roundRect(64, 108, 520, 48, 24);
    ictx.fill();
    ictx.stroke();

    ictx.fillStyle = th.accent;
    ictx.font = '600 22px "Cormorant Garamond", Georgia, serif';
    ictx.fillText(exp.tag, 90, 139);

    // Company Logo + Name Lockup
    drawCompanyLogo(ictx, exp.logoType, 64, 198, 128, th);

    ictx.fillStyle = th.accent;
    ictx.font = '700 28px "Cormorant Garamond", Georgia, serif';
    ictx.fillText(exp.company, 218, 248);

    ictx.fillStyle = "rgba(255, 255, 255, 0.74)";
    ictx.font = '500 22px "Cormorant Garamond", Georgia, serif';
    ictx.fillText(exp.period, 218, 286);

    ictx.fillStyle = th.accent;
    ictx.fillRect(218, 306, 88, 4);

    // Bold Editorial Role Title
    ictx.fillStyle = "#ffffff";
    ictx.font = '600 88px "Cormorant Garamond", Georgia, serif';
    exp.role.split("\n").forEach((line, i) => {
      ictx.fillText(line, 64, 456 + i * 96);
    });

    // Summary Card on Lower-Left Leaf
    ictx.fillStyle = th.cardBg;
    ictx.strokeStyle = "rgba(255, 255, 255, 0.15)";
    ictx.lineWidth = 1.8;
    ictx.beginPath();
    ictx.roundRect(64, 628, 744, 242, 26);
    ictx.fill();
    ictx.stroke();

    ictx.fillStyle = th.accent;
    ictx.font = '600 21px "Cormorant Garamond", Georgia, serif';
    ictx.fillText("ROLE OVERVIEW", 96, 674);

    ictx.fillStyle = "rgba(244, 247, 252, 0.92)";
    ictx.font = '400 29px "Cormorant Garamond", Georgia, serif';
    const words = exp.summary.split(" ");
    let lineText = "";
    let sy = 724;
    const maxLeftW = 680;
    words.forEach((w) => {
      const test = lineText + w + " ";
      if (ictx.measureText(test).width > maxLeftW) {
        ictx.fillText(lineText, 96, sy);
        lineText = w + " ";
        sy += 40;
      } else {
        lineText = test;
      }
    });
    if (lineText) ictx.fillText(lineText, 96, sy);

    // Verified Status Badge at bottom of Left Leaf
    ictx.fillStyle = "rgba(255, 255, 255, 0.07)";
    ictx.strokeStyle = th.accentBorder;
    ictx.lineWidth = 1.6;
    ictx.beginPath();
    ictx.roundRect(64, 902, 744, 86, 22);
    ictx.fill();
    ictx.stroke();

    ictx.fillStyle = th.accent;
    ictx.beginPath();
    ictx.arc(106, 945, 8, 0, Math.PI * 2);
    ictx.fill();

    ictx.fillStyle = "#ffffff";
    ictx.font = '600 24px "Cormorant Garamond", Georgia, serif';
    ictx.fillText("KARAN SINGH  ·  JABALPUR, INDIA", 132, 952);

    // --- RIGHT PANE (x: 912 .. 1656): Key Impact Highlights + Colored Tech Stack ---
    const RX = MID + 52; // 912
    const RW = W - RX - 64; // 744

    ictx.fillStyle = th.cardBg;
    ictx.strokeStyle = "rgba(255, 255, 255, 0.16)";
    ictx.lineWidth = 2;
    ictx.beginPath();
    ictx.roundRect(RX, 108, RW, 354, 28);
    ictx.fill();
    ictx.stroke();

    ictx.fillStyle = th.accent;
    ictx.font = '600 23px "Cormorant Garamond", Georgia, serif';
    ictx.fillText("KEY HIGHLIGHTS & IMPACT", RX + 34, 160);

    ictx.font = '400 27px "Cormorant Garamond", Georgia, serif';
    exp.highlights.forEach((item, i) => {
      const hy = 224 + i * 82;
      ictx.fillStyle = th.accentSoft;
      ictx.beginPath();
      ictx.arc(RX + 46, hy - 8, 14, 0, Math.PI * 2);
      ictx.fill();

      ictx.fillStyle = th.accent;
      ictx.beginPath();
      ictx.arc(RX + 46, hy - 8, 5.5, 0, Math.PI * 2);
      ictx.fill();

      // Wrap highlight cleanly if needed
      ictx.fillStyle = "rgba(255, 255, 255, 0.94)";
      const hWords = item.split(" ");
      let hLine = "";
      let hY = hy;
      hWords.forEach((hw) => {
        const test = hLine + hw + " ";
        if (ictx.measureText(test).width > RW - 108) {
          ictx.fillText(hLine, RX + 76, hY - 12);
          hLine = hw + " ";
          hY += 30;
        } else {
          hLine = test;
        }
      });
      if (hLine) ictx.fillText(hLine, RX + 76, hY === hy ? hy : hY - 12);
    });

    // Technology Stack & Colored Symbols Grid (2 cols x 3 rows on Right Leaf for roomy readability!)
    ictx.fillStyle = th.accent;
    ictx.font = '600 23px "Cormorant Garamond", Georgia, serif';
    ictx.fillText("TECHNOLOGIES & TOOLS USED", RX, 516);

    const cols = 2;
    const gapX = 18;
    const gapY = 16;
    const cardW = (RW - gapX) / cols;
    const cardH = 136;

    exp.techs.forEach((tech, i) => {
      const col = i % cols;
      const row = Math.floor(i / cols);
      const tx = RX + col * (cardW + gapX);
      const ty = 546 + row * (cardH + gapY);

      ictx.fillStyle = "rgba(255, 255, 255, 0.075)";
      ictx.strokeStyle = "rgba(255, 255, 255, 0.17)";
      ictx.lineWidth = 1.8;
      ictx.beginPath();
      ictx.roundRect(tx, ty, cardW, cardH, 24);
      ictx.fill();
      ictx.stroke();

      drawTechIcon(ictx, tech.key, tx + 56, ty + cardH / 2, 30, tech.color, tech.accent);

      ictx.fillStyle = "#ffffff";
      ictx.font = '600 28px "Cormorant Garamond", Georgia, serif';
      ictx.textAlign = "left";
      ictx.textBaseline = "middle";
      ictx.fillText(tech.label, tx + 104, ty + cardH / 2 - 10);

      ictx.fillStyle = "rgba(255, 255, 255, 0.56)";
      ictx.font = '500 18px "Cormorant Garamond", Georgia, serif';
      ictx.fillText("PRODUCTION STACK", tx + 104, ty + cardH / 2 + 18);
      ictx.textBaseline = "alphabetic";
    });

    // Bottom Foldable OS Dock Bar spanning across both halves
    const barY = H - 108;
    const barW = 1180;
    const barX = (W - barW) / 2;
    ictx.fillStyle = "rgba(8, 12, 22, 0.68)";
    ictx.strokeStyle = "rgba(255, 255, 255, 0.18)";
    ictx.lineWidth = 1.6;
    ictx.beginPath();
    ictx.roundRect(barX, barY, barW, 64, 32);
    ictx.fill();
    ictx.stroke();

    const tabs = ["01 · EDUGENIUS", "02 · INOCRYPT INFOSOFT", "03 · FREELANCE & OPEN WORLD"];
    const tabW = (barW - 20) / 3;
    tabs.forEach((label, i) => {
      const bx = barX + 10 + i * tabW;
      if (i === idx) {
        ictx.fillStyle = th.accent;
        ictx.beginPath();
        ictx.roundRect(bx, barY + 8, tabW, 48, 24);
        ictx.fill();
        ictx.fillStyle = "#101015";
      } else {
        ictx.fillStyle = "rgba(255, 255, 255, 0.70)";
      }
      ictx.font = '700 21px "Cormorant Garamond", Georgia, serif';
      ictx.textAlign = "center";
      ictx.fillText(label, bx + tabW / 2, barY + 39);
    });
    ictx.textAlign = "left";

    // White iOS home indicator pill at bottom center
    ictx.fillStyle = "rgba(255, 255, 255, 0.45)";
    ictx.beginPath();
    ictx.roundRect(MID - 110, H - 22, 220, 7, 4);
    ictx.fill();

    /* =====================================================================
       B) OUTER COVER SMARTPHONE DISPLAY (720 x 1040)
          Visible when folded shut (unfold = 0) and during 360-deg 3D spins!
       ===================================================================== */
    const OW = outerCanvas.width;
    const OH = outerCanvas.height;

    const obg = octx.createLinearGradient(0, 0, OW, OH);
    obg.addColorStop(0, th.bgTop);
    obg.addColorStop(0.55, th.bgMid);
    obg.addColorStop(1, th.bgBot);
    octx.fillStyle = obg;
    octx.fillRect(0, 0, OW, OH);

    const og = octx.createRadialGradient(OW * 0.5, OH * 0.35, 20, OW * 0.5, OH * 0.35, 420);
    og.addColorStop(0, th.glow1);
    og.addColorStop(1, "rgba(0,0,0,0)");
    octx.fillStyle = og;
    octx.fillRect(0, 0, OW, OH);

    // Dynamic Island on cover screen
    octx.fillStyle = "rgba(0, 0, 0, 0.82)";
    octx.beginPath();
    octx.roundRect(OW / 2 - 84, 30, 168, 36, 18);
    octx.fill();

    // Lockscreen Time & Portfolio Kicker
    octx.fillStyle = "rgba(255, 255, 255, 0.78)";
    octx.font = '600 24px "Cormorant Garamond", Georgia, serif';
    octx.textAlign = "center";
    octx.fillText("KARAN SINGH · EXPERIENCE", OW / 2, 134);

    octx.fillStyle = "#ffffff";
    octx.font = '600 128px "Cormorant Garamond", Georgia, serif';
    octx.fillText("9:41", OW / 2, 266);

    // Center Active Role Widget Card on Cover Screen
    octx.fillStyle = th.cardBg;
    octx.strokeStyle = th.accentBorder;
    octx.lineWidth = 2.2;
    octx.beginPath();
    octx.roundRect(56, 336, OW - 112, 470, 34);
    octx.fill();
    octx.stroke();

    drawCompanyLogo(octx, exp.logoType, OW / 2 - 64, 382, 128, th);

    octx.fillStyle = th.accent;
    octx.font = '700 25px "Cormorant Garamond", Georgia, serif';
    octx.fillText(`${exp.num} / 03  ·  ${exp.company}`, OW / 2, 566);

    octx.fillStyle = "#ffffff";
    octx.font = '600 54px "Cormorant Garamond", Georgia, serif';
    exp.role.split("\n").forEach((line, i) => {
      octx.fillText(line, OW / 2, 646 + i * 62);
    });

    octx.fillStyle = "rgba(255, 255, 255, 0.72)";
    octx.font = '500 21px "Cormorant Garamond", Georgia, serif';
    octx.fillText(exp.period, OW / 2, 766);

    // Bottom Unfold Prompt Pill
    octx.fillStyle = th.accentSoft;
    octx.strokeStyle = th.accentBorder;
    octx.lineWidth = 1.8;
    octx.beginPath();
    octx.roundRect(120, OH - 148, OW - 240, 58, 29);
    octx.fill();
    octx.stroke();

    octx.fillStyle = th.accent;
    octx.font = '700 22px "Cormorant Garamond", Georgia, serif';
    octx.fillText("SCROLL TO UNFOLD", OW / 2, OH - 112);

    octx.fillStyle = "rgba(255, 255, 255, 0.45)";
    octx.beginPath();
    octx.roundRect(OW / 2 - 90, OH - 28, 180, 7, 4);
    octx.fill();
    octx.textAlign = "left";

    innerTex.needsUpdate = true;
    outerTex.needsUpdate = true;
  };

  edugeniusImg.onload = () => {
    edugeniusLoaded = true;
    drawExperienceScreen(activeJobIndex);
  };
  edugeniusImg.src = "assets/logo-edugenius.webp?v=57";

  ksLogoImg.onload = () => {
    ksLogoLoaded = true;
    drawExperienceScreen(activeJobIndex);
  };
  ksLogoImg.src = "assets/ks-logo-mark.webp?v=37";

  drawExperienceScreen(0);

  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => {
      drawExperienceScreen(activeJobIndex);
    });
  }

  // 3. Scene Hierarchy + Ground Contact Shadow + Compressed 3D Smartphone Loader
  const phoneRoot = new THREE.Group();
  scene.add(phoneRoot);

  // Soft studio ground contact shadow floating beneath the 3D smartphone
  const shadowCanvas = document.createElement("canvas");
  shadowCanvas.width = 256;
  shadowCanvas.height = 256;
  const sctx = shadowCanvas.getContext("2d");
  const sg = sctx.createRadialGradient(128, 128, 12, 128, 128, 120);
  sg.addColorStop(0, "rgba(10, 12, 18, 0.42)");
  sg.addColorStop(0.55, "rgba(10, 12, 18, 0.16)");
  sg.addColorStop(1, "rgba(10, 12, 18, 0)");
  sctx.fillStyle = sg;
  sctx.fillRect(0, 0, 256, 256);

  const floorShadow = new THREE.Mesh(
    new THREE.PlaneGeometry(4.8, 1.45),
    new THREE.MeshBasicMaterial({
      map: new THREE.CanvasTexture(shadowCanvas),
      transparent: true,
      depthWrite: false,
    })
  );
  floorShadow.rotation.x = -Math.PI / 2;
  floorShadow.position.set(0, -2.28, 0);
  scene.add(floorShadow);

  // Screen materials with crisp self-illumination & subtle OLED glass clearcoat
  const innerScreenMat = new THREE.MeshPhysicalMaterial({
    map: innerTex,
    emissive: new THREE.Color(0xffffff),
    emissiveMap: innerTex,
    emissiveIntensity: 0.88,
    roughness: 0.14,
    metalness: 0.04,
    clearcoat: 0.55,
    clearcoatRoughness: 0.08,
    envMapIntensity: 0.28,
  });

  const outerScreenMat = new THREE.MeshPhysicalMaterial({
    map: outerTex,
    emissive: new THREE.Color(0xffffff),
    emissiveMap: outerTex,
    emissiveIntensity: 0.85,
    roughness: 0.15,
    metalness: 0.04,
    clearcoat: 0.6,
    clearcoatRoughness: 0.08,
    envMapIntensity: 0.3,
  });

  const MODEL_SCALE = 30.8; // Normalizes 118.3mm height -> ~3.64 world units
  let phoneModel = null;
  let mixer = null;
  let foldAction = null;
  let clipDuration = 2.0;
  let lastAppliedFoldTime = -1;

  const dracoLoader = new DRACOLoader();
  dracoLoader.setDecoderPath("https://cdn.jsdelivr.net/npm/three@0.164.1/examples/jsm/libs/draco/gltf/");
  dracoLoader.preload();

  const gltfLoader = new GLTFLoader();
  gltfLoader.setDRACOLoader(dracoLoader);

  gltfLoader.load(
    "assets/smartphone-fold.glb?v=26",
    (gltf) => {
      phoneModel = gltf.scene;
      phoneModel.scale.setScalar(MODEL_SCALE);

      phoneModel.traverse((obj) => {
        if (!obj.isMesh) return;
        // Prevent bind-pose bounding sphere culling on skinned foldable meshes
        if (obj.isSkinnedMesh) {
          obj.frustumCulled = false;
        }
        const matName = obj.material ? obj.material.name : "";
        if (matName === "C_NS_Screen_Inner" || obj.name === "Front_Screen") {
          obj.material = innerScreenMat;
        } else if (matName === "C_NS_Screen_Outer" || obj.name === "Back_Screen") {
          obj.material = outerScreenMat;
        } else if (obj.material) {
          obj.material.envMapIntensity = 1.25;
        }
      });

      phoneRoot.add(phoneModel);

      if (gltf.animations && gltf.animations.length > 0) {
        const clip = gltf.animations[0];
        clipDuration = clip.duration || 2.0;
        mixer = new THREE.AnimationMixer(phoneModel);
        foldAction = mixer.clipAction(clip);
        foldAction.setLoop(THREE.LoopOnce, 1);
        foldAction.clampWhenFinished = true;
        foldAction.play();
        foldAction.paused = true;
      }

      // Sync initial fold state if page loaded mid-scroll, then evaluate pose & render
      currentUnfold = targetUnfold;
      applyFoldPose(currentUnfold, true);
      renderer.render(scene, camera);
    },
    undefined,
    (err) => {
      console.error("Failed to load compressed 3D smartphone model:", err);
    }
  );

  // Evaluates skeletal fold clip & keeps model dead-centered around (0, 0, 0)
  const applyFoldPose = (unfold01, force = false) => {
    if (!phoneModel) return;
    // In open-close clip: t = 0.0 is 100% OPEN, t = clipDuration (2.0s) is 100% FOLDED SHUT
    const targetTime = clipDuration * (1 - unfold01);
    if (foldAction && mixer && (force || Math.abs(targetTime - lastAppliedFoldTime) > 0.00025)) {
      foldAction.time = targetTime;
      mixer.update(0);
      lastAppliedFoldTime = targetTime;
    }
    // Center compensation: open spans X [-0.0828, +0.0828] (mid=0); folded spans X [0, +0.0828] (mid=+0.0414)
    const centerX = (1 - unfold01) * 0.0414;
    const centerY = 0.05915;
    const centerZ = -0.0012;
    phoneModel.position.set(-centerX * MODEL_SCALE, -centerY * MODEL_SCALE, -centerZ * MODEL_SCALE);
  };

  // 4. Smooth Scroll & Interactive Rotation State
  let targetUnfold = 0;
  let currentUnfold = 0;
  let targetSpinTurns = 0;
  let currentSpinTurns = 0;
  let targetScrollTilt = 0;
  let currentScrollTilt = 0;
  let mouseX = 0;
  let mouseY = 0;
  let smoothMX = 0;
  let smoothMY = 0;
  let isActiveOnScreen = false;
  let animRafId = 0;

  window.addEventListener(
    "pointermove",
    (e) => {
      mouseX = e.clientX / window.innerWidth - 0.5;
      mouseY = e.clientY / window.innerHeight - 0.5;
    },
    { passive: true }
  );

  const resizeRenderer = () => {
    const parent = canvas.parentElement;
    if (!parent) return;
    const w = Math.max(260, parent.clientWidth);
    const h = Math.max(260, parent.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxDpr()));
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  };

  window.addEventListener("resize", resizeRenderer, { passive: true });
  resizeRenderer();

  const clock = new THREE.Clock();

  const stopLoop = () => {
    if (animRafId) {
      cancelAnimationFrame(animRafId);
      animRafId = 0;
    }
  };

  const animate = () => {
    if (!isActiveOnScreen || !phoneModel) {
      animRafId = 0;
      return;
    }

    const dt = Math.min(clock.getDelta(), 0.05);
    const t = clock.elapsedTime;

    const smoothFast = 1 - Math.exp(-7.5 * dt);
    const smoothMed = 1 - Math.exp(-5.8 * dt);
    const smoothMouse = 1 - Math.exp(-4.5 * dt);

    currentUnfold += (targetUnfold - currentUnfold) * smoothFast;
    currentSpinTurns += (targetSpinTurns - currentSpinTurns) * smoothMed;
    currentScrollTilt += (targetScrollTilt - currentScrollTilt) * smoothMed;
    smoothMX += (mouseX - smoothMX) * smoothMouse;
    smoothMY += (mouseY - smoothMY) * smoothMouse;

    // Apply skeletal hinge unfold & keep model centered
    applyFoldPose(currentUnfold);

    // Responsive camera distance so the foldable smartphone fills mobile portrait screens cleanly
    const isPortrait = camera.aspect < 1.0;
    const aspectFit = isPortrait
      ? 1.18 / Math.max(0.62, camera.aspect)
      : camera.aspect < 1.36
        ? 1.36 / Math.max(0.62, camera.aspect)
        : 1;
    camera.position.z = (9.35 - currentUnfold * 1.08) * aspectFit;

    // Dramatic 3D rotation while opening (shows Night Sky cameras + Outer Cover Screen -> Inner Foldable Screen)
    const openingSpin = (1 - currentUnfold) * (Math.PI * 1.08);
    phoneRoot.rotation.y = openingSpin + currentSpinTurns + currentScrollTilt + smoothMX * 0.22;
    phoneRoot.rotation.x = (1 - currentUnfold) * 0.22 + smoothMY * 0.09;
    phoneRoot.rotation.z = (1 - currentUnfold) * -0.08;

    const floatY = Math.sin(t * 1.45) * 0.035;
    phoneRoot.position.y = floatY + 0.06;

    // Subtle breathing shadow underneath (expands horizontally as book-fold opens)
    const shadowScaleX = (0.58 + currentUnfold * 0.46) * (1 - floatY * 0.4);
    const shadowScaleY = 0.88 + currentUnfold * 0.12;
    floorShadow.scale.set(shadowScaleX, shadowScaleY, 1);

    renderer.render(scene, camera);
    animRafId = requestAnimationFrame(animate);
  };

  const startLoop = () => {
    if (!animRafId && isActiveOnScreen && phoneModel) {
      clock.getDelta();
      animRafId = requestAnimationFrame(animate);
    }
  };

  // Public scroll hook called by script.js
  const handleExpUpdate = (unfoldProgress, jobIndex, active, expScrollNorm = 0) => {
    targetUnfold = Math.max(0, Math.min(1, unfoldProgress));
    targetScrollTilt = (expScrollNorm - 0.5) * 0.14;
    const wasActive = isActiveOnScreen;
    isActiveOnScreen = Boolean(active);

    if (typeof jobIndex === "number" && jobIndex !== activeJobIndex && experiences[jobIndex]) {
      const dir = jobIndex > activeJobIndex ? 1 : -1;
      activeJobIndex = jobIndex;
      targetSpinTurns += dir * Math.PI * 2;
      drawExperienceScreen(activeJobIndex);
    }

    if (isActiveOnScreen) {
      if (!wasActive) resizeRenderer();
      startLoop();
    } else {
      stopLoop();
    }
  };

  window.updateExpPhone3D = handleExpUpdate;

  // Replay any state queued by script.js before ES module finished loading
  if (Array.isArray(window.__expPhoneQueue)) {
    handleExpUpdate(...window.__expPhoneQueue);
  }
}
