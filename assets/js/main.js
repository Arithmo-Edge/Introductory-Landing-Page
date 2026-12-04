/* ==========================================================================
   Arithmo-Edge — Interactive Engine: WebGL Shader + 3D Polyhedra + Prime Nodes,
   Dec 31, 2026 Countdown, GSAP ScrollTrigger, Motion Springs & Drawer
   ========================================================================== */

(function () {
  "use strict";

  const prefersReducedMotion =
    typeof window !== "undefined" &&
    window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // --------------------------------------------------------------------------
  // 1. Live Countdown to December 31, 2026 12:00 Midnight (2027-01-01T00:00:00)
  // --------------------------------------------------------------------------
  function initCountdown() {
    const targetTimestamp = new Date("2027-01-01T00:00:00").getTime();
    const pad = (n) => String(Math.max(0, Math.floor(n))).padStart(2, "0");

    function update() {
      const now = Date.now();
      const diff = Math.max(0, targetTimestamp - now);

      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
      const mins = Math.floor((diff / (1000 * 60)) % 60);
      const secs = Math.floor((diff / 1000) % 60);

      document.querySelectorAll("[data-cd-days]").forEach((el) => {
        el.textContent = String(days).padStart(2, "0");
      });
      document.querySelectorAll("[data-cd-hours]").forEach((el) => {
        el.textContent = pad(hours);
      });
      document.querySelectorAll("[data-cd-mins]").forEach((el) => {
        el.textContent = pad(mins);
      });
      document.querySelectorAll("[data-cd-secs]").forEach((el) => {
        el.textContent = pad(secs);
      });
    }

    update();
    window.setInterval(update, 1000);
  }

  // --------------------------------------------------------------------------
  // 2. Slide-In Overlay Drawer (GSAP + Accessible Escape / Backdrop Close)
  // --------------------------------------------------------------------------
  function initDrawer() {
    const drawer = document.getElementById("ae-drawer");
    const backdrop = document.getElementById("ae-drawer-backdrop");
    const openBtns = document.querySelectorAll("[data-drawer-open]");
    const closeBtns = document.querySelectorAll("[data-drawer-close]");
    if (!drawer || !backdrop) return;

    let isOpen = false;

    function openDrawer() {
      if (isOpen) return;
      isOpen = true;
      drawer.classList.add("is-open");
      backdrop.classList.add("is-open");
      drawer.setAttribute("aria-hidden", "false");
      document.body.style.overflow = "hidden";

      if (window.gsap && !prefersReducedMotion) {
        window.gsap.fromTo(
          drawer,
          { x: "100%" },
          { x: "0%", duration: 0.36, ease: "power3.out" },
        );
      } else {
        drawer.style.transform = "translateX(0%)";
      }
    }

    function closeDrawer() {
      if (!isOpen) return;
      isOpen = false;
      backdrop.classList.remove("is-open");
      drawer.setAttribute("aria-hidden", "true");
      document.body.style.overflow = "";

      if (window.gsap && !prefersReducedMotion) {
        window.gsap.to(drawer, {
          x: "100%",
          duration: 0.28,
          ease: "power2.in",
          onComplete: () => {
            if (!isOpen) drawer.classList.remove("is-open");
          },
        });
      } else {
        drawer.style.transform = "translateX(100%)";
        drawer.classList.remove("is-open");
      }
    }

    openBtns.forEach((btn) => btn.addEventListener("click", openDrawer));
    closeBtns.forEach((btn) => btn.addEventListener("click", closeDrawer));
    backdrop.addEventListener("click", closeDrawer);
    window.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && isOpen) closeDrawer();
    });
  }

  // --------------------------------------------------------------------------
  // 3. 3D Specular Card Glare & Magnetic CTA Physics
  // --------------------------------------------------------------------------
  function initCardGlareAndMagnetics() {
    if (prefersReducedMotion) return;

    document.querySelectorAll(".ae-card").forEach((card) => {
      card.addEventListener("pointermove", (e) => {
        const rect = card.getBoundingClientRect();
        const x = ((e.clientX - rect.left) / rect.width) * 100;
        const y = ((e.clientY - rect.top) / rect.height) * 100;
        card.style.setProperty("--mouse-x", x.toFixed(1) + "%");
        card.style.setProperty("--mouse-y", y.toFixed(1) + "%");
      });
    });

    document.querySelectorAll(".ae-magnetic").forEach((btn) => {
      btn.addEventListener("pointermove", (e) => {
        const rect = btn.getBoundingClientRect();
        const dx = (e.clientX - (rect.left + rect.width / 2)) * 0.14;
        const dy = (e.clientY - (rect.top + rect.height / 2)) * 0.14;
        btn.style.transform = `translate3d(${dx.toFixed(1)}px, ${(dy - 2).toFixed(1)}px, 0)`;
      });
      btn.addEventListener("pointerleave", () => {
        if (
          window.Motion &&
          typeof window.Motion.animate === "function" &&
          typeof window.Motion.spring === "function"
        ) {
          window.Motion.animate(
            btn,
            { transform: "translate3d(0px, 0px, 0)" },
            { easing: window.Motion.spring({ stiffness: 320, damping: 22 }) },
          );
        } else {
          btn.style.transform = "";
        }
      });
    });
  }

  // --------------------------------------------------------------------------
  // 4. GSAP ScrollTrigger Entrance Choreography
  // --------------------------------------------------------------------------
  function initScrollAnimations() {
    if (!window.gsap || !window.ScrollTrigger || prefersReducedMotion) return;
    window.gsap.registerPlugin(window.ScrollTrigger);

    window.gsap.utils.toArray(".ae-reveal").forEach((el) => {
      window.gsap.from(el, {
        y: 26,
        opacity: 0,
        duration: 0.7,
        ease: "power3.out",
        clearProps: "transform,opacity",
        scrollTrigger: {
          trigger: el,
          start: "top 88%",
          once: true,
        },
      });
    });

    window.gsap.utils.toArray(".ae-media-frame img").forEach((img) => {
      window.gsap.fromTo(
        img,
        { scale: 1.06 },
        {
          scale: 1,
          ease: "none",
          scrollTrigger: {
            trigger: img,
            start: "top bottom",
            end: "bottom top",
            scrub: true,
          },
        },
      );
    });
  }

  // --------------------------------------------------------------------------
  // 5. Three.js r128 WebGL Engine:
  //    - 5-Arena Obsidian Cyber-Aurora Custom GLSL Backdrop
  //    - Cursor-Reactive Wireframe Icosahedron nested in Rotating Dodecahedron
  //    - 1,500+ (1,619) Glowing 3D Prime Constellation Nodes
  // --------------------------------------------------------------------------
  function initWebGLScene() {
    const canvas = document.getElementById("ae-webgl-canvas");
    if (!canvas || !window.THREE) return;

    const THREE = window.THREE;

    // Detect Software WebGL to safely pace pixel ratio and frame loop
    const isSoftwareGl = (function () {
      try {
        const probe =
          document.createElement("canvas").getContext("webgl2") ||
          document.createElement("canvas").getContext("webgl");
        if (!probe) return true;
        const ext = probe.getExtension("WEBGL_debug_renderer_info");
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : probe.RENDERER;
        const gpu = String(probe.getParameter(param) || "");
        const lose = probe.getExtension("WEBGL_lose_context");
        if (lose) lose.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch (_e) {
        return true;
      }
    })();

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas: canvas,
        antialias: !isSoftwareGl,
        alpha: false,
        powerPreference: "high-performance",
      });
    } catch (_err) {
      return;
    }

    renderer.setPixelRatio(
      isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2),
    );
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setClearColor(0x03050c, 1);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      55,
      window.innerWidth / window.innerHeight,
      0.1,
      200,
    );
    camera.position.set(0, 0, 18);

    // A. Custom GLSL 5-Arena Obsidian Cyber-Aurora Shader Backdrop
    const auroraUniforms = {
      uTime: { value: 0 },
      uMouse: { value: new THREE.Vector2(0.5, 0.5) },
      uResolution: {
        value: new THREE.Vector2(window.innerWidth, window.innerHeight),
      },
    };

    const auroraMat = new THREE.ShaderMaterial({
      uniforms: auroraUniforms,
      depthWrite: false,
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = vec4(position.xy, 0.999, 1.0);
        }
      `,
      fragmentShader: `
        uniform float uTime;
        uniform vec2 uMouse;
        varying vec2 vUv;

        void main() {
          vec2 uv = vUv;
          vec3 obsidian = vec3(0.0117, 0.0196, 0.047);

          float t = uTime * 0.22;
          float wave1 = sin(uv.x * 3.4 + t + uMouse.x * 1.4) * cos(uv.y * 2.6 - t * 0.7);
          float wave2 = cos(uv.x * 2.3 - t * 0.8) * sin(uv.y * 3.8 + t * 0.6 + uMouse.y * 1.2);
          float wave3 = sin((uv.x + uv.y) * 4.0 + t * 0.5);

          vec3 cCyan = vec3(0.0, 0.94, 1.0);
          vec3 cViolet = vec3(0.545, 0.36, 0.964);
          vec3 cAmber = vec3(0.96, 0.62, 0.043);
          vec3 cEmerald = vec3(0.062, 0.725, 0.506);
          vec3 cRose = vec3(0.956, 0.247, 0.368);

          vec3 aurora = obsidian;
          aurora += cCyan * smoothstep(0.15, 1.0, wave1) * 0.085;
          aurora += cViolet * smoothstep(0.10, 1.0, wave2) * 0.085;
          aurora += cAmber * smoothstep(0.45, 1.0, wave3) * 0.032;
          aurora += cEmerald * smoothstep(0.50, 1.0, -wave1) * 0.036;
          aurora += cRose * smoothstep(0.55, 1.0, -wave2) * 0.032;

          float radial = 1.0 - smoothstep(0.15, 0.95, length(uv - vec2(0.5, 0.45)));
          aurora *= (0.65 + 0.55 * radial);

          gl_FragColor = vec4(aurora, 1.0);
        }
      `,
    });

    const bgQuad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), auroraMat);
    bgQuad.frustumCulled = false;
    scene.add(bgQuad);

    // B. Cursor-Reactive Wireframe Icosahedron nested inside Rotating Dodecahedron
    const polyGroup = new THREE.Group();
    polyGroup.position.set(4.8, 0.4, -2);
    scene.add(polyGroup);

    const outerDodecaGeo = new THREE.EdgesGeometry(
      new THREE.DodecahedronGeometry(4.4, 0),
    );
    const outerDodecaMat = new THREE.LineBasicMaterial({
      color: 0x8b5cf6,
      transparent: true,
      opacity: 0.38,
    });
    const outerDodeca = new THREE.LineSegments(outerDodecaGeo, outerDodecaMat);
    polyGroup.add(outerDodeca);

    const innerIcosaGeo = new THREE.EdgesGeometry(
      new THREE.IcosahedronGeometry(2.65, 0),
    );
    const innerIcosaMat = new THREE.LineBasicMaterial({
      color: 0x00f0ff,
      transparent: true,
      opacity: 0.62,
    });
    const innerIcosa = new THREE.LineSegments(innerIcosaGeo, innerIcosaMat);
    polyGroup.add(innerIcosa);

    // Core harmonic ring
    const ringGeo = new THREE.TorusGeometry(3.45, 0.018, 12, 96);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0xf59e0b,
      transparent: true,
      opacity: 0.28,
    });
    const harmonicRing = new THREE.Mesh(ringGeo, ringMat);
    harmonicRing.rotation.x = Math.PI * 0.35;
    polyGroup.add(harmonicRing);

    // C. 1,619 (> 1,500) Glowing 3D Prime Constellation Nodes
    const PRIME_NODE_COUNT = 1619;
    const positions = new Float32Array(PRIME_NODE_COUNT * 3);
    const colors = new Float32Array(PRIME_NODE_COUNT * 3);
    const scales = new Float32Array(PRIME_NODE_COUNT);

    const arenaPalette = [
      new THREE.Color(0x00f0ff),
      new THREE.Color(0x8b5cf6),
      new THREE.Color(0xf59e0b),
      new THREE.Color(0x10b981),
      new THREE.Color(0xf43f5e),
    ];

    // Deterministic golden-angle prime lattice distribution
    const goldenAngle = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < PRIME_NODE_COUNT; i++) {
      const y = 1 - (i / (PRIME_NODE_COUNT - 1)) * 2;
      const radiusAtY = Math.sqrt(Math.max(0, 1 - y * y));
      const theta = goldenAngle * i;
      const shell = 10 + (i % 7) * 2.8 + Math.sin(i * 0.37) * 1.4;

      positions[i * 3] = Math.cos(theta) * radiusAtY * shell * 1.45;
      positions[i * 3 + 1] = y * shell * 0.95;
      positions[i * 3 + 2] = Math.sin(theta) * radiusAtY * shell - 10;

      const c = arenaPalette[i % arenaPalette.length];
      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;

      scales[i] = 0.65 + (i % 5) * 0.32;
    }

    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    starGeo.setAttribute("aColor", new THREE.BufferAttribute(colors, 3));
    starGeo.setAttribute("aScale", new THREE.BufferAttribute(scales, 1));

    const starMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uTime: { value: 0 },
      },
      vertexShader: `
        attribute vec3 aColor;
        attribute float aScale;
        varying vec3 vColor;
        uniform float uTime;
        void main() {
          vColor = aColor;
          vec3 p = position;
          p.y += sin(uTime * 0.6 + position.x * 0.25) * 0.18;
          vec4 mvPosition = modelViewMatrix * vec4(p, 1.0);
          gl_PointSize = aScale * (110.0 / max(1.0, -mvPosition.z));
          gl_Position = projectionMatrix * mvPosition;
        }
      `,
      fragmentShader: `
        varying vec3 vColor;
        void main() {
          float d = length(gl_PointCoord - vec2(0.5));
          if (d > 0.5) discard;
          float glow = pow(1.0 - d * 2.0, 2.2);
          gl_FragColor = vec4(vColor, glow * 0.85);
        }
      `,
    });

    const constellation = new THREE.Points(starGeo, starMat);
    constellation.frustumCulled = false;
    scene.add(constellation);

    // Cursor tracking
    const targetMouse = { x: 0.5, y: 0.5 };
    const smoothMouse = { x: 0.5, y: 0.5 };

    window.addEventListener("pointermove", (e) => {
      targetMouse.x = e.clientX / Math.max(1, window.innerWidth);
      targetMouse.y = 1.0 - e.clientY / Math.max(1, window.innerHeight);
    });

    // Resize listener
    window.addEventListener("resize", () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      auroraUniforms.uResolution.value.set(w, h);
    });

    const clock = new THREE.Clock();
    let frameId = 0;

    function afterDraw(cb) {
      const gl = renderer.getContext();
      if (gl && typeof gl.fenceSync === "function") {
        const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        gl.flush();
        const poll = () => {
          const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
          if (state === gl.UNSIGNALED) {
            frameId = window.setTimeout(poll, 6);
          } else {
            if (sync) gl.deleteSync(sync);
            frameId = window.setTimeout(cb, 80);
          }
        };
        frameId = window.setTimeout(poll, 6);
      } else {
        frameId = window.setTimeout(cb, 80);
      }
    }

    function renderFrame() {
      const elapsed = clock.getElapsedTime();
      smoothMouse.x += (targetMouse.x - smoothMouse.x) * 0.05;
      smoothMouse.y += (targetMouse.y - smoothMouse.y) * 0.05;

      auroraUniforms.uTime.value = elapsed;
      auroraUniforms.uMouse.value.set(smoothMouse.x, smoothMouse.y);
      starMat.uniforms.uTime.value = elapsed;

      const offsetX = (smoothMouse.x - 0.5) * 1.4;
      const offsetY = (smoothMouse.y - 0.5) * 1.1;

      outerDodeca.rotation.y = elapsed * 0.14 + offsetX * 0.7;
      outerDodeca.rotation.x = elapsed * 0.09 + offsetY * 0.5;

      innerIcosa.rotation.y = -elapsed * 0.24 - offsetX * 0.9;
      innerIcosa.rotation.z = elapsed * 0.16;

      harmonicRing.rotation.z = elapsed * 0.12;
      constellation.rotation.y = elapsed * 0.025 + offsetX * 0.12;

      const scrollFactor = Math.min(
        1,
        window.scrollY /
          Math.max(1, document.body.scrollHeight - window.innerHeight),
      );
      polyGroup.position.y = 0.4 - scrollFactor * 2.2 + offsetY * 0.45;
      polyGroup.position.x =
        (window.innerWidth < 768 ? 0 : 4.8) + offsetX * 0.6;

      renderer.render(scene, camera);

      if (!prefersReducedMotion) {
        if (isSoftwareGl) {
          afterDraw(renderFrame);
        } else {
          frameId = window.requestAnimationFrame(renderFrame);
        }
      }
    }

    renderFrame();

    window.addEventListener("beforeunload", () => {
      window.cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
      outerDodecaGeo.dispose();
      outerDodecaMat.dispose();
      innerIcosaGeo.dispose();
      innerIcosaMat.dispose();
      ringGeo.dispose();
      ringMat.dispose();
      starGeo.dispose();
      starMat.dispose();
      auroraMat.dispose();
      renderer.dispose();
    });
  }

  // --------------------------------------------------------------------------
  // 6. Interactive Page Micro-Simulators (Working Handlers, Zero Dead Clicks)
  // --------------------------------------------------------------------------
  function initPageSimulators() {
    // Page 1: Shadow Bot Gauntlet & 5-Arena Tier Inspector
    const arenaButtons = document.querySelectorAll("[data-arena-select]");
    const arenaDetail = document.getElementById("ae-arena-detail");
    const arenaData = {
      nt: {
        name: "Number Theory Arena",
        color: "#00F0FF",
        focus:
          "Modular Arithmetic, Diophantine Equations, Quadratic Reciprocity, Lifting The Exponent",
        bot: "Euler-9 · 1765 ELO",
        tiers: "12 Rank Tiers (0–499 Novice → 3000+ Prime Sovereign)",
      },
      alg: {
        name: "Algebra Arena",
        color: "#8B5CF6",
        focus:
          "Functional Equations, Cauchy & Jensen Inequalities, Polynomial Roots, Sequences",
        bot: "Gauss-11 · 2140 ELO",
        tiers: "12 Rank Tiers (0–499 Novice → 3000+ Prime Sovereign)",
      },
      geo: {
        name: "Geometry Arena",
        color: "#F59E0B",
        focus:
          "Projective Geometry, Radical Axes, Inversion, Harmonic Bundles, Complex Bash",
        bot: "Noether-12 · 2380 ELO",
        tiers: "12 Rank Tiers (0–499 Novice → 3000+ Prime Sovereign)",
      },
      comb: {
        name: "Combinatorics & Permutation Arena",
        color: "#10B981",
        focus:
          "Graph Theory, Extremal Principles, Invariants, Bijections, Probabilistic Method",
        bot: "Erdős-14 · 2610 ELO",
        tiers: "12 Rank Tiers (0–499 Novice → 3000+ Prime Sovereign)",
      },
      mix: {
        name: "Mixed Mathematical Olympiad Arena",
        color: "#F43F5E",
        focus:
          "Cross-Domain IMO/Putnam Synthesis, BdMO Warm-Up & Top 128 World Cup Crown",
        bot: "2885 · Vanguard & Apex BOT",
        tiers: "12 Rank Tiers (Average-Based Aggregate across all 5 Arenas)",
      },
    };

    if (arenaButtons.length && arenaDetail) {
      arenaButtons.forEach((btn) => {
        btn.addEventListener("click", () => {
          const key = btn.getAttribute("data-arena-select");
          const d = arenaData[key];
          if (!d) return;
          arenaButtons.forEach((b) => {
            b.classList.remove("is-active");
            b.setAttribute("aria-selected", "false");
          });
          btn.classList.add("is-active");
          btn.setAttribute("aria-selected", "true");
          arenaDetail.innerHTML = `
            <div class="ae-kicker" style="color:${d.color}">
              <span>${d.name}</span>
              <span class="ae-kicker-sep">·</span>
              <span class="ae-kicker-muted">Shadow Gauntlet: ${d.bot}</span>
            </div>
            <p class="text-slate-200 text-sm mb-2">${d.focus}</p>
            <p class="text-slate-400 text-xs ae-mono mb-0">${d.tiers}</p>
          `;
        });
      });
    }

    // Page 1: 100 Canonical ELO Ranks & Divisions (Tracks #16-#20 Selector)
    const trackButtons = document.querySelectorAll("[data-track-select]");
    const trackDetail = document.getElementById("ae-track-detail");
    const trackData = {
      t16: {
        kicker: "Track #16 · Overall All-Rounder ELO (10 Tiers)",
        color: "#00F0FF",
        subtitle:
          "Aggregate cross-domain standing spanning all five core arenas from entry to Absolute Continuum.",
        items: [
          { name: "01. Null-Set Neophyte", range: "0–599" },
          { name: "02. Axiomatic Postulant", range: "600–899" },
          { name: "03. Lemma Synthesizer", range: "900–1199" },
          { name: "04. Corollary Arbiter", range: "1200–1499" },
          {
            name: "05. Forge Conjecturist",
            range: "1500–1799 · Unlocks 1500+ Arithmo Forge",
          },
          { name: "06. Isomorphic Polymath", range: "1800–2099" },
          { name: "07. Hilbertian Architect", range: "2100–2399" },
          { name: "08. Gödelian Sovereign", range: "2400–2699" },
          { name: "09. Langlands Unifier", range: "2700–2999" },
          { name: "10. Absolute Continuum", range: "3000+" },
        ],
      },
      t17: {
        kicker: "Track #17 · Championship ELO (8 Tiers)",
        color: "#F43F5E",
        subtitle:
          "Bracket progression powering the Sunday Mega Arena and Top 128 World Cup seeding.",
        items: [
          { name: "01. Stochastic Seed", range: "Rounds 1–6" },
          { name: "02. Asymptotic Contender", range: "0–399" },
          { name: "03. Determinant Duelist", range: "400–699" },
          { name: "04. Eigenvalue Tactician", range: "700–999" },
          { name: "05. Invariant Laureate", range: "1000–1299" },
          { name: "06. Cauchy Vanguard", range: "1300–1599" },
          { name: "07. Fields Paragon", range: "1600–1899" },
          { name: "08. Omega Olympiad Apex", range: "1900+" },
        ],
      },
      t18: {
        kicker: "Track #18 · Contribution ELO (7 Tiers)",
        color: "#10B981",
        subtitle:
          "Earned through KaTeX Topic Blogs, Dual Guidebook authoring, Find the Flaw audits, and Forge Schema v1.2.",
        items: [
          { name: "01. Margin Annotator", range: "0–24" },
          { name: "02. KaTeX Formalist", range: "25–74" },
          { name: "03. Proof Exegete", range: "75–149" },
          { name: "04. Forge Problem-Smith", range: "150–299" },
          { name: "05. Bourbaki Chronicler", range: "300–499" },
          { name: "06. Principia Curator", range: "500–799" },
          { name: "07. Alexandrian Fellow", range: "800+" },
        ],
      },
      t19: {
        kicker: "Track #19 · HQ Merit ELO (5 Tiers)",
        color: "#8B5CF6",
        subtitle:
          "Canonical 5-Tier Monotonic HQ Officer Merit Ladder (100+ to 1000+) governed by the 3-Gate Induction Protocol.",
        items: [
          { name: "Tier 01 · Core Sentinel", range: "100+ HQ Merit ELO" },
          {
            name: "Tier 02 · Induction Gate I Officer",
            range: "Monotonic Verification",
          },
          {
            name: "Tier 03 · Induction Gate II Officer",
            range: "Audit Defense Quorum",
          },
          {
            name: "Tier 04 · Induction Gate III Officer",
            range: "Architectural Stewardship",
          },
          {
            name: "Tier 05 · Prime Sovereign (👑)",
            range: "1000+ · Up to 100% Unlimited Perks",
          },
        ],
      },
      t20: {
        kicker:
          "Track #20 · Dual-Layer Academy ELO (3 Group Divisions + 7 Member Ranks = 10 Tiers)",
        color: "#F59E0B",
        subtitle:
          "Institutional guild division ratings paired with individual @username-academyname member ranks.",
        groups: [
          {
            heading: "3 Group Divisions",
            rows: [
              { name: "Division I — Rising Guild", range: "0–5,499" },
              { name: "Division II — Premier League", range: "5,500–8,999" },
              { name: "Division III — Sovereign Citadel", range: "9,000+" },
            ],
          },
          {
            heading: "7 Member Ranks (@username-academyname)",
            rows: [
              { name: "01. Induction Cohort", range: "0–99" },
              { name: "02. Basis Vector", range: "100–249" },
              { name: "03. Orthogonal Pillar", range: "250–449" },
              { name: "04. Tensor Anchor", range: "450–699" },
              { name: "05. Topological Core", range: "700–999" },
              { name: "06. Galois Vanguard", range: "1000–1399" },
              { name: "07. Sovereign Prime", range: "1400+" },
            ],
          },
        ],
      },
    };

    if (trackButtons.length && trackDetail) {
      trackButtons.forEach((btn) => {
        btn.addEventListener("click", () => {
          const key = btn.getAttribute("data-track-select");
          const td = trackData[key];
          if (!td) return;
          trackButtons.forEach((b) => {
            b.classList.remove("is-active");
            b.setAttribute("aria-selected", "false");
          });
          btn.classList.add("is-active");
          btn.setAttribute("aria-selected", "true");

          if (td.groups) {
            const groupsHtml = td.groups
              .map(
                (g) => `
                <div class="mb-4 last:mb-0">
                  <div class="text-xs font-semibold text-amber-300 ae-mono mb-2">${g.heading}</div>
                  <div class="ae-tier-grid">
                    ${g.rows
                      .map(
                        (r) => `
                        <div class="ae-tier-card">
                          <span class="text-xs sm:text-sm font-semibold text-white">${r.name}</span>
                          <span class="text-xs ae-mono text-cyan-300">${r.range}</span>
                        </div>`,
                      )
                      .join("")}
                  </div>
                </div>`,
              )
              .join("");

            trackDetail.innerHTML = `
              <div class="ae-kicker" style="color:${td.color}">
                <span>${td.kicker}</span>
              </div>
              <p class="text-slate-300 text-xs sm:text-sm mb-4">${td.subtitle}</p>
              ${groupsHtml}
            `;
          } else {
            const itemsHtml = td.items
              .map(
                (item) => `
                <div class="ae-tier-card">
                  <span class="text-xs sm:text-sm font-semibold text-white">${item.name}</span>
                  <span class="text-xs ae-mono text-cyan-300">${item.range}</span>
                </div>`,
              )
              .join("");

            trackDetail.innerHTML = `
              <div class="ae-kicker" style="color:${td.color}">
                <span>${td.kicker}</span>
              </div>
              <p class="text-slate-300 text-xs sm:text-sm mb-4">${td.subtitle}</p>
              <div class="ae-tier-grid">${itemsHtml}</div>
            `;
          }
        });
      });
    }

    // Page 2: Founding Academy 25% Discount & 60s Wallet Checkout Grace Simulator
    const pkgButtons = document.querySelectorAll("[data-pkg-tier]");
    const pkgOut = document.getElementById("ae-academy-calc");
    const pkgMap = {
      general: {
        name: "General Academy",
        base: 29.99,
        firstMo: 29.99,
        mentors: "1–3 Mentors",
      },
      premium: {
        name: "Premium Academy",
        base: 49.99,
        firstMo: 49.99,
        mentors: "1–6 Mentors",
      },
      supreme: {
        name: "Supreme Academy",
        base: 79.99,
        firstMo: 79.99,
        mentors: "1–10 Mentors",
      },
      enterprise: {
        name: "Enterprise Academy",
        base: 79.99,
        firstMo: 149.99,
        mentors: "1–15 Mentors",
      },
    };

    if (pkgButtons.length && pkgOut) {
      pkgButtons.forEach((btn) => {
        btn.addEventListener("click", () => {
          const key = btn.getAttribute("data-pkg-tier");
          const p = pkgMap[key];
          if (!p) return;
          pkgButtons.forEach((b) => {
            b.classList.remove("is-active");
            b.setAttribute("aria-selected", "false");
          });
          btn.classList.add("is-active");
          btn.setAttribute("aria-selected", "true");
          const discountedFirst = (p.firstMo * 0.75).toFixed(2);
          const discountedBase = (p.base * 0.75).toFixed(2);
          pkgOut.innerHTML = `
            <div class="flex flex-wrap items-baseline justify-between gap-4">
              <div>
                <div class="text-sm font-semibold text-white">${p.name} · ${p.mentors}</div>
                <div class="text-xs text-slate-400 mt-1">Standard: $${p.firstMo.toFixed(2)} 1st mo / $${p.base.toFixed(2)} monthly base</div>
              </div>
              <div class="text-right ae-mono">
                <div class="text-lg font-bold text-cyan-300">$${discountedFirst} / mo</div>
                <div class="text-xs text-emerald-400">Founding 5 Academies: 25% off for 3 months ($${discountedBase}/mo base)</div>
              </div>
            </div>
          `;
        });
      });
    }

    const walletBtn = document.getElementById("ae-wallet-sim-btn");
    const walletStatus = document.getElementById("ae-wallet-sim-status");
    let graceTimer = null;
    if (walletBtn && walletStatus) {
      walletBtn.addEventListener("click", () => {
        if (graceTimer) {
          window.clearInterval(graceTimer);
          graceTimer = null;
          walletBtn.textContent = "Simulate 60s Wallet Order";
          walletStatus.textContent =
            "Order cancelled inside 60s grace window — 100% Arithmo Wallet balance restored.";
          walletStatus.style.color = "#10B981";
          return;
        }
        let sec = 60;
        walletBtn.textContent = `Cancel Order (${sec}s Grace Left)`;
        walletStatus.textContent =
          "100% Arithmo Wallet hold active — click again within 60s to cancel for a full refund.";
        walletStatus.style.color = "#00F0FF";
        graceTimer = window.setInterval(() => {
          sec -= 1;
          if (sec <= 0) {
            window.clearInterval(graceTimer);
            graceTimer = null;
            walletBtn.textContent = "Simulate 60s Wallet Order";
            walletStatus.textContent =
              "60s grace window elapsed — order finalized cleanly.";
            walletStatus.style.color = "#94A3B8";
          } else {
            walletBtn.textContent = `Cancel Order (${sec}s Grace Left)`;
          }
        }, 1000);
      });
    }

    // Page 3: 25-Day Decimal Rollout Phase Switcher
    const phaseButtons = document.querySelectorAll("[data-phase-select]");
    const phaseDetail = document.getElementById("ae-phase-detail");
    const phaseMap = {
      v1: {
        title: "V1.0–V1.3 · Foundation Core (Dec 16 – Dec 19, 2026)",
        accent: "#00F0FF",
        summary:
          "Core portal deployment, Arithmo-Core-SDK (engine.js), 5 Core Arenas initialization, 100-tier rating engine, and Shadow Bot Spark–Vanguard calibration.",
      },
      v2: {
        title: "V2.0–V2.3 · BdMO Warm-Ups & AI Matrix (Dec 20 – Dec 24, 2026)",
        accent: "#8B5CF6",
        summary:
          "Expert-Only human-authored BdMO warm-ups (Primary–Higher Secondary), 42-Engine Hybrid AI Core activation, and QPRT-4 full-screen resilience shield.",
      },
      v3: {
        title:
          "V3.0–V3.3 · Academies, Forge & HQ Command (Dec 26 – Dec 30, 2026)",
        accent: "#F59E0B",
        summary:
          "Arithmo Academy Arena B2B onboarding (First 5 Founding 25% discount), Arithmo Forge Schema v1.2, Dual Guidebooks, and Monotonic HQ ELO Ladder.",
      },
      v4: {
        title:
          "V4.0 · Grand Singularity & Arithmo Database (Dec 31, 2026 12:00 Midnight)",
        accent: "#10B981",
        summary:
          "Global V4.0 Grand Singularity activation at 2027-01-01T00:00:00, full Arithmo Database launch, Top 128 World Cup bracket seeding, and 20-Year Holding Charter.",
      },
    };

    if (phaseButtons.length && phaseDetail) {
      phaseButtons.forEach((btn) => {
        btn.addEventListener("click", () => {
          const key = btn.getAttribute("data-phase-select");
          const ph = phaseMap[key];
          if (!ph) return;
          phaseButtons.forEach((b) => {
            b.classList.remove("is-active");
            b.setAttribute("aria-selected", "false");
          });
          btn.classList.add("is-active");
          btn.setAttribute("aria-selected", "true");
          phaseDetail.innerHTML = `
            <div class="ae-kicker" style="color:${ph.accent}">
              <span>${ph.title}</span>
            </div>
            <p class="text-slate-200 text-sm mb-0">${ph.summary}</p>
          `;
        });
      });
    }
  }

  document.addEventListener("DOMContentLoaded", () => {
    initCountdown();
    initDrawer();
    initCardGlareAndMagnetics();
    initScrollAnimations();
    initWebGLScene();
    initPageSimulators();
  });
})();
