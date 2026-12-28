(() => {
  const posterStage = document.getElementById("posterStage");
  const lightBeams = document.getElementById("lightBeams");
  const replayBtn = document.getElementById("replayBtn");
  const siteNav = document.getElementById("siteNav");
  const navToggle = document.getElementById("navToggle");
  const navLinksWrap = document.getElementById("navLinks");
  const navLinks = Array.from(document.querySelectorAll(".nav-link"));
  const contactForm = document.getElementById("contactForm");
  const formStatus = document.getElementById("formStatus");

  // 1. Trigger staggered navbar + hero entrance immediately on first paint
  const triggerEntrance = () => {
    document.body.classList.add("nav-ready");
    if (!posterStage) return;
    posterStage.classList.remove("is-loaded");
    void posterStage.offsetWidth;
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        posterStage.classList.add("is-loaded");
      });
    });
  };

  triggerEntrance();

  if (replayBtn) {
    replayBtn.addEventListener("click", triggerEntrance);
  }

  // 2. Native-First Compositor Scrolling + Silky Programmatic Glide (Zero Wheel Hijacking)
  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const maxScrollY = () =>
    Math.max(0, document.documentElement.scrollHeight - window.innerHeight);

  let glideRaf = 0;

  const stopGlide = () => {
    if (glideRaf) {
      cancelAnimationFrame(glideRaf);
      glideRaf = 0;
    }
  };

  window.portfolioScrollTo = (y, opts = {}) => {
    const dest = Math.max(0, Math.min(maxScrollY(), Number(y) || 0));
    stopGlide();
    if (prefersReduced || opts.immediate) {
      window.scrollTo(0, dest);
      return;
    }
    const startY = window.scrollY || 0;
    const delta = dest - startY;
    if (Math.abs(delta) < 1) {
      window.scrollTo(0, dest);
      return;
    }
    const duration = Math.max(460, Math.min(920, Math.abs(delta) * 0.48));
    let startTime = 0;
    const step = (now) => {
      if (!startTime) startTime = now;
      const t = Math.min(1, (now - startTime) / duration);
      const ease = 1 - Math.pow(1 - t, 4);
      window.scrollTo(0, startY + delta * ease);
      if (t < 1) {
        glideRaf = requestAnimationFrame(step);
      } else {
        glideRaf = 0;
      }
    };
    glideRaf = requestAnimationFrame(step);
  };

  window.portfolioScrollBy = (dy, opts = {}) => {
    const delta = Number(dy) || 0;
    if (opts.smooth) {
      window.portfolioScrollTo((window.scrollY || 0) + delta);
      return;
    }
    stopGlide();
    window.scrollBy(0, delta);
  };

  // Cancel any programmatic glide the instant user touches wheel, touch, keys, or scrollbar
  window.addEventListener("wheel", stopGlide, { passive: true });
  window.addEventListener("touchstart", stopGlide, { passive: true });
  window.addEventListener(
    "pointerdown",
    (e) => {
      if (glideRaf && (e.target === document.documentElement || e.target === document.body)) {
        stopGlide();
      }
    },
    { passive: true }
  );
  window.addEventListener("keydown", (e) => {
    const tag = e.target && e.target.tagName;
    if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || (e.target && e.target.isContentEditable)) {
      return;
    }
    if (["ArrowDown", "ArrowUp", "PageDown", "PageUp", "Home", "End", " "].includes(e.key)) {
      stopGlide();
    }
  });

  // Subtle ambient sunlight shift on mouse move (on-demand rAF, 0% idle CPU)
  if (!prefersReduced && lightBeams) {
    let targetX = 0;
    let targetY = 0;
    let currentX = 0;
    let currentY = 0;
    let lightRaf = 0;

    const animateLight = () => {
      currentX += (targetX - currentX) * 0.055;
      currentY += (targetY - currentY) * 0.055;
      lightBeams.style.transform = `translate3d(${currentX.toFixed(2)}px, ${currentY.toFixed(2)}px, 0)`;
      if (Math.abs(targetX - currentX) < 0.03 && Math.abs(targetY - currentY) < 0.03) {
        lightRaf = 0;
        return;
      }
      lightRaf = requestAnimationFrame(animateLight);
    };

    window.addEventListener(
      "pointermove",
      (e) => {
        if ((window.scrollY || 0) > window.innerHeight * 1.6) return;
        const nx = e.clientX / window.innerWidth - 0.5;
        const ny = e.clientY / window.innerHeight - 0.5;
        targetX = nx * 14;
        targetY = ny * 10;
        if (!lightRaf) lightRaf = requestAnimationFrame(animateLight);
      },
      { passive: true }
    );
  }

  // 3. Navbar scroll elevation + subtle reading progress bar
  const navProgressBar = document.getElementById("navProgressBar");
  const updateNavScrolled = () => {
    const sy = window.scrollY || 0;
    if (siteNav) {
      siteNav.classList.toggle("is-scrolled", sy > 24);
    }
    if (navProgressBar) {
      const denom = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const frac = Math.max(0, Math.min(1, sy / denom));
      navProgressBar.style.transform = `scaleX(${frac.toFixed(4)})`;
    }
  };
  window.addEventListener("scroll", updateNavScrolled, { passive: true });
  updateNavScrolled();

  // 4. Mobile navigation drawer toggle
  if (navToggle && navLinksWrap) {
    const closeMenu = () => {
      navToggle.classList.remove("is-open");
      navLinksWrap.classList.remove("is-open");
      navToggle.setAttribute("aria-expanded", "false");
    };

    navToggle.addEventListener("click", () => {
      const open = !navLinksWrap.classList.contains("is-open");
      navToggle.classList.toggle("is-open", open);
      navLinksWrap.classList.toggle("is-open", open);
      navToggle.setAttribute("aria-expanded", String(open));
    });

    navLinks.forEach((link) => {
      link.addEventListener("click", closeMenu);
    });

    document.addEventListener(
      "pointerdown",
      (e) => {
        if (navLinksWrap.classList.contains("is-open") && (!siteNav || !siteNav.contains(e.target))) {
          closeMenu();
        }
      },
      { passive: true }
    );

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && navLinksWrap.classList.contains("is-open")) {
        closeMenu();
      }
    });
  }

  const setActiveNav = (id) => {
    if (id === lastActiveNavId) return;
    lastActiveNavId = id;
    navLinks.forEach((link) => {
      link.classList.toggle("is-active", link.dataset.section === id);
    });
  };
  let lastActiveNavId = "home";

  // 5. UNIFIED HOME -> ABOUT -> EDUCATION SCROLL CHOREOGRAPHY
  //    - 0.00 -> 0.20: Home elements disappear ONE BY ONE
  //    - 0.17 -> 0.27: Full-screen train About stage fades in
  //    - 0.27 -> 0.64: 6 About chapters reveal ONE BY ONE inside the window glass & story panel
  //    - 0.67 -> 0.84: About elements slide out HORIZONTALLY ONE BY ONE slowly
  //    - 0.80 -> 0.96: Education section slides smoothly in HORIZONTALLY from the right
  const journey = document.getElementById("heroAboutJourney");
  const homeExitEls = Array.from(document.querySelectorAll("[data-exit]"));
  const aboutFullscreen = document.getElementById("aboutFullscreen");
  const trainBgFull = document.getElementById("trainBgFull");
  const trainWindowOverlay = document.getElementById("trainWindowOverlay");
  const windowGlassHeader = document.querySelector(".window-glass-header");
  const aboutStoryPanel = document.getElementById("aboutStoryPanel");
  const educationStage = document.getElementById("educationStage");
  const eduBg60 = document.querySelector(".edu-bg-60");
  const eduHeroCopy = document.querySelector(".edu-hero-copy");
  const eduSliderControls = document.querySelector(".edu-slider-controls");
  const edu3dCards = Array.from(document.querySelectorAll(".edu-3d-card"));
  const eduDots = Array.from(document.querySelectorAll(".edu-dot"));
  const eduPrevBtn = document.getElementById("eduPrevBtn");
  const eduNextBtn = document.getElementById("eduNextBtn");
  const eduScrollCue = document.getElementById("eduScrollCue");
  const experienceStage = document.getElementById("experienceStage");
  const expBgSlides = Array.from(document.querySelectorAll(".exp-bg-slide"));
  const expHudPills = Array.from(document.querySelectorAll(".exp-hud-pill"));
  const expFoldStatus = document.getElementById("expFoldStatus");
  const expMobileReadout = document.getElementById("expMobileReadout");
  const expAmbientHalo = document.querySelector(".exp-ambient-halo");
  let expReadoutTimer = 0;
  const storyIndex = document.getElementById("storyIndex");
  const paneCounter = document.getElementById("paneCounter");
  const progressLabel = document.getElementById("trainProgressLabel");
  const glassCards = Array.from(document.querySelectorAll(".glass-card"));
  const storyChapters = Array.from(document.querySelectorAll(".story-chapter"));
  const windowDots = Array.from(document.querySelectorAll(".window-dot"));

  const clamp01 = (v) => Math.max(0, Math.min(1, v));
  const easeOutCubic = (t) => 1 - Math.pow(1 - clamp01(t), 3);
  const smootherstep = (v) => {
    const t = clamp01(v);
    return t * t * t * (t * (t * 6 - 15) + 10);
  };

  // Timeline calibrated with continuous exponentially damped progress:
  //   0.00 -> 0.105 : Home elements exit one by one + gentle depth recede
  //   0.085 -> 0.44 : About train + 6 chapters + smooth depth recede
  //   0.415 -> 0.67 : Education Botanical Aperture Portal + 3D acrylic plaques (1/3 -> 3/3)
  //   0.67 -> 0.745 : Obsidian Aperture Reveal into 03 · Experience (3D Folding Smartphone)
  const cardThresholds = [0.14, 0.18, 0.22, 0.255, 0.29, 0.33];
  const cardExitThresholds = [0.365, 0.38, 0.395, 0.41, 0.425, 0.44];
  const eduCardScrollTargets = [0.51, 0.575, 0.635];
  const expCardThresholds = [0.79, 0.842, 0.892];
  let currentAboutChapter = 0;
  let currentEduCard = 0;
  let currentExpCard = 0;
  let eduShimmerTimer = 0;

  const setEdu3dActive = (activeIdx) => {
    const nextIdx = Math.max(0, Math.min(edu3dCards.length - 1, activeIdx));
    const changed = nextIdx !== currentEduCard;
    currentEduCard = nextIdx;
    edu3dCards.forEach((card, idx) => {
      card.dataset.pos = String(idx - currentEduCard);
      if (changed && idx === currentEduCard) {
        card.classList.remove("is-shimmer");
        void card.offsetWidth;
        card.classList.add("is-shimmer");
      }
    });
    if (changed) {
      window.clearTimeout(eduShimmerTimer);
      eduShimmerTimer = window.setTimeout(() => {
        edu3dCards.forEach((card) => card.classList.remove("is-shimmer"));
      }, 900);
    }
    eduDots.forEach((dot, idx) => {
      dot.classList.toggle("is-active", idx === currentEduCard);
    });
    if (eduScrollCue) {
      eduScrollCue.textContent =
        currentEduCard === edu3dCards.length - 1
          ? "CONTINUING TO EXPERIENCE ↓"
          : "SCROLL TO SLIDE CARDS ↓";
    }
  };

  const scrollToEduCard = (idx) => {
    if (!journey) return;
    const clampedIdx = Math.max(0, Math.min(eduCardScrollTargets.length - 1, idx));
    const navOffset = siteNav ? siteNav.offsetHeight : 56;
    const scrollable = Math.max(1, journey.offsetHeight - (window.innerHeight - navOffset));
    const targetY = journey.offsetTop - navOffset + scrollable * eduCardScrollTargets[clampedIdx];
    window.portfolioScrollTo(targetY);
  };

  const scrollToChapter = (idx) => {
    if (!journey) return;
    const navOffset = siteNav ? siteNav.offsetHeight : 56;
    const scrollable = Math.max(1, journey.offsetHeight - (window.innerHeight - navOffset));
    const targetP = Math.min(0.37, cardThresholds[idx] + 0.012);
    const targetY = journey.offsetTop - navOffset + scrollable * targetP;
    window.portfolioScrollTo(targetY);
  };

  const scrollToExpCard = (idx) => {
    if (!journey) return;
    const clampedIdx = Math.max(0, Math.min(expCardThresholds.length - 1, idx));
    const navOffset = siteNav ? siteNav.offsetHeight : 56;
    const scrollable = Math.max(1, journey.offsetHeight - (window.innerHeight - navOffset));
    const targetY = journey.offsetTop - navOffset + scrollable * (expCardThresholds[clampedIdx] + 0.018);
    window.portfolioScrollTo(targetY);
  };

  let rawJourneyP = 0;
  let effJourneyP = 0;
  let journeyRectBottom = 1;
  let journeyRectTop = 0;
  let journeyNavOffset = 56;
  let journeyRaf = 0;
  let journeyLastTime = 0;
  let lastActiveAboutStep = -1;
  let lastActiveExpIdx = -1;
  let lastEduCardSet = -1;

  const readJourneyScroll = () => {
    if (!journey) return;
    const rect = journey.getBoundingClientRect();
    const navOffset = siteNav ? siteNav.offsetHeight : 56;
    const stageH = Math.max(1, window.innerHeight - navOffset);
    const scrollable = Math.max(1, journey.offsetHeight - stageH);

    journeyRectBottom = rect.bottom;
    journeyRectTop = rect.top;
    journeyNavOffset = navOffset;
    rawJourneyP = clamp01((navOffset - rect.top) / scrollable);
  };

  const renderJourney = (p) => {
    if (!journey || !posterStage || !aboutFullscreen) return;

    // A) Home elements disappear ONE BY ONE (p = 0.008 -> 0.095) + smooth depth recede
    homeExitEls.forEach((el) => {
      const order = Number(el.dataset.exit || 0);
      const threshold = 0.008 + order * 0.009;
      el.classList.toggle("is-exiting", p >= threshold);
    });

    const homeFade = smootherstep((p - 0.082) / 0.056);
    const homeBackdropOpacity = 1 - homeFade;
    posterStage.style.opacity = homeBackdropOpacity.toFixed(3);
    posterStage.style.transform =
      homeFade > 0.001
        ? `translate3d(0, ${(-homeFade * 26).toFixed(2)}px, 0) scale(${(1 - homeFade * 0.068).toFixed(4)})`
        : "";
    posterStage.style.pointerEvents = homeBackdropOpacity <= 0.05 ? "none" : "auto";

    // B) Full-screen About stage unveils via soft cinema shutter (0.082 -> 0.148) & recedes into depth behind Education portal
    const trainIn = smootherstep((p - 0.082) / 0.066);
    const eduIn = smootherstep((p - 0.415) / 0.075);
    const aboutFadeOut = 1 - smootherstep((p - 0.428) / 0.058);

    const aboutOpacity = trainIn * aboutFadeOut;
    aboutFullscreen.style.opacity = aboutOpacity.toFixed(3);
    if (trainIn < 0.999 && p < 0.3) {
      const aInsetY = (1 - trainIn) * 6.5;
      const aRad = (1 - trainIn) * 26;
      aboutFullscreen.style.clipPath = `inset(${aInsetY.toFixed(2)}% 0% ${aInsetY.toFixed(2)}% 0% round ${aRad.toFixed(1)}px)`;
    } else {
      aboutFullscreen.style.clipPath = "none";
    }
    aboutFullscreen.style.transform =
      eduIn > 0.001
        ? `translate3d(0, ${(-eduIn * 18).toFixed(2)}px, 0) scale(${(1 - eduIn * 0.105).toFixed(4)})`
        : trainIn < 0.999
          ? `scale(${(1.035 - trainIn * 0.035).toFixed(4)})`
          : "";
    aboutFullscreen.classList.toggle("is-interactive", trainIn > 0.5 && p < 0.42);

    // C) Horizontal ONE-BY-ONE exit of About elements (p = 0.365 -> 0.45)
    const headerExiting = p >= 0.418;
    const panelExiting = p >= 0.408;
    const frameExiting = p >= 0.432;

    if (trainBgFull) {
      trainBgFull.classList.toggle("is-exiting-h", frameExiting);
      if (!frameExiting) {
        const trainScale = 1.09 - 0.09 * smootherstep((p - 0.082) / 0.12);
        trainBgFull.style.transform = `scale(${trainScale.toFixed(3)})`;
      } else {
        trainBgFull.style.transform = "";
      }
    }

    if (trainWindowOverlay) {
      trainWindowOverlay.classList.toggle("is-visible", p >= 0.13 && p < 0.475);
    }
    if (windowGlassHeader) {
      windowGlassHeader.classList.toggle("is-exiting-h", headerExiting);
    }
    if (aboutStoryPanel) {
      aboutStoryPanel.classList.toggle("is-visible", p >= 0.14);
      aboutStoryPanel.classList.toggle("is-exiting-h", panelExiting);
    }

    // D) Reveal 6 About chapters ONE BY ONE, then exit them horizontally ONE BY ONE
    let activeStep = 0;
    glassCards.forEach((card, idx) => {
      const shown = p >= cardThresholds[idx];
      const exitingH = p >= cardExitThresholds[idx];
      card.classList.toggle("is-shown", shown && !exitingH);
      card.classList.toggle("is-exiting-h", exitingH);
      if (shown) activeStep = idx;
    });

    glassCards.forEach((card, idx) => {
      const exitingH = p >= cardExitThresholds[idx];
      card.classList.toggle("is-current", p >= cardThresholds[0] && idx === activeStep && !exitingH);
    });
    currentAboutChapter = activeStep;

    if (activeStep !== lastActiveAboutStep) {
      lastActiveAboutStep = activeStep;
      storyChapters.forEach((chapter, idx) => {
        chapter.classList.toggle("is-active", idx === activeStep);
      });
      windowDots.forEach((dot, idx) => {
        dot.classList.toggle("is-active", idx === activeStep);
      });
      const stepStr = String(activeStep + 1).padStart(2, "0");
      if (paneCounter) paneCounter.textContent = `${stepStr} / 06`;
      if (storyIndex) storyIndex.textContent = stepStr;
      if (progressLabel) {
        progressLabel.textContent = activeStep === 5 ? "SLIDING TO EDUCATION →" : "SCROLL FOR NEXT CHAPTER ↓";
      }
    }

    // E) EDUCATION opens via Cinematic Botanical Aperture Portal (0.415 -> 0.49), then recedes gently into depth (0.67 -> 0.74)
    const eduOut = smootherstep((p - 0.67) / 0.07);
    const expIn = smootherstep((p - 0.67) / 0.075);

    if (educationStage) {
      if (p <= 0.67) {
        const insetY = (1 - eduIn) * 16;
        const insetX = (1 - eduIn) * 13;
        const rad = (1 - eduIn) * 48;
        const scale = 1.07 - 0.07 * eduIn;
        educationStage.style.clipPath =
          eduIn < 0.999
            ? `inset(${insetY.toFixed(2)}% ${insetX.toFixed(2)}% ${insetY.toFixed(2)}% ${insetX.toFixed(2)}% round ${rad.toFixed(1)}px)`
            : "none";
        educationStage.style.opacity = clamp01(eduIn * 1.45).toFixed(3);
        educationStage.style.transform = `scale(${scale.toFixed(4)})`;
        educationStage.classList.toggle("is-opening", eduIn > 0.02 && eduIn < 0.98);
      } else {
        const scale = 1 - 0.105 * eduOut;
        educationStage.style.clipPath = "none";
        educationStage.style.opacity = (1 - eduOut).toFixed(3);
        educationStage.style.transform = `translate3d(0, ${(-eduOut * 16).toFixed(2)}px, 0) scale(${scale.toFixed(4)})`;
        educationStage.classList.remove("is-opening");
      }
      educationStage.classList.toggle("is-entered", eduIn > 0.52 && eduOut < 0.25);
      educationStage.classList.toggle("is-interactive", eduIn > 0.68 && eduOut < 0.2);
    }

    // Lazy-load 3D smartphone ES module smoothly once past p >= 0.35 (zero Hero initial load impact!)
    if (p >= 0.35 && typeof window.__loadExpPhone3D === "function") {
      window.__loadExpPhone3D();
    }

    // Lazy-mount ThreeUI SylvaLivingWorldScene shortly before Education enters (0% Hero scroll jank, 0% GPU off-screen)
    const eduVisible = p >= 0.34 && p <= 0.76 && journeyRectBottom > 0;
    if (typeof window.setEduSylvaActive === "function") {
      window.setEduSylvaActive(eduVisible);
    }

    // F) Scroll-driven 3D Acrylic Card Slider (0.49 -> 0.66)
    const nextEduCard = p < 0.545 ? 0 : p < 0.605 ? 1 : 2;
    if (nextEduCard !== lastEduCardSet) {
      lastEduCardSet = nextEduCard;
      setEdu3dActive(nextEduCard);
    }

    // H) EXPERIENCE rises cleanly through matching Obsidian Aperture Reveal (0.67 -> 0.745)
    if (experienceStage) {
      const eInsetY = (1 - expIn) * 14;
      const eInsetX = (1 - expIn) * 11;
      const eRad = (1 - expIn) * 44;
      const eScale = 1.065 - 0.065 * expIn;
      experienceStage.style.clipPath =
        expIn < 0.999
          ? `inset(${eInsetY.toFixed(2)}% ${eInsetX.toFixed(2)}% ${eInsetY.toFixed(2)}% ${eInsetX.toFixed(2)}% round ${eRad.toFixed(1)}px)`
          : "none";
      experienceStage.style.opacity = clamp01(expIn * 1.4).toFixed(3);
      experienceStage.style.transform = `scale(${eScale.toFixed(4)})`;
      experienceStage.classList.toggle("is-opening", expIn > 0.02 && expIn < 0.98);
      experienceStage.classList.toggle("is-interactive", expIn > 0.65);
    }
    if (expAmbientHalo) {
      const haloScale = 0.86 + expIn * 0.26;
      expAmbientHalo.style.transform = `scale(${haloScale.toFixed(3)})`;
      expAmbientHalo.style.opacity = (0.35 + expIn * 0.65).toFixed(3);
    }

    // I) THREE.JS 3D FOLDABLE SMARTPHONE
    const phoneFoldP = easeOutCubic(clamp01((p - 0.72) / 0.075));
    let activeExpIdx = 0;
    if (p >= expCardThresholds[2]) {
      activeExpIdx = 2;
    } else if (p >= expCardThresholds[1]) {
      activeExpIdx = 1;
    } else {
      activeExpIdx = 0;
    }
    currentExpCard = activeExpIdx;

    if (activeExpIdx !== lastActiveExpIdx || (phoneFoldP < 0.85 && lastActiveExpIdx !== -2)) {
      expHudPills.forEach((pill, idx) => {
        const active = idx === activeExpIdx;
        pill.classList.toggle("is-active", active);
        pill.setAttribute("aria-selected", String(active));
      });
    }

    // Wipe diffused warm liquid-glass slides LEFT-TO-RIGHT with every 3D phone flip
    expBgSlides.forEach((slide, idx) => {
      const revealed = idx === 0 ? phoneFoldP >= 0.25 : activeExpIdx >= idx;
      slide.classList.toggle("is-revealed", revealed);
    });

    const expScrollNorm = clamp01((p - 0.75) / 0.18);
    if (typeof window.updateExpPhone3D === "function") {
      window.updateExpPhone3D(phoneFoldP, activeExpIdx, p >= 0.66 && journeyRectBottom > 120, expScrollNorm);
    }

    if (expFoldStatus) {
      if (phoneFoldP < 0.85) {
        if (lastActiveExpIdx !== -2) {
          lastActiveExpIdx = -2;
          expFoldStatus.textContent = "ROTATING & UNFOLDING 3D DEVICE →";
        }
      } else if (lastActiveExpIdx !== activeExpIdx) {
        lastActiveExpIdx = activeExpIdx;
        if (expMobileReadout) {
          expMobileReadout.classList.remove("is-swapping");
          void expMobileReadout.offsetWidth;
          expMobileReadout.classList.add("is-swapping");
          window.clearTimeout(expReadoutTimer);
          expReadoutTimer = window.setTimeout(() => expMobileReadout.classList.remove("is-swapping"), 460);
        }
        if (activeExpIdx === 0) {
          expFoldStatus.textContent = "01 / 03 · EDUGENIUS — SCROLL FOR NEXT →";
        } else if (activeExpIdx === 1) {
          expFoldStatus.textContent = "02 / 03 · SOFTWARE DEV — SCROLL FOR NEXT →";
        } else {
          expFoldStatus.textContent = "03 / 03 · FREELANCE & OPEN WORLD — KEEP SCROLLING ↓";
        }
      }
    } else {
      lastActiveExpIdx = activeExpIdx;
    }

    // Update navbar active highlight across Home -> About -> Education -> Experience
    if (journeyRectBottom > window.innerHeight * 0.28 && journeyRectTop <= journeyNavOffset + 40) {
      if (p < 0.105) {
        setActiveNav("home");
      } else if (p < 0.435) {
        setActiveNav("about");
      } else if (p < 0.695) {
        setActiveNav("education");
      } else {
        setActiveNav("experience");
      }
    }
  };

  const stepJourney = (now) => {
    const dt = journeyLastTime ? Math.min(0.05, (now - journeyLastTime) / 1000) : 0.016;
    journeyLastTime = now;

    readJourneyScroll();
    const k = prefersReduced ? 1 : 1 - Math.exp(-14 * dt);
    effJourneyP += (rawJourneyP - effJourneyP) * k;

    const settled = Math.abs(rawJourneyP - effJourneyP) < 0.00012;

    if (settled) {
      effJourneyP = rawJourneyP;
      renderJourney(effJourneyP);
      journeyRaf = 0;
      journeyLastTime = 0;
      return;
    }

    renderJourney(effJourneyP);
    journeyRaf = requestAnimationFrame(stepJourney);
  };

  const onJourneyScroll = () => {
    if (!journeyRaf) {
      journeyLastTime = 0;
      journeyRaf = requestAnimationFrame(stepJourney);
    }
  };

  window.addEventListener("scroll", onJourneyScroll, { passive: true });
  window.addEventListener("resize", () => {
    readJourneyScroll();
    effJourneyP = rawJourneyP;
    renderJourney(effJourneyP);
  }, { passive: true });

  // Initial synchronous paint (zero startup lag)
  readJourneyScroll();
  effJourneyP = rawJourneyP;
  renderJourney(effJourneyP);

  // Clicking About dots, window cards, or mobile prev/next buttons scrolls to that chapter
  const aboutPrevBtn = document.getElementById("aboutPrevBtn");
  const aboutNextBtn = document.getElementById("aboutNextBtn");
  windowDots.forEach((dot, idx) => {
    dot.addEventListener("click", () => scrollToChapter(idx));
  });
  glassCards.forEach((card, idx) => {
    card.addEventListener("click", () => scrollToChapter(idx));
  });
  if (aboutPrevBtn) {
    aboutPrevBtn.addEventListener("click", () => scrollToChapter(Math.max(0, currentAboutChapter - 1)));
  }
  if (aboutNextBtn) {
    aboutNextBtn.addEventListener("click", () =>
      scrollToChapter(Math.min(cardThresholds.length - 1, currentAboutChapter + 1))
    );
  }

  // Clicking 3D Education cards, dots, or prev/next arrows smoothly slides to that card
  edu3dCards.forEach((card, idx) => {
    card.addEventListener("click", () => scrollToEduCard(idx));
  });
  eduDots.forEach((dot, idx) => {
    dot.addEventListener("click", () => scrollToEduCard(idx));
  });
  if (eduPrevBtn) {
    eduPrevBtn.addEventListener("click", () => scrollToEduCard(currentEduCard - 1));
  }
  if (eduNextBtn) {
    eduNextBtn.addEventListener("click", () => scrollToEduCard(currentEduCard + 1));
  }

  // Clicking Experience HUD pills smoothly scrolls to that role & spins the 3D phone
  expHudPills.forEach((pill, idx) => {
    pill.addEventListener("click", () => scrollToExpCard(idx));
  });

  // Mobile horizontal swipe gestures for About chapters, Education plaques & Experience roles
  const bindHorizontalSwipe = (el, onPrev, onNext) => {
    if (!el) return;
    let sx = 0;
    let sy = 0;
    let tracking = false;
    el.addEventListener(
      "touchstart",
      (e) => {
        if (e.touches.length !== 1) return;
        sx = e.touches[0].clientX;
        sy = e.touches[0].clientY;
        tracking = true;
      },
      { passive: true }
    );
    el.addEventListener(
      "touchend",
      (e) => {
        if (!tracking || !e.changedTouches.length) return;
        tracking = false;
        const dx = e.changedTouches[0].clientX - sx;
        const dy = e.changedTouches[0].clientY - sy;
        if (Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(dy) * 1.3) {
          if (dx < 0) onNext();
          else onPrev();
        }
      },
      { passive: true }
    );
  };

  bindHorizontalSwipe(
    aboutStoryPanel,
    () => scrollToChapter(Math.max(0, currentAboutChapter - 1)),
    () => scrollToChapter(Math.min(cardThresholds.length - 1, currentAboutChapter + 1))
  );
  bindHorizontalSwipe(
    document.getElementById("eduCarousel3d"),
    () => scrollToEduCard(Math.max(0, currentEduCard - 1)),
    () => scrollToEduCard(Math.min(edu3dCards.length - 1, currentEduCard + 1))
  );
  bindHorizontalSwipe(
    experienceStage,
    () => scrollToExpCard(Math.max(0, currentExpCard - 1)),
    () => scrollToExpCard(Math.min(expCardThresholds.length - 1, currentExpCard + 1))
  );

  // Unified calibrated smooth scroll for ALL hash links (#home .. #contact + Back to Top)
  const stickyTargets = {
    home: 0,
    about: 0.155,
    education: 0.51,
    experience: 0.805,
  };
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    const rawHref = anchor.getAttribute("href");
    if (!rawHref || rawHref.length < 2) return;
    const hash = rawHref.slice(1);
    anchor.addEventListener("click", (e) => {
      const navOffset = siteNav ? siteNav.offsetHeight : 56;
      if (Object.prototype.hasOwnProperty.call(stickyTargets, hash) && journey) {
        e.preventDefault();
        if (hash === "experience" && typeof window.__loadExpPhone3D === "function") {
          window.__loadExpPhone3D();
        }
        const scrollable = Math.max(1, journey.offsetHeight - (window.innerHeight - navOffset));
        const targetY =
          hash === "home" ? 0 : journey.offsetTop - navOffset + scrollable * stickyTargets[hash];
        window.portfolioScrollTo(targetY);
        return;
      }
      const destEl = document.getElementById(hash);
      if (destEl) {
        e.preventDefault();
        const targetY = destEl.getBoundingClientRect().top + (window.scrollY || 0) - navOffset;
        window.portfolioScrollTo(targetY);
      }
    });
  });

  // 6. Active section scroll-spy for sections below Experience
  const lowerIds = ["tech-stack", "social", "hobbies", "contact"];
  const lowerSections = lowerIds.map((id) => document.getElementById(id)).filter(Boolean);

  if ("IntersectionObserver" in window && lowerSections.length) {
    const spyObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveNav(entry.target.id);
          }
        });
      },
      { rootMargin: "-38% 0px -52% 0px", threshold: 0 }
    );

    lowerSections.forEach((sec) => spyObserver.observe(sec));
  }

  // 7. Scroll-triggered one-by-one reveals for portfolio sections below About
  const scrollRevealEls = document.querySelectorAll(".scroll-reveal");
  if ("IntersectionObserver" in window && scrollRevealEls.length) {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 }
    );

    scrollRevealEls.forEach((el) => revealObserver.observe(el));
  } else {
    scrollRevealEls.forEach((el) => el.classList.add("is-visible"));
  }

  // 8. Contact Studio Interactive Experience (Topics, Counter, Copy Email, IST Clock, Cutout Parallax & Submit)
  const contactSection = document.getElementById("contact");
  const contactCutoutStage = document.getElementById("contactCutoutStage");
  const contactCutoutImg = document.getElementById("contactCutoutImg");
  const contactTopicInput = document.getElementById("contactTopic");
  const contactTopicBtns = Array.from(document.querySelectorAll(".cs-topic-btn"));
  const contactMessageInput = document.getElementById("contactMessage");
  const csCharCount = document.getElementById("csCharCount");
  const csCopyEmailBtn = document.getElementById("csCopyEmailBtn");
  const csLocalTime = document.getElementById("csLocalTime");
  const csSuccessPanel = document.getElementById("csSuccessPanel");
  const csSuccessTopic = document.getElementById("csSuccessTopic");
  const csSuccessTitle = document.getElementById("csSuccessTitle");
  const csMailtoLaunch = document.getElementById("csMailtoLaunch");
  const csResetFormBtn = document.getElementById("csResetFormBtn");

  if (contactTopicBtns.length && contactTopicInput) {
    contactTopicBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        contactTopicBtns.forEach((b) => {
          const active = b === btn;
          b.classList.toggle("is-selected", active);
          b.setAttribute("aria-pressed", String(active));
        });
        contactTopicInput.value = btn.dataset.topic || btn.textContent.trim();
      });
    });
  }

  if (contactMessageInput && csCharCount) {
    const syncCharCount = () => {
      const len = contactMessageInput.value.length;
      csCharCount.textContent = `${len} / 600`;
    };
    contactMessageInput.addEventListener("input", syncCharCount);
    syncCharCount();
  }

  if (csCopyEmailBtn) {
    let copyTimer = 0;
    csCopyEmailBtn.addEventListener("click", () => {
      const emailText = "Ks405703@gmail.com";
      const markCopied = () => {
        csCopyEmailBtn.textContent = "Copied \u2713";
        csCopyEmailBtn.classList.add("is-copied");
        window.clearTimeout(copyTimer);
        copyTimer = window.setTimeout(() => {
          csCopyEmailBtn.textContent = "Copy";
          csCopyEmailBtn.classList.remove("is-copied");
        }, 2200);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(emailText).then(markCopied).catch(() => {
          const ta = document.createElement("textarea");
          ta.value = emailText;
          ta.setAttribute("readonly", "");
          ta.style.position = "fixed";
          ta.style.opacity = "0";
          document.body.appendChild(ta);
          ta.select();
          try { document.execCommand("copy"); } catch (_) {}
          document.body.removeChild(ta);
          markCopied();
        });
      } else {
        markCopied();
      }
    });
  }

  if (csLocalTime) {
    const updateIstTime = () => {
      try {
        const formatted = new Intl.DateTimeFormat("en-IN", {
          timeZone: "Asia/Kolkata",
          hour: "2-digit",
          minute: "2-digit",
          hour12: true,
        }).format(new Date());
        csLocalTime.textContent = `${formatted.toUpperCase()} IST`;
      } catch (_) {
        csLocalTime.textContent = "IST \u00b7 UTC+5:30";
      }
    };
    updateIstTime();
    window.setInterval(updateIstTime, 30000);
  }

  if (
    contactSection &&
    contactCutoutImg &&
    !prefersReduced &&
    window.matchMedia("(hover: hover)").matches
  ) {
    const targetEl = contactCutoutStage || contactSection;
    targetEl.addEventListener(
      "pointermove",
      (e) => {
        const rect = targetEl.getBoundingClientRect();
        const nx = (e.clientX - rect.left) / Math.max(1, rect.width) - 0.5;
        const ny = (e.clientY - rect.top) / Math.max(1, rect.height) - 0.5;
        contactCutoutImg.style.setProperty("--cx", `${(nx * 16).toFixed(2)}px`);
        contactCutoutImg.style.setProperty("--cy", `${(ny * 10).toFixed(2)}px`);
      },
      { passive: true }
    );
    targetEl.addEventListener("pointerleave", () => {
      contactCutoutImg.style.setProperty("--cx", "0px");
      contactCutoutImg.style.setProperty("--cy", "0px");
    });
  }

  if (contactForm && formStatus) {
    contactForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const nameInput = document.getElementById("contactName");
      const emailInput = document.getElementById("contactEmail");
      const subjectInput = document.getElementById("contactSubject");
      const sender = nameInput && nameInput.value.trim() ? nameInput.value.trim() : "Friend";
      const senderEmail = emailInput && emailInput.value.trim() ? emailInput.value.trim() : "";
      const topic = contactTopicInput && contactTopicInput.value ? contactTopicInput.value : "Portfolio Inquiry";
      const customSubj = subjectInput && subjectInput.value.trim() ? subjectInput.value.trim() : topic;
      const bodyMsg = contactMessageInput && contactMessageInput.value.trim() ? contactMessageInput.value.trim() : "";

      const mailSubject = `[${topic}] ${customSubj}`;
      const mailBody = `Hi Karan,\n\n${bodyMsg}\n\n— ${sender}${senderEmail ? ` (${senderEmail})` : ""}`;
      if (csMailtoLaunch) {
        csMailtoLaunch.href = `mailto:Ks405703@gmail.com?subject=${encodeURIComponent(mailSubject)}&body=${encodeURIComponent(mailBody)}`;
      }
      if (csSuccessTopic) {
        csSuccessTopic.textContent = topic.toUpperCase();
      }
      if (csSuccessTitle) {
        csSuccessTitle.textContent = `Message Ready, ${sender}!`;
      }
      if (csSuccessPanel) {
        csSuccessPanel.classList.add("is-open");
        csSuccessPanel.setAttribute("aria-hidden", "false");
      }
      formStatus.textContent = `Thanks, ${sender}! Your inquiry is ready to send.`;
    });
  }

  if (csResetFormBtn && contactForm && csSuccessPanel) {
    csResetFormBtn.addEventListener("click", () => {
      csSuccessPanel.classList.remove("is-open");
      csSuccessPanel.setAttribute("aria-hidden", "true");
      contactForm.reset();
      if (csCharCount) csCharCount.textContent = "0 / 600";
      if (formStatus) formStatus.textContent = "";
      if (contactTopicBtns.length && contactTopicInput) {
        contactTopicBtns.forEach((b, idx) => {
          const active = idx === 0;
          b.classList.toggle("is-selected", active);
          b.setAttribute("aria-pressed", String(active));
        });
        contactTopicInput.value = contactTopicBtns[0].dataset.topic || contactTopicBtns[0].textContent.trim();
      }
    });
  }
})();
