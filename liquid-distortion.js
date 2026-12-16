/* ==========================================================================
   LIQUID DISTORTION — water-like ripples + drag when the cursor moves over
   the Home strips, the About train photo and the Education backdrop.

   Each <img> gets a WebGL canvas laid exactly on top of it (it copies the
   image's classes, so every existing reveal / scale / drift animation keeps
   working). While the cursor moves we spawn expanding ripple rings and a soft
   "drag" that follows the pointer; when things settle the canvas shows the
   untouched photo and the render loop stops, so it costs nothing when idle.
   ========================================================================== */
(() => {
  "use strict";

  if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  if (window.matchMedia && !window.matchMedia("(hover: hover)").matches) return;

  const TARGETS = [".strip-img", ".train-photo-full", ".train-photo-foreground"];
  const MAX_RIPPLES = 12;

  const VERT = `
    attribute vec2 aPos;
    varying vec2 vUv;
    void main() {
      vUv = vec2(aPos.x * 0.5 + 0.5, 0.5 - aPos.y * 0.5); // y-down uv
      gl_Position = vec4(aPos, 0.0, 1.0);
    }`;

  const FRAG = `
    #ifdef GL_FRAGMENT_PRECISION_HIGH
    precision highp float;
    #else
    precision mediump float;
    #endif
    varying vec2 vUv;
    uniform sampler2D uTex;
    uniform float uAspect;
    uniform vec4 uRip[${MAX_RIPPLES}];   // x, y, age(s), amplitude
    uniform vec2 uPos;                   // lagging cursor
    uniform vec2 uLag;                   // target - lagging cursor
    void main() {
      vec2 uv = vUv;
      vec2 disp = vec2(0.0);
      float shade = 0.0;

      for (int i = 0; i < ${MAX_RIPPLES}; i++) {
        vec4 r = uRip[i];
        if (r.w > 0.002) {
          vec2 d = uv - r.xy;
          d.x *= uAspect;
          float dist = length(d);
          float radius = r.z * 0.5;
          float band = 0.07 + r.z * 0.07;
          float x = (dist - radius) / band;
          float env = exp(-x * x);
          float wave = cos(x * 3.4) * env * r.w;
          vec2 dir = d / max(dist, 0.0001);
          dir.x /= uAspect;
          disp += dir * wave * 0.017;
          shade += wave;
        }
      }

      // liquid drag: the picture flows along with the cursor
      vec2 dm = uv - uPos;
      dm.x *= uAspect;
      float fall = exp(-dot(dm, dm) * 30.0);
      disp -= uLag * fall * 0.5;

      // keep the very edge of the picture still so nothing streaks
      float edge = smoothstep(0.0, 0.05, min(min(uv.x, 1.0 - uv.x), min(uv.y, 1.0 - uv.y)));
      disp *= edge;

      float ca = 0.12; // faint chromatic split along the flow
      vec4 g = texture2D(uTex, clamp(uv + disp, 0.0, 1.0));
      float rr = texture2D(uTex, clamp(uv + disp * (1.0 + ca), 0.0, 1.0)).r;
      float bb = texture2D(uTex, clamp(uv + disp * (1.0 - ca), 0.0, 1.0)).b;
      vec3 col = vec3(rr, g.g, bb) + shade * 0.03;
      gl_FragColor = vec4(col, g.a);
    }`;

  const instances = [];

  // ---------- helpers ----------
  const compile = (gl, type, src) => {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
      console.warn("[liquid] shader error:", gl.getShaderInfoLog(s));
      return null;
    }
    return s;
  };

  const effectiveOpacity = (el) => {
    let o = 1;
    while (el && el.nodeType === 1) {
      o *= parseFloat(getComputedStyle(el).opacity);
      if (o < 0.02) return 0;
      el = el.parentElement;
    }
    return o;
  };

  const parsePos = (v) => {
    if (!v) return 0.5;
    if (v.endsWith("%")) return Math.max(0, Math.min(1, parseFloat(v) / 100));
    if (v === "left" || v === "top") return 0;
    if (v === "right" || v === "bottom") return 1;
    return 0.5;
  };

  // ---------- one liquid canvas per image ----------
  const create = (img) => {
    const canvas = document.createElement("canvas");
    canvas.className = img.className; // inherit reveal / scale / drift animations
    canvas.dataset.liquid = "1";
    canvas.style.cssText =
      "position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none;";
    if (img.alt) {
      canvas.setAttribute("role", "img");
      canvas.setAttribute("aria-label", img.alt);
    } else {
      canvas.setAttribute("aria-hidden", "true");
    }

    const gl = canvas.getContext("webgl", {
      alpha: true,
      premultipliedAlpha: false,
      antialias: false,
      preserveDrawingBuffer: true,
      powerPreference: "high-performance",
    });
    if (!gl) return null;

    const vs = compile(gl, gl.VERTEX_SHADER, VERT);
    const fs = compile(gl, gl.FRAGMENT_SHADER, FRAG);
    if (!vs || !fs) return null;
    const prog = gl.createProgram();
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
    gl.useProgram(prog);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const aPos = gl.getAttribLocation(prog, "aPos");
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

    const U = {
      tex: gl.getUniformLocation(prog, "uTex"),
      aspect: gl.getUniformLocation(prog, "uAspect"),
      rip: gl.getUniformLocation(prog, "uRip"),
      pos: gl.getUniformLocation(prog, "uPos"),
      lag: gl.getUniformLocation(prog, "uLag"),
    };

    const texture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.uniform1i(U.tex, 0);

    const tmp = document.createElement("canvas");
    const tctx = tmp.getContext("2d");
    const ripData = new Float32Array(MAX_RIPPLES * 4);

    const inst = {
      img,
      canvas,
      ready: false,
      failed: false,
      ripples: [],
      pos: { x: 0.5, y: 0.5 },
      target: { x: 0.5, y: 0.5 },
      hasTarget: false,
      lastSp: { x: -1, y: -1 },
      lastSpT: 0,
      raf: 0,
      last: 0,
      aspect: 1,
    };

    const render = (lagX, lagY) => {
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.uniform1f(U.aspect, inst.aspect);
      gl.uniform4fv(U.rip, ripData);
      gl.uniform2f(U.pos, inst.pos.x, inst.pos.y);
      gl.uniform2f(U.lag, lagX, lagY);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    };

    // rasterise the picture exactly the way object-fit:cover would, at screen resolution
    inst.build = () => {
      const w = img.offsetWidth;
      const h = img.offsetHeight;
      if (w < 4 || h < 4 || !img.naturalWidth) return false;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const cw = Math.min(2400, Math.round(w * dpr));
      const ch = Math.min(2400, Math.round(h * dpr));
      if (canvas.width !== cw || canvas.height !== ch) {
        canvas.width = cw;
        canvas.height = ch;
      }
      tmp.width = cw;
      tmp.height = ch;
      tctx.clearRect(0, 0, cw, ch);
      tctx.imageSmoothingEnabled = true;
      tctx.imageSmoothingQuality = "high";

      const iw = img.naturalWidth;
      const ih = img.naturalHeight;
      const parts = (getComputedStyle(img).objectPosition || "50% 50%").split(/\s+/);
      const px = parsePos(parts[0]);
      const py = parsePos(parts[1] || parts[0]);
      const scale = Math.max(cw / iw, ch / ih);
      const dw = iw * scale;
      const dh = ih * scale;
      try {
        tctx.drawImage(img, (cw - dw) * px, (ch - dh) * py, dw, dh);
        gl.bindTexture(gl.TEXTURE_2D, texture);
        gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
        gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, tmp);
      } catch (err) {
        // e.g. opened from file:// -> tainted canvas. Fall back to the plain <img>.
        inst.destroy();
        return false;
      }
      inst.aspect = w / h;
      inst.ready = true;
      render(0, 0);
      img.style.visibility = "hidden"; // canvas now shows the (identical) picture
      return true;
    };

    inst.destroy = () => {
      inst.failed = true;
      inst.ready = false;
      cancelAnimationFrame(inst.raf);
      img.style.visibility = "";
      canvas.remove();
    };

    const spawn = (u, v, amp) => {
      if (inst.ripples.length >= MAX_RIPPLES) inst.ripples.shift();
      inst.ripples.push({ x: u, y: v, t0: performance.now(), amp });
    };

    const frame = (now) => {
      inst.raf = 0;
      if (!inst.ready) return;
      const dt = Math.min(0.05, (now - inst.last) / 1000 || 0.016);
      inst.last = now;

      const k = 1 - Math.exp(-9 * dt);
      inst.pos.x += (inst.target.x - inst.pos.x) * k;
      inst.pos.y += (inst.target.y - inst.pos.y) * k;
      const lx = inst.target.x - inst.pos.x;
      const ly = inst.target.y - inst.pos.y;

      ripData.fill(0);
      const alive = [];
      for (let i = 0; i < inst.ripples.length; i++) {
        const r = inst.ripples[i];
        const age = (now - r.t0) / 1000;
        const amp = r.amp * Math.exp(-age * 1.9);
        if (amp < 0.012 || age > 2.4) continue;
        alive.push(r);
        const o = alive.length - 1;
        ripData[o * 4] = r.x;
        ripData[o * 4 + 1] = r.y;
        ripData[o * 4 + 2] = age;
        ripData[o * 4 + 3] = amp;
      }
      inst.ripples = alive;

      const lag = Math.hypot(lx, ly);
      if (alive.length || lag > 0.0015) {
        render(lx, ly);
        inst.raf = requestAnimationFrame(frame);
      } else {
        // settled: draw the pristine picture once and stop the loop
        inst.pos.x = inst.target.x;
        inst.pos.y = inst.target.y;
        render(0, 0);
      }
    };

    inst.wake = () => {
      if (!inst.raf) {
        inst.last = performance.now();
        inst.raf = requestAnimationFrame(frame);
      }
    };

    inst.pointer = (cx, cy, isTap) => {
      if (!inst.ready || inst.failed) return;
      const rect = canvas.getBoundingClientRect();
      const inside =
        rect.width > 2 && cx >= rect.left && cx <= rect.right && cy >= rect.top && cy <= rect.bottom;
      if (!inside) {
        inst.hasTarget = false;
        inst.lastSp.x = -1;
        return;
      }
      if (effectiveOpacity(canvas) < 0.3) return; // layer not actually on screen

      const u = (cx - rect.left) / rect.width;
      const v = (cy - rect.top) / rect.height;
      if (!inst.hasTarget) {
        inst.pos.x = u;
        inst.pos.y = v;
        inst.hasTarget = true;
      }
      inst.target.x = u;
      inst.target.y = v;

      const now = performance.now();
      const asp = rect.width / rect.height;
      const dist =
        inst.lastSp.x < 0 ? 1 : Math.hypot((u - inst.lastSp.x) * asp, v - inst.lastSp.y);
      if (isTap || (dist > 0.028 && now - inst.lastSpT > 34)) {
        spawn(u, v, isTap ? 1 : Math.min(1, 0.42 + dist * 9));
        inst.lastSp.x = u;
        inst.lastSp.y = v;
        inst.lastSpT = now;
      }
      inst.wake();
    };

    // ----- lifecycle -----
    canvas.addEventListener("webglcontextlost", (e) => {
      e.preventDefault();
      inst.destroy();
    });

    img.insertAdjacentElement("afterend", canvas);

    let rsT = 0;
    const onResize = () => {
      clearTimeout(rsT);
      rsT = setTimeout(() => {
        if (!inst.failed) inst.build();
      }, 140);
    };
    if ("ResizeObserver" in window) new ResizeObserver(onResize).observe(img);
    window.addEventListener("resize", onResize, { passive: true });

    inst.build();
    return inst;
  };

  // ---------- global pointer routing ----------
  let px = 0;
  let py = 0;
  let tap = false;
  let pending = false;
  let lastScrollTs = 0;
  window.addEventListener("scroll", () => {
    lastScrollTs = performance.now();
  }, { passive: true });
  const dispatch = () => {
    pending = false;
    const t = tap;
    tap = false;
    for (const inst of instances) inst.pointer(px, py, t);
  };
  const queue = (e, isTap) => {
    if (!isTap && performance.now() - lastScrollTs < 120) return;
    px = e.clientX;
    py = e.clientY;
    if (isTap) tap = true;
    if (!pending) {
      pending = true;
      requestAnimationFrame(dispatch);
    }
  };
  window.addEventListener("pointermove", (e) => queue(e, false), { passive: true });
  window.addEventListener("pointerdown", (e) => queue(e, true), { passive: true });

  // ---------- boot ----------
  const boot = (img) => {
    const go = () => {
      const inst = create(img);
      if (inst) instances.push(inst);
    };
    if (img.complete && img.naturalWidth) go();
    else img.addEventListener("load", go, { once: true });
  };

  const start = () => {
    TARGETS.forEach((sel) => document.querySelectorAll(`img${sel}`).forEach(boot));
  };
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", start);
  } else {
    start();
  }
})();
