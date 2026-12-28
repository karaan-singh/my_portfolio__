/* ==========================================================================
   05. SOCIAL LINKS — FANNED PORTRAIT ARC + 3D 180° CARD FLIP ON HOVER
   - Stationary outer .sf-card hit-target prevents any edge-on flip hover jitter
   - Inner .sf-flipper rotates 180° in 3D to reveal real profile + @social_id
   ========================================================================== */
(() => {
  const fan = document.getElementById("sfFan");
  if (!fan) return;

  const cards = Array.from(fan.querySelectorAll(".sf-card"));
  if (!cards.length) return;

  const canHover = window.matchMedia && window.matchMedia("(hover: hover)").matches;
  const subhint = document.querySelector(".sf-subhint");
  const syncSubhint = () => {
    if (!subhint) return;
    subhint.textContent =
      !canHover || window.innerWidth <= 780
        ? "Tap any portrait to flip & reveal my social ID — tap again to open"
        : "Hover any portrait to pop up & flip the card for my social ID";
  };
  syncSubhint();
  window.addEventListener("resize", syncSubhint, { passive: true });
  let activeIdx = -1;

  const setHovered = (idx) => {
    if (idx === activeIdx) return;
    activeIdx = idx;
    const has = idx >= 0;
    fan.classList.toggle("has-hover", has);

    const spreadPx = window.innerWidth > 960 ? 44 : 0;
    cards.forEach((card, i) => {
      const on = i === idx;
      card.classList.toggle("is-hovered", on);
      if (!has || on) {
        card.style.setProperty("--part", "0px");
      } else {
        card.style.setProperty("--part", i < idx ? `${-spreadPx}px` : `${spreadPx}px`);
      }
    });
  };

  cards.forEach((card, idx) => {
    card.addEventListener("pointerenter", (e) => {
      if (e.pointerType === "touch") return;
      setHovered(idx);
    });

    card.addEventListener("pointerleave", (e) => {
      if (e.pointerType === "touch") return;
      if (activeIdx === idx) setHovered(-1);
    });

    card.addEventListener("focus", () => setHovered(idx));
    card.addEventListener("blur", () => {
      if (activeIdx === idx) setHovered(-1);
    });

    // Touch / narrow devices: first tap flips the card to show Social ID & profile; second tap opens the link
    card.addEventListener("click", (e) => {
      if (canHover && window.innerWidth > 960) return;
      if (activeIdx !== idx) {
        e.preventDefault();
        setHovered(idx);
      }
    });
  });

  document.addEventListener(
    "pointerdown",
    (e) => {
      if (activeIdx >= 0 && !e.target.closest(".sf-card")) {
        setHovered(-1);
      }
    },
    { passive: true }
  );
})();
