/* ==========================================================================
   04. TECH STACK — EDITORIAL TECHNOLOGY ATELIER (Zero WebGL / Zero Dependencies)
   - Dual opposing architectural marquee strips (pure GPU CSS animation)
   - Featured interactive Spotlight Plaque with prev/next navigation
   - Category filter pills + precision responsive 52-technology grid
   - Mobile compact view (18 tiles + Show All 52 expand toggle) for fast browsing
   ========================================================================== */
(() => {
  const TECH_STACK = [
    // 1. Core Languages (8)
    { name: "C", slug: "c", cat: "Languages", accent: "#283593", desc: "Low-level systems programming, manual memory control, pointers & foundational execution speed." },
    { name: "C++", slug: "cplusplus", cat: "Languages", accent: "#00599c", desc: "High-performance OOP systems, STL algorithms, embedded robotics firmware & competitive logic." },
    { name: "CSS3", slug: "css3", cat: "Languages", accent: "#1572b6", desc: "Modern responsive grid/flex architecture, fluid motion keyframes, glassmorphism & editorial craft." },
    { name: "JavaScript", slug: "javascript", cat: "Languages", accent: "#b08a00", desc: "ES2024 interactive web engineering, async event loops, DOM choreography & client-side systems." },
    { name: "Java", slug: "java", cat: "Languages", accent: "#c96200", desc: "Strongly typed object-oriented architecture, JVM concurrency, data structures & backend services." },
    { name: "HTML5", slug: "html5", cat: "Languages", accent: "#d44520", desc: "Semantic accessible markup, 2D Canvas graphics, media pipelines & modern browser standards." },
    { name: "Python", slug: "python", cat: "Languages", accent: "#3776ab", desc: "Primary language for AI/ML pipelines, backend APIs, robotics automation & scientific computing." },
    { name: "TypeScript", slug: "typescript", cat: "Languages", accent: "#3178c6", desc: "Type-safe JavaScript at scale with strict interfaces, generics & predictable IDE tooling." },

    // 2. Cloud, Hosting & Infrastructure (8)
    { name: "Firebase", slug: "firebase", cat: "Cloud & Deploy", accent: "#d93b00", desc: "Real-time Firestore sync, user authentication, cloud functions & rapid serverless app backends." },
    { name: "Render", slug: "render", cat: "Cloud & Deploy", accent: "#008f6c", desc: "Unified cloud platform for deploying Python/Node web services, workers & managed Postgres." },
    { name: "AWS", slug: "aws", cat: "Cloud & Deploy", accent: "#d97706", desc: "Scalable cloud compute, S3 object storage, IAM security & production serverless infrastructure." },
    { name: "Cloudflare", slug: "cloudflare", cat: "Cloud & Deploy", accent: "#e06d10", desc: "Global edge CDN, DNS routing, DDoS protection & ultra-low-latency serverless edge Workers." },
    { name: "Netlify", slug: "netlify", cat: "Cloud & Deploy", accent: "#008c80", desc: "Automated Git-driven web deployments, atomic rollbacks, preview links & edge functions." },
    { name: "Vercel", slug: "vercel", cat: "Cloud & Deploy", accent: "#1a1816", desc: "High-speed frontend cloud for Next.js, Fluid Compute serverless routes & global edge caching." },
    { name: "Google Cloud", slug: "googlecloud", cat: "Cloud & Deploy", accent: "#3b78e7", desc: "Cloud Run containers, AI/Vertex services, cloud storage buckets & scalable Google APIs." },
    { name: "Apache", slug: "apache", cat: "Cloud & Deploy", accent: "#b91c1c", desc: "Battle-tested HTTP web server, virtual host routing, reverse proxying & local XAMPP stacks." },

    // 3. Frontend, Full-Stack & Backend Frameworks (12)
    { name: "Bootstrap", slug: "bootstrap", cat: "Web & 3D", accent: "#6f42c1", desc: "Responsive 12-column grid layouts, accessible UI components & rapid prototyping utilities." },
    { name: "Chart.js", slug: "chartjs", cat: "Web & 3D", accent: "#e0486c", desc: "Smooth HTML5 Canvas data visualizations, animated analytics charts & interactive dashboards." },
    { name: "Django", slug: "django", cat: "Backend & APIs", accent: "#0c4b33", desc: "Batteries-included Python web framework with powerful ORM, auth, migrations & admin suite." },
    { name: "FastAPI", slug: "fastapi", cat: "Backend & APIs", accent: "#008276", desc: "High-throughput async Python APIs with Pydantic type validation & auto-generated Swagger docs." },
    { name: "Flask", slug: "flask", cat: "Backend & APIs", accent: "#22201d", desc: "Lightweight Python micro-framework ideal for REST microservices, ML inference & custom web apps." },
    { name: "Jinja", slug: "jinja", cat: "Backend & APIs", accent: "#a31616", desc: "Fast, expressive Python templating engine powering dynamic server-rendered HTML views." },
    { name: "Next.js", slug: "nextjs", cat: "Web & 3D", accent: "#1a1816", desc: "Production React framework featuring App Router, Server Components, SSR & hybrid rendering." },
    { name: "Node.js", slug: "nodejs", cat: "Backend & APIs", accent: "#2b7d2b", desc: "Event-driven V8 JavaScript runtime for scalable REST backends, WebSockets & build tooling." },
    { name: "React", slug: "react", cat: "Web & 3D", accent: "#087ea4", desc: "Component-based declarative UI architecture with hooks, reusable state & smooth composition." },
    { name: "Three.js", slug: "threejs", cat: "Web & 3D", accent: "#262320", desc: "WebGL 3D engine powering custom GLSL shaders, compressed glTF models & spatial web scenes." },
    { name: "Vue.js", slug: "vuejs", cat: "Web & 3D", accent: "#2f9e6b", desc: "Approachable reactive frontend framework with single-file components & clean state bindings." },
    { name: "WordPress", slug: "wordpress", cat: "Web & 3D", accent: "#21759b", desc: "Customizable CMS platform for tailored client themes, plugins & content-driven websites." },

    // 4. Databases (4)
    { name: "Postgres", slug: "postgresql", cat: "Databases", accent: "#336791", desc: "Enterprise open-source ACID relational database with JSONB, indexing & rich SQL capabilities." },
    { name: "MySQL", slug: "mysql", cat: "Databases", accent: "#00758f", desc: "Fast, dependable relational database engine backing dynamic full-stack web applications." },
    { name: "SQLite", slug: "sqlite", cat: "Databases", accent: "#0f72b8", desc: "Self-contained zero-config SQL database engine for embedded apps, IoT & fast local storage." },
    { name: "Supabase", slug: "supabase", cat: "Databases", accent: "#1c9c6b", desc: "Open-source Postgres platform with instant REST/realtime APIs, Row-Level Security & auth." },

    // 5. AI, Machine Learning & Data Science (7)
    { name: "OpenCV", slug: "opencv", cat: "AI & Data", accent: "#5236d1", desc: "Real-time computer vision toolkit for camera pipelines, gesture detection & robotics sight." },
    { name: "Matplotlib", slug: "matplotlib", cat: "AI & Data", accent: "#11557c", desc: "Comprehensive Python plotting library for scientific figures, training curves & distributions." },
    { name: "NumPy", slug: "numpy", cat: "AI & Data", accent: "#0e4f68", desc: "High-speed N-dimensional array computing, broadcasting & linear algebra in Python." },
    { name: "MLflow", slug: "mlflow", cat: "AI & Data", accent: "#0184c9", desc: "Machine learning experiment tracking, metric comparison, reproducible runs & model registry." },
    { name: "Pandas", slug: "pandas", cat: "AI & Data", accent: "#2b166d", desc: "Expressive DataFrame manipulation, data cleaning, feature engineering & CSV/SQL ETL." },
    { name: "scikit-learn", slug: "scikitlearn", cat: "AI & Data", accent: "#d97706", desc: "Core machine learning library for classification, regression, clustering & cross-validation." },
    { name: "TensorFlow", slug: "tensorflow", cat: "AI & Data", accent: "#e06000", desc: "End-to-end deep learning platform for training neural networks & deploying intelligent models." },

    // 6. Design, DevOps, Hardware & Engineering Tools (13)
    { name: "Canva", slug: "canva", cat: "Tools & Hardware", accent: "#009ea6", desc: "Fast visual design suite for workshop decks, educational graphics & clean media assets." },
    { name: "Figma", slug: "figma", cat: "Tools & Hardware", accent: "#e04619", desc: "Collaborative UI/UX design tool for wireframes, interactive prototypes & design tokens." },
    { name: "Git", slug: "git", cat: "Tools & Hardware", accent: "#df482c", desc: "Distributed version control enabling clean feature branches, merges & traceable code history." },
    { name: "GitHub", slug: "github", cat: "Tools & Hardware", accent: "#1a1816", desc: "Collaborative repository platform for open-source code, pull requests & CI/CD workflows." },
    { name: "Selenium", slug: "selenium", cat: "Tools & Hardware", accent: "#359121", desc: "Browser automation framework for end-to-end QA testing & scripted web workflows." },
    { name: "Docker", slug: "docker", cat: "Tools & Hardware", accent: "#1b82d6", desc: "Container engine packaging apps & environments into portable, reproducible deployments." },
    { name: "Notion", slug: "notion", cat: "Tools & Hardware", accent: "#1a1816", desc: "All-in-one workspace for system architecture notes, lesson plans & project roadmaps." },
    { name: "OpenAPI Specification", slug: "openapi", cat: "Backend & APIs", accent: "#568c2c", desc: "Standardized contract-first REST API schemas powering automated clients & interactive docs." },
    { name: "Raspberry Pi", slug: "raspberrypi", cat: "Tools & Hardware", accent: "#b51744", desc: "Single-board Linux computer driving hands-on robotics labs, GPIO sensors & edge AI builds." },
    { name: "Portfolio", slug: "portfolio", cat: "Web & 3D", accent: "#8f6a2e", desc: "Bespoke editorial 3D web storytelling uniting custom shaders, Three.js & responsive UI craft." },
    { name: "Postman", slug: "postman", cat: "Backend & APIs", accent: "#e65c29", desc: "API engineering platform for inspecting REST payloads, auth tokens & automated test suites." },
    { name: "TOR", slug: "tor", cat: "Tools & Hardware", accent: "#6d3b87", desc: "Onion-routed encrypted networking explored for privacy architecture & network security study." },
    { name: "Unity", slug: "unity", cat: "Web & 3D", accent: "#242b33", desc: "Real-time 3D engine for interactive simulations, physics mechanics & spatial environments." },
  ];

  const filterWrap = document.getElementById("techFilterBar");
  const gridWrap = document.getElementById("techGrid");
  const marqueeTop = document.getElementById("techMarqueeTop");
  const marqueeBottom = document.getElementById("techMarqueeBottom");
  const spotlight = document.getElementById("techSpotlight");
  const spotLogo = document.getElementById("techSpotLogo");
  const spotCat = document.getElementById("techSpotCat");
  const spotIdx = document.getElementById("techSpotIdx");
  const spotName = document.getElementById("techSpotName");
  const spotDesc = document.getElementById("techSpotDesc");
  const spotPrev = document.getElementById("techSpotPrev");
  const spotNext = document.getElementById("techSpotNext");
  const expandWrap = document.getElementById("techExpandWrap");
  const expandBtn = document.getElementById("techExpandBtn");

  if (!gridWrap || !filterWrap) return;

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

  const MOBILE_COMPACT_COUNT = 18;
  let activeCategory = "All";
  let activeIdx = 0;
  let isMobileExpanded = false;
  let tileButtons = [];

  const getFilteredIndices = () =>
    activeCategory === "All"
      ? TECH_STACK.map((_, i) => i)
      : TECH_STACK.map((t, i) => (t.cat === activeCategory ? i : -1)).filter((i) => i >= 0);

  const logoPath = (slug) => `assets/tech-logos/${slug}.svg?v=37`;

  const setSpotlight = (globalIdx, pulse = true) => {
    const safeIdx = ((globalIdx % TECH_STACK.length) + TECH_STACK.length) % TECH_STACK.length;
    activeIdx = safeIdx;
    const tech = TECH_STACK[safeIdx];

    if (spotLogo) {
      spotLogo.src = logoPath(tech.slug);
      spotLogo.alt = `${tech.name} logo`;
    }
    if (spotCat) {
      spotCat.textContent = tech.cat;
      spotCat.style.color = tech.accent;
    }
    if (spotIdx) {
      spotIdx.textContent = `${String(safeIdx + 1).padStart(2, "0")} / ${TECH_STACK.length}`;
    }
    if (spotName) spotName.textContent = tech.name;
    if (spotDesc) spotDesc.textContent = tech.desc;
    if (spotlight) {
      spotlight.style.setProperty("--spot-accent", tech.accent);
      if (pulse) {
        spotlight.classList.remove("is-pulsing");
        void spotlight.offsetWidth;
        spotlight.classList.add("is-pulsing");
      }
    }

    tileButtons.forEach((btn) => {
      const idx = Number(btn.dataset.idx);
      const isAct = idx === safeIdx;
      btn.classList.toggle("is-active", isAct);
      btn.setAttribute("aria-pressed", String(isAct));
    });
  };

  const syncExpandState = () => {
    const isMobile = window.innerWidth <= 640;
    const shouldClamp = isMobile && activeCategory === "All" && !isMobileExpanded;
    gridWrap.classList.toggle("is-compact", shouldClamp);
    if (expandWrap && expandBtn) {
      const showBtn = isMobile && activeCategory === "All";
      expandWrap.hidden = !showBtn;
      expandBtn.textContent = isMobileExpanded
        ? "Show Fewer Technologies"
        : `Show All ${TECH_STACK.length} Technologies`;
      expandBtn.setAttribute("aria-expanded", String(isMobileExpanded));
    }
  };

  const renderGrid = () => {
    const indices = getFilteredIndices();
    gridWrap.textContent = "";
    tileButtons = [];

    const frag = document.createDocumentFragment();
    indices.forEach((globalIdx, pos) => {
      const tech = TECH_STACK[globalIdx];
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `tech-tile${globalIdx === activeIdx ? " is-active" : ""}`;
      btn.dataset.idx = String(globalIdx);
      btn.dataset.pos = String(pos);
      btn.style.setProperty("--tile-accent", tech.accent);
      btn.setAttribute("aria-pressed", String(globalIdx === activeIdx));
      btn.setAttribute("aria-label", `${tech.name} — ${tech.cat}`);

      const iconWrap = document.createElement("span");
      iconWrap.className = "tech-tile__icon";
      const img = document.createElement("img");
      img.src = logoPath(tech.slug);
      img.alt = "";
      img.width = 34;
      img.height = 34;
      img.loading = "lazy";
      img.decoding = "async";
      img.draggable = false;
      iconWrap.appendChild(img);

      const label = document.createElement("span");
      label.className = "tech-tile__name";
      label.textContent = tech.name;

      btn.appendChild(iconWrap);
      btn.appendChild(label);
      btn.addEventListener("click", () => {
        setSpotlight(globalIdx, true);
      });

      frag.appendChild(btn);
      tileButtons.push(btn);
    });

    gridWrap.appendChild(frag);
    syncExpandState();
  };

  // Build Dual-Row Opposing Velocity Marquees (each row duplicated once for seamless CSS loop)
  const buildMarqueeRow = (host, items) => {
    if (!host) return;
    const frag = document.createDocumentFragment();
    for (let copy = 0; copy < 2; copy++) {
      items.forEach((globalIdx) => {
        const tech = TECH_STACK[globalIdx];
        const chip = document.createElement("button");
        chip.type = "button";
        chip.className = "tech-chip";
        chip.style.setProperty("--chip-accent", tech.accent);
        if (copy === 1) chip.setAttribute("aria-hidden", "true");
        chip.setAttribute("tabindex", copy === 1 ? "-1" : "0");

        const img = document.createElement("img");
        img.src = logoPath(tech.slug);
        img.alt = "";
        img.width = 20;
        img.height = 20;
        img.loading = "lazy";
        img.decoding = "async";
        img.draggable = false;

        const name = document.createElement("span");
        name.textContent = tech.name;

        chip.appendChild(img);
        chip.appendChild(name);
        chip.addEventListener("click", () => {
          setSpotlight(globalIdx, true);
          if (spotlight) {
            spotlight.scrollIntoView({ behavior: "smooth", block: "nearest" });
          }
        });
        frag.appendChild(chip);
      });
    }
    host.appendChild(frag);
  };

  const mid = Math.ceil(TECH_STACK.length / 2);
  buildMarqueeRow(marqueeTop, TECH_STACK.slice(0, mid).map((_, i) => i));
  buildMarqueeRow(marqueeBottom, TECH_STACK.slice(mid).map((_, i) => i + mid));

  // Build Category Filter Bar
  categories.forEach((cat) => {
    const count = cat === "All" ? TECH_STACK.length : TECH_STACK.filter((t) => t.cat === cat).length;
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `tech-filter-btn${cat === "All" ? " is-active" : ""}`;
    btn.setAttribute("role", "tab");
    btn.setAttribute("aria-selected", String(cat === "All"));
    btn.innerHTML = `${cat}<span>${count}</span>`;
    btn.addEventListener("click", () => {
      activeCategory = cat;
      filterWrap.querySelectorAll(".tech-filter-btn").forEach((b) => {
        const on = b === btn;
        b.classList.toggle("is-active", on);
        b.setAttribute("aria-selected", String(on));
      });
      const pool = getFilteredIndices();
      if (!pool.includes(activeIdx) && pool.length) {
        activeIdx = pool[0];
      }
      renderGrid();
      setSpotlight(activeIdx, true);
    });
    filterWrap.appendChild(btn);
  });

  // Spotlight Prev / Next step through the active category pool
  const stepSpotlight = (dir) => {
    const pool = getFilteredIndices();
    if (!pool.length) return;
    const pos = Math.max(0, pool.indexOf(activeIdx));
    const nextIdx = pool[(pos + dir + pool.length) % pool.length];
    setSpotlight(nextIdx, true);
  };
  if (spotPrev) spotPrev.addEventListener("click", () => stepSpotlight(-1));
  if (spotNext) spotNext.addEventListener("click", () => stepSpotlight(1));

  if (expandBtn) {
    expandBtn.addEventListener("click", () => {
      isMobileExpanded = !isMobileExpanded;
      syncExpandState();
    });
  }

  window.addEventListener("resize", syncExpandState, { passive: true });

  // Initial render (default to Python or C — pick Python idx 6 for iconic instant impact!)
  renderGrid();
  setSpotlight(6, false);
})();
