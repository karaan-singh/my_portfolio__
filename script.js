(() => {
  const posterStage = document.getElementById("posterStage") || document.getElementById("home");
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
  if (replayBtn) replayBtn.addEventListener("click", triggerEntrance);

  // 2. Native-First Vertical Scrolling + Silky Programmatic Glide
  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const maxScrollY = () => Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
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
    const duration = Math.max(380, Math.min(760, Math.abs(delta) * 0.36));
    let startTime = 0;
    const step = (now) => {
      if (!startTime) startTime = now;
      const t = Math.min(1, (now - startTime) / duration);
      const ease = 1 - Math.pow(1 - t, 3);
      window.scrollTo(0, startY + delta * ease);
      if (t < 1) glideRaf = requestAnimationFrame(step);
      else glideRaf = 0;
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
    if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || (e.target && e.target.isContentEditable)) return;
    if (["ArrowDown", "ArrowUp", "PageDown", "PageUp", "Home", "End", " "].includes(e.key)) stopGlide();
  });

  // Subtle ambient sunlight shift on mouse move (desktop only, 0% idle CPU)
  if (!prefersReduced && lightBeams && window.matchMedia("(hover: hover)").matches) {
    let targetX = 0, targetY = 0, currentX = 0, currentY = 0, lightRaf = 0;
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
        if ((window.scrollY || 0) > window.innerHeight * 1.4) return;
        targetX = (e.clientX / window.innerWidth - 0.5) * 14;
        targetY = (e.clientY / window.innerHeight - 0.5) * 10;
        if (!lightRaf) lightRaf = requestAnimationFrame(animateLight);
      },
      { passive: true }
    );
  }

  // 3. Navbar scroll elevation + reading progress bar
  const navProgressBar = document.getElementById("navProgressBar");
  const updateNavScrolled = () => {
    const sy = window.scrollY || 0;
    if (siteNav) siteNav.classList.toggle("is-scrolled", sy > 24);
    if (navProgressBar) {
      const denom = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      navProgressBar.style.transform = `scaleX(${Math.max(0, Math.min(1, sy / denom)).toFixed(4)})`;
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
    navLinks.forEach((link) => link.addEventListener("click", closeMenu));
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
      if (e.key === "Escape" && navLinksWrap.classList.contains("is-open")) closeMenu();
    });
  }

  let lastActiveNavId = "home";
  const setActiveNav = (id) => {
    if (id === lastActiveNavId) return;
    lastActiveNavId = id;
    navLinks.forEach((link) => link.classList.toggle("is-active", link.dataset.section === id));
  };

  // 5. Smooth vertical hash links (all 8 sections + Back to Top)
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    const rawHref = anchor.getAttribute("href");
    if (!rawHref || rawHref.length < 2) return;
    const hash = rawHref.slice(1);
    anchor.addEventListener("click", (e) => {
      const navOffset = siteNav ? siteNav.offsetHeight : 56;
      if (hash === "home") {
        e.preventDefault();
        window.portfolioScrollTo(0);
        return;
      }
      if (hash === "experience" && typeof window.__loadExpPhone3D === "function") {
        window.__loadExpPhone3D();
      }
      const destEl = document.getElementById(hash);
      if (destEl) {
        e.preventDefault();
        const targetY = destEl.getBoundingClientRect().top + (window.scrollY || 0) - navOffset;
        window.portfolioScrollTo(targetY);
      }
    });
  });

  // 6. Active section scroll-spy across all 8 vertical sections
  const allIds = ["home", "about", "education", "experience", "tech-stack", "social", "hobbies", "contact"];
  const allSections = allIds.map((id) => document.getElementById(id)).filter(Boolean);
  if ("IntersectionObserver" in window && allSections.length) {
    const spyObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActiveNav(entry.target.id);
        });
      },
      { rootMargin: "-32% 0px -56% 0px", threshold: 0 }
    );
    allSections.forEach((sec) => spyObserver.observe(sec));
  }

  // 7. Education — Lazy-mount SylvaLivingWorldScene when approaching viewport
  const eduSection = document.getElementById("education");
  if (eduSection && "IntersectionObserver" in window) {
    new IntersectionObserver(
      (entries) => {
        const active = entries.some((e) => e.isIntersecting);
        eduSection.classList.toggle("is-entered", active || eduSection.classList.contains("is-entered"));
        eduSection.classList.toggle("is-interactive", active);
        if (typeof window.setEduSylvaActive === "function") {
          window.setEduSylvaActive(active);
        }
      },
      { rootMargin: "320px 0px 320px 0px", threshold: 0 }
    ).observe(eduSection);
  } else if (eduSection) {
    eduSection.classList.add("is-entered", "is-interactive");
  }

  // 8. Experience — Lazy-load 3D Folding Smartphone + Interactive Role Tabs
  const expSection = document.getElementById("experience");
  const expHudPills = Array.from(document.querySelectorAll(".exp-hud-pill"));
  const expBgSlides = Array.from(document.querySelectorAll(".exp-bg-slide"));
  const expFoldStatus = document.getElementById("expFoldStatus");
  let activeExpIdx = 0;
  let expInView = false;
  let expUnfold = 0;
  let expUnfoldRaf = 0;
  let expScrollNorm = 0.5;

  const expLabels = [
    "01 / 03 · EDUGENIUS — AI & ROBOTICS EDUCATOR",
    "02 / 03 · INOCRYPT INFOSOFT — SOFTWARE DEVELOPER",
    "03 / 03 · FREELANCE & OPEN WORLD PROJECTS",
  ];

  const pushExpPhoneState = () => {
    if (typeof window.updateExpPhone3D === "function") {
      window.updateExpPhone3D(expUnfold, activeExpIdx, expInView, expScrollNorm);
    }
  };

  const animateUnfoldTo = (target) => {
    if (expUnfoldRaf) cancelAnimationFrame(expUnfoldRaf);
    const start = expUnfold;
    const t0 = performance.now();
    const dur = prefersReduced ? 1 : 950;
    const tick = (now) => {
      const t = Math.min(1, (now - t0) / dur);
      const ease = 1 - Math.pow(1 - t, 3);
      expUnfold = start + (target - start) * ease;
      pushExpPhoneState();
      if (t < 1) expUnfoldRaf = requestAnimationFrame(tick);
      else expUnfoldRaf = 0;
    };
    expUnfoldRaf = requestAnimationFrame(tick);
  };

  const setActiveExp = (idx) => {
    activeExpIdx = Math.max(0, Math.min(2, idx));
    expHudPills.forEach((pill, i) => {
      const on = i === activeExpIdx;
      pill.classList.toggle("is-active", on);
      pill.setAttribute("aria-selected", String(on));
    });
    expBgSlides.forEach((slide, i) => {
      slide.classList.toggle("is-revealed", activeExpIdx >= i);
    });
    if (expFoldStatus) expFoldStatus.textContent = expLabels[activeExpIdx];
    if (typeof window.__loadExpPhone3D === "function") window.__loadExpPhone3D();
    if (expUnfold < 0.99) animateUnfoldTo(1);
    else pushExpPhoneState();
  };

  expHudPills.forEach((pill, idx) => {
    pill.addEventListener("click", () => setActiveExp(idx));
  });

  // Initialize first background slide cleanly
  expBgSlides.forEach((slide, i) => slide.classList.toggle("is-revealed", i === 0));

  if (expSection) {
    const syncExpTilt = () => {
      if (!expInView) return;
      const r = expSection.getBoundingClientRect();
      const span = Math.max(1, window.innerHeight + r.height);
      expScrollNorm = Math.max(0, Math.min(1, (window.innerHeight - r.top) / span));
      pushExpPhoneState();
    };
    window.addEventListener("scroll", syncExpTilt, { passive: true });

    if ("IntersectionObserver" in window) {
      new IntersectionObserver(
        (entries) => {
          const hit = entries.some((e) => e.isIntersecting);
          expInView = hit;
          expSection.classList.toggle("is-interactive", hit);
          if (hit) {
            if (typeof window.__loadExpPhone3D === "function") window.__loadExpPhone3D();
            if (expUnfold < 1) animateUnfoldTo(1);
            syncExpTilt();
          } else {
            pushExpPhoneState();
          }
        },
        { rootMargin: "320px 0px 320px 0px", threshold: 0 }
      ).observe(expSection);
    } else {
      expInView = true;
      expUnfold = 1;
      if (typeof window.__loadExpPhone3D === "function") window.__loadExpPhone3D();
      pushExpPhoneState();
    }
  }

  // 9. Scroll-triggered one-by-one reveals for vertical sections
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
      { rootMargin: "0px 0px -6% 0px", threshold: 0.06 }
    );
    scrollRevealEls.forEach((el) => revealObserver.observe(el));
  } else {
    scrollRevealEls.forEach((el) => el.classList.add("is-visible"));
  }

  // 10. Contact Studio Interactive Experience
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
      csCharCount.textContent = `${contactMessageInput.value.length} / 600`;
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

  if (contactSection && contactCutoutImg && !prefersReduced && window.matchMedia("(hover: hover)").matches) {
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
      if (csSuccessTopic) csSuccessTopic.textContent = topic.toUpperCase();
      if (csSuccessTitle) csSuccessTitle.textContent = `Message Ready, ${sender}!`;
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
