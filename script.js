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

  // 2. Portfolio-wide Inertial Smooth Scrolling (Wheel + Programmatic Anchor Glide, 0% Idle CPU)
  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const maxScrollY = () =>
    Math.max(0, document.documentElement.scrollHeight - window.innerHeight);

  let currentScrollY = window.scrollY || 0;
  let targetScrollY = currentScrollY;
  let lastWrittenY = currentScrollY;
  let lastWheelTs = 0;
  let smoothLambda = 9.2;
  let scrollRaf = 0;
  let scrollLastTime = 0;
  let isWritingScroll = false;

  const stopScrollLoop = () => {
    if (scrollRaf) {
      cancelAnimationFrame(scrollRaf);
      scrollRaf = 0;
    }
    scrollLastTime = 0;
  };

  const stepSmoothScroll = (now) => {
    const dt = scrollLastTime ? Math.min(0.05, (now - scrollLastTime) / 1000) : 0.016;
    scrollLastTime = now;

    const maxY = maxScrollY();
    if (targetScrollY > maxY) targetScrollY = maxY;

    const diff = targetScrollY - currentScrollY;
    if (Math.abs(diff) < 0.4) {
      currentScrollY = targetScrollY;
      lastWrittenY = Math.round(currentScrollY);
      isWritingScroll = true;
      window.scrollTo(0, lastWrittenY);
      isWritingScroll = false;
      stopScrollLoop();
      return;
    }

    const alpha = 1 - Math.exp(-smoothLambda * dt);
    currentScrollY += diff * alpha;
    lastWrittenY = currentScrollY;
    isWritingScroll = true;
    window.scrollTo(0, currentScrollY);
    isWritingScroll = false;
    scrollRaf = requestAnimationFrame(stepSmoothScroll);
  };

  const startScrollLoop = () => {
    if (!scrollRaf) {
      scrollLastTime = 0;
      scrollRaf = requestAnimationFrame(stepSmoothScroll);
    }
  };

  const canInnerElementScroll = (startEl, deltaY) => {
    let el = startEl instanceof Element ? startEl : null;
    while (el && el !== document.body && el !== document.documentElement) {
      if (el.tagName === "TEXTAREA" || el.tagName === "SELECT") {
        const canUp = deltaY < 0 && el.scrollTop > 0;
        const canDown = deltaY > 0 && el.scrollTop + el.clientHeight < el.scrollHeight - 1;
        if (canUp || canDown) return true;
      } else {
        const style = window.getComputedStyle(el);
        const oy = style.overflowY;
        if ((oy === "auto" || oy === "scroll") && el.scrollHeight > el.clientHeight + 2) {
          const canUp = deltaY < 0 && el.scrollTop > 0;
          const canDown = deltaY > 0 && el.scrollTop + el.clientHeight < el.scrollHeight - 1;
          if (canUp || canDown) return true;
        }
      }
      el = el.parentElement;
    }
    return false;
  };

  window.portfolioScrollTo = (y, opts = {}) => {
    const dest = Math.max(0, Math.min(maxScrollY(), Number(y) || 0));
    if (prefersReduced || opts.immediate) {
      stopScrollLoop();
      currentScrollY = dest;
      targetScrollY = dest;
      isWritingScroll = true;
      window.scrollTo(0, dest);
      isWritingScroll = false;
      return;
    }
    if (!scrollRaf) {
      currentScrollY = window.scrollY || 0;
    }
    smoothLambda = 9.2;
    targetScrollY = dest;
    startScrollLoop();
  };

  window.portfolioScrollBy = (dy, opts = {}) => {
    const base = scrollRaf ? targetScrollY : window.scrollY || 0;
    window.portfolioScrollTo(base + (Number(dy) || 0), opts);
  };

  if (!prefersReduced) {
    document.documentElement.classList.add("has-smooth-scroll");

    window.addEventListener(
      "wheel",
      (e) => {
        if (e.defaultPrevented || e.ctrlKey || e.metaKey) return;
        if (Math.abs(e.deltaX) > Math.abs(e.deltaY) && Math.abs(e.deltaY) < 2) return;
        if (canInnerElementScroll(e.target, e.deltaY)) return;

        let dy = e.deltaY;
        const isTrackpad = e.deltaMode === 0 && Math.abs(dy) < 42;
        smoothLambda = isTrackpad ? 15.5 : 9.2;
        if (e.deltaMode === 1) dy *= 38;
        else if (e.deltaMode === 2) dy *= window.innerHeight * 0.85;
        dy = Math.max(-420, Math.min(420, dy));

        if (!scrollRaf) {
          currentScrollY = window.scrollY || 0;
          targetScrollY = currentScrollY;
        }
        lastWheelTs = performance.now();
        targetScrollY = Math.max(0, Math.min(maxScrollY(), targetScrollY + dy));
        e.preventDefault();
        startScrollLoop();
      },
      { passive: false }
    );

    window.addEventListener(
      "scroll",
      () => {
        if (!isWritingScroll) {
          const actualY = window.scrollY || 0;
          if (!scrollRaf) {
            currentScrollY = actualY;
            targetScrollY = actualY;
            lastWrittenY = actualY;
          } else if (
            Math.abs(actualY - lastWrittenY) > 18 &&
            performance.now() - lastWheelTs > 140
          ) {
            // Native scrollbar thumb drag or browser jump: yield cleanly to user
            stopScrollLoop();
            currentScrollY = actualY;
            targetScrollY = actualY;
            lastWrittenY = actualY;
          }
        }
      },
      { passive: true }
    );

    window.addEventListener(
      "touchstart",
      () => {
        if (scrollRaf) {
          stopScrollLoop();
          currentScrollY = window.scrollY || 0;
          targetScrollY = currentScrollY;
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
        stopScrollLoop();
        currentScrollY = window.scrollY || 0;
        targetScrollY = currentScrollY;
      }
    });
  }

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

  // 3. Navbar scroll elevation
  const updateNavScrolled = () => {
    if (!siteNav) return;
    siteNav.classList.toggle("is-scrolled", window.scrollY > 24);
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
    navLinks.forEach((link) => {
      link.classList.toggle("is-active", link.dataset.section === id);
    });
  };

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
  const techStackSection = document.getElementById("tech-stack");
  const expBgSlides = Array.from(document.querySelectorAll(".exp-bg-slide"));
  const expHudPills = Array.from(document.querySelectorAll(".exp-hud-pill"));
  const expFoldStatus = document.getElementById("expFoldStatus");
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

  // Timeline calibrated for 1140vh with continuous exponentially damped progress:
  //   0.00 -> 0.105 : Home elements exit one by one + gentle depth recede
  //   0.085 -> 0.46 : About train + 6 chapters + smooth depth/horizontal glide out
  //   0.422 -> 0.68 : Education S-curve slide-in + 3D acrylic plaques (1/3 -> 3/3)
  //   0.682 -> 0.75 : Education glides out left-to-right + Experience glides in left-to-right
  //   0.72  -> 0.99 : 3D Folding Smartphone unfolds & spins across 3 roles + wipes left-to-right into Tech Stack
  const cardThresholds = [0.14, 0.18, 0.22, 0.255, 0.29, 0.33];
  const cardExitThresholds = [0.365, 0.38, 0.395, 0.41, 0.425, 0.44];
  const eduCardScrollTargets = [0.505, 0.56, 0.61];
  const eduCardExitThresholds = [0.655, 0.668, 0.68];
  const expCardThresholds = [0.79, 0.842, 0.892];
  let currentAboutChapter = 0;
  let currentEduCard = 0;
  let currentExpCard = 0;

  const setEdu3dActive = (activeIdx) => {
    currentEduCard = Math.max(0, Math.min(edu3dCards.length - 1, activeIdx));
    edu3dCards.forEach((card, idx) => {
      card.dataset.pos = String(idx - currentEduCard);
    });
    eduDots.forEach((dot, idx) => {
      dot.classList.toggle("is-active", idx === currentEduCard);
    });
    if (eduScrollCue) {
      eduScrollCue.textContent =
        currentEduCard === edu3dCards.length - 1
          ? "GLIDING TO EXPERIENCE →"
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
  let rawWipeP = 0;
  let effWipeP = 0;
  let journeyRectBottom = 1;
  let journeyRectTop = 0;
  let journeyNavOffset = 56;
  let journeyRaf = 0;
  let journeyLastTime = 0;

  const readJourneyScroll = () => {
    if (!journey) return;
    const rect = journey.getBoundingClientRect();
    const navOffset = siteNav ? siteNav.offsetHeight : 56;
    const stageH = Math.max(1, window.innerHeight - navOffset);
    const scrollable = Math.max(1, journey.offsetHeight - stageH);
    const remainingPx = rect.bottom - window.innerHeight;

    journeyRectBottom = rect.bottom;
    journeyRectTop = rect.top;
    journeyNavOffset = navOffset;
    rawJourneyP = clamp01((navOffset - rect.top) / scrollable);
    rawWipeP = clamp01(1 - remainingPx / stageH);
  };

  const renderJourney = (p, nextWipeRaw) => {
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
        ? `translate3d(0, ${(-homeFade * 16).toFixed(2)}px, 0) scale(${(1 - homeFade * 0.032).toFixed(4)})`
        : "";
    posterStage.style.pointerEvents = homeBackdropOpacity <= 0.05 ? "none" : "auto";

    // B) Full-screen About stage fades in smoothly (0.082 -> 0.145) & recedes gently as Education glides in
    const trainIn = smootherstep((p - 0.082) / 0.062);
    const eduSlideIn = smootherstep((p - 0.422) / 0.068);
    const aboutFadeOut = 1 - smootherstep((p - 0.434) / 0.058);

    const aboutOpacity = trainIn * aboutFadeOut;
    aboutFullscreen.style.opacity = aboutOpacity.toFixed(3);
    aboutFullscreen.style.transform =
      eduSlideIn > 0.001
        ? `translate3d(${(-eduSlideIn * 11).toFixed(2)}%, 0, 0) scale(${(1 - eduSlideIn * 0.032).toFixed(4)})`
        : "";
    aboutFullscreen.classList.toggle("is-interactive", trainIn > 0.5 && p < 0.425);

    // C) Horizontal ONE-BY-ONE exit of About elements (p = 0.365 -> 0.45)
    const headerExiting = p >= 0.418;
    const panelExiting = p >= 0.408;
    const frameExiting = p >= 0.432;

    if (trainBgFull) {
      trainBgFull.classList.toggle("is-exiting-h", frameExiting);
      if (!frameExiting) {
        const trainScale = 1.055 - 0.055 * smootherstep((p - 0.085) / 0.11);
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

    // E) EDUCATION glides in on S-curve (0.422 -> 0.49), then glides out LEFT-TO-RIGHT (0.682 -> 0.75)
    const expSlideIn = smootherstep((p - 0.682) / 0.068);
    if (educationStage) {
      if (p <= 0.682) {
        const eduX = (1 - eduSlideIn) * 102;
        educationStage.style.transform = `translate3d(${eduX.toFixed(2)}%, 0, 0)`;
      } else {
        const eduOutX = expSlideIn * 102;
        const eduOutScale = 1 - expSlideIn * 0.026;
        educationStage.style.transform = `translate3d(${eduOutX.toFixed(2)}%, 0, 0) scale(${eduOutScale.toFixed(4)})`;
      }
      educationStage.classList.toggle("is-interactive", eduSlideIn > 0.7 && p < 0.675);
    }

    // Active lifecycle for ThreeUI SylvaLivingWorldScene in Education (0% GPU when off-screen!)
    const eduVisible = p >= 0.39 && p <= 0.76 && journeyRectBottom > 0;
    if (typeof window.setEduSylvaActive === "function") {
      window.setEduSylvaActive(eduVisible);
    }

    // F) Scroll-driven 3D Acrylic Card Slider (0.485 -> 0.635)
    if (p < 0.535) {
      setEdu3dActive(0);
    } else if (p < 0.585) {
      setEdu3dActive(1);
    } else {
      setEdu3dActive(2);
    }

    // G) EDUCATION elements glide LEFT-TO-RIGHT ONE BY ONE (0.638 -> 0.695)
    if (eduHeroCopy) eduHeroCopy.classList.toggle("is-exiting-left", p >= 0.638);
    if (eduSliderControls) eduSliderControls.classList.toggle("is-exiting-left", p >= 0.648);
    if (eduScrollCue) eduScrollCue.classList.toggle("is-exiting-left", p >= 0.648);
    edu3dCards.forEach((card, idx) => {
      card.classList.toggle("is-exiting-left", p >= eduCardExitThresholds[idx]);
    });
    if (eduBg60) eduBg60.classList.toggle("is-exiting-left", p >= 0.688);

    // H) EXPERIENCE glides in LEFT-TO-RIGHT (0.682 -> 0.75), then wipes LEFT-TO-RIGHT into 04 · Tech Stack
    const nextWipeEase = smootherstep(nextWipeRaw);

    if (experienceStage) {
      const enterX = -(1 - expSlideIn) * 102;
      const exitX = nextWipeEase * 102;
      const netX = enterX + exitX;
      experienceStage.style.transform = `translate3d(${netX.toFixed(2)}%, 0, 0)`;
      experienceStage.classList.toggle("is-interactive", expSlideIn > 0.7 && nextWipeRaw < 0.35);
    }

    if (techStackSection) {
      if (nextWipeRaw > 0.001 && nextWipeRaw < 0.999) {
        const techInX = -(1 - nextWipeEase) * 14;
        const techScale = 0.986 + 0.014 * nextWipeEase;
        techStackSection.style.transform = `translate3d(${techInX.toFixed(2)}%, 0, 0) scale(${techScale.toFixed(4)})`;
      } else {
        techStackSection.style.transform = "";
      }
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

    expHudPills.forEach((pill, idx) => {
      const active = idx === activeExpIdx;
      pill.classList.toggle("is-active", active);
      pill.setAttribute("aria-selected", String(active));
    });
    currentExpCard = activeExpIdx;

    // Wipe diffused liquid-glass color slides LEFT-TO-RIGHT with every 3D phone flip
    expBgSlides.forEach((slide, idx) => {
      const revealed = idx === 0 ? phoneFoldP >= 0.25 : activeExpIdx >= idx;
      slide.classList.toggle("is-revealed", revealed);
    });

    const expScrollNorm = clamp01((p - 0.75) / 0.18);
    if (typeof window.updateExpPhone3D === "function") {
      window.updateExpPhone3D(phoneFoldP, activeExpIdx, p >= 0.66 && nextWipeRaw < 0.98, expScrollNorm);
    }

    if (expFoldStatus) {
      if (phoneFoldP < 0.85) {
        expFoldStatus.textContent = "ROTATING & UNFOLDING 3D DEVICE →";
      } else if (activeExpIdx === 0) {
        expFoldStatus.textContent = "01 / 03 · EDUGENIUS — SCROLL FOR NEXT →";
      } else if (activeExpIdx === 1) {
        expFoldStatus.textContent = "02 / 03 · SOFTWARE DEV — SCROLL FOR NEXT →";
      } else {
        expFoldStatus.textContent = "03 / 03 · FREELANCE & OPEN WORLD — SLIDE TO TECH STACK →";
      }
    }

    // Update navbar active highlight across Home -> About -> Education -> Experience -> Tech Stack
    if (journeyRectBottom > window.innerHeight * 0.15 && journeyRectTop <= journeyNavOffset + 40) {
      if (p < 0.105) {
        setActiveNav("home");
      } else if (p < 0.435) {
        setActiveNav("about");
      } else if (p < 0.695) {
        setActiveNav("education");
      } else if (nextWipeRaw < 0.55) {
        setActiveNav("experience");
      } else {
        setActiveNav("tech-stack");
      }
    }
  };

  const stepJourney = (now) => {
    const dt = journeyLastTime ? Math.min(0.05, (now - journeyLastTime) / 1000) : 0.016;
    journeyLastTime = now;

    readJourneyScroll();
    const k = prefersReduced ? 1 : 1 - Math.exp(-11.5 * dt);
    effJourneyP += (rawJourneyP - effJourneyP) * k;
    effWipeP += (rawWipeP - effWipeP) * k;

    const settled =
      Math.abs(rawJourneyP - effJourneyP) < 0.00012 &&
      Math.abs(rawWipeP - effWipeP) < 0.00012;

    if (settled) {
      effJourneyP = rawJourneyP;
      effWipeP = rawWipeP;
      renderJourney(effJourneyP, effWipeP);
      journeyRaf = 0;
      journeyLastTime = 0;
      return;
    }

    renderJourney(effJourneyP, effWipeP);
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
    effWipeP = rawWipeP;
    renderJourney(effJourneyP, effWipeP);
  }, { passive: true });

  // Initial synchronous paint (zero startup lag)
  readJourneyScroll();
  effJourneyP = rawJourneyP;
  effWipeP = rawWipeP;
  renderJourney(effJourneyP, effWipeP);

  // Clicking About dots or window cards scrolls to that chapter
  windowDots.forEach((dot, idx) => {
    dot.addEventListener("click", () => scrollToChapter(idx));
  });
  glassCards.forEach((card, idx) => {
    card.addEventListener("click", () => scrollToChapter(idx));
  });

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
    "tech-stack": 1.0,
  };
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    const rawHref = anchor.getAttribute("href");
    if (!rawHref || rawHref.length < 2) return;
    const hash = rawHref.slice(1);
    anchor.addEventListener("click", (e) => {
      const navOffset = siteNav ? siteNav.offsetHeight : 56;
      if (Object.prototype.hasOwnProperty.call(stickyTargets, hash) && journey) {
        e.preventDefault();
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
