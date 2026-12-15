/* ==========================================================================
   THREEUI <SylvaLivingWorldScene variant="living-green" /> — CONTROLLER
   - Source revision: SHA-256 fd922291297d (SylvaLivingWorldScene.tsx)
   - Manages iframe ready state, sticky-stage visibility pause/resume (0% GPU off-screen),
     first-entry botanical survey scan pulse, and full-stage pointer forwarding
     (parts the 190k moss blades, emits pollen trail, and startles the butterfly).
   ========================================================================== */
(() => {
  const host = document.getElementById("eduSylvaHost");
  const stage = document.getElementById("educationStage");
  if (!host || !stage) return;

  const VARIANT = "living-green";
  const LABEL = "Interactive procedural moss root world";
  const BACKGROUND = "#4a4d44";

  host.dataset.variant = VARIANT;
  host.dataset.state = "loading";
  host.style.background = BACKGROUND;

  const extraParams = window.__sylvaExtraQuery || "";
  const targetSrc = `assets/sylva/living-green-scene.html?embedded=1&v=30${extraParams}`;
  const iframe = document.createElement("iframe");
  iframe.id = "eduSylvaFrame";
  iframe.className = "sylva-living-world-scene__frame";
  iframe.title = LABEL;
  iframe.loading = "lazy";

  let frameMounted = false;
  let frameReady = false;
  let stageActive = Boolean(window.__forceSylvaActive);
  let docVisible = !document.hidden;

  const ensureMounted = () => {
    if (frameMounted) return;
    frameMounted = true;
    iframe.src = targetSrc;
    host.appendChild(iframe);
  };

  const syncVisibility = () => {
    if (!frameReady || !iframe.contentWindow) return;
    const active = stageActive && docVisible;
    iframe.contentWindow.postMessage(
      { source: "portfolio-sylva", type: "visibility", active },
      "*"
    );
  };

  window.addEventListener("message", (ev) => {
    if (ev.data && ev.data.source === "sylva-ready") {
      frameReady = true;
      host.dataset.state = "ready";
      syncVisibility();
    }
  });

  iframe.addEventListener("load", () => {
    host.dataset.state = "ready";
  });

  if (stageActive) {
    ensureMounted();
  } else {
    window.addEventListener("scroll", ensureMounted, { once: true, passive: true });
    setTimeout(ensureMounted, 1400);
  }

  // Public hook called by script.js sticky scroll timeline (0.41 <= p <= 0.80)
  window.setEduSylvaActive = (active) => {
    const next = Boolean(active);
    if (next) ensureMounted();
    if (next === stageActive) return;
    stageActive = next;
    syncVisibility();
  };

  document.addEventListener("visibilitychange", () => {
    docVisible = !document.hidden;
    syncVisibility();
  });

  // Forward pointer across the entire Education stage (even over plaques) so moss parts,
  // pollen trails rise, and the perched swallowtail butterfly reacts seamlessly!
  window.addEventListener(
    "pointermove",
    (e) => {
      if (!stageActive || !frameReady || !iframe.contentWindow || e.pointerType === "touch") return;
      const r = host.getBoundingClientRect();
      if (r.width <= 0 || r.height <= 0) return;
      const px = (e.clientX / window.innerWidth) * 2 - 1;
      const py = (e.clientY / window.innerHeight) * 2 - 1;
      const nx = ((e.clientX - r.left) / r.width) * 2 - 1;
      const ny = -((e.clientY - r.top) / r.height) * 2 + 1;
      iframe.contentWindow.postMessage(
        { source: "portfolio-sylva", type: "pointer", px, py, nx, ny },
        "*"
      );
    },
    { passive: true }
  );

  window.addEventListener("pointerleave", () => {
    if (!frameReady || !iframe.contentWindow) return;
    iframe.contentWindow.postMessage({ source: "portfolio-sylva", type: "pointerleave" }, "*");
  });
})();
