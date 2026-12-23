/* ==================================================================
   CARTÃO DE NATAL — DOBRA 3D FÍSICA (CAPA → 2 PÁGINAS → CONTRACAPA)
   Intro da árvore descendo da estrela + abrir/virar 3D + desembrulhar
   ================================================================== */

(() => {
  const treeIntro = document.getElementById("tree-intro");
  const treeRevealRect = document.getElementById("tree-reveal-rect");
  const treeDustCanvas = document.getElementById("tree-dust-canvas");
  const btnSkipIntro = document.getElementById("btn-skip-intro");
  const btnReplayTree = document.getElementById("btn-replay-tree");

  const cardStage = document.getElementById("card-stage");
  const cardRig = document.getElementById("card-rig");
  const btnOpenCard = document.getElementById("btn-open-card");
  const btnCloseCard = document.getElementById("btn-close-card");
  const btnToBack = document.getElementById("btn-to-back");
  const btnBackInside = document.getElementById("btn-back-inside");
  const btnMobToRight = document.getElementById("btn-mob-to-right");
  const btnMobToLeft = document.getElementById("btn-mob-to-left");

  const giftParcels = Array.from(document.querySelectorAll(".gift-parcel"));

  const snowCanvas = document.getElementById("snow-canvas");
  const sparkleCanvas = document.getElementById("sparkle-canvas");
  const btnToggleSnow = document.getElementById("btn-toggle-snow");
  const snowLabel = document.getElementById("snow-label");
  const snowDot = document.getElementById("snow-dot");

  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  let cardState = "closed"; // "closed" | "open" | "back"
  let introTimers = [];
  let revealRaf = null;
  let introFinished = false;
  let dustActive = false;
  let dustParticles = [];

  /* --------------------------------------------------------------
     1. CANVAS HELPER & POEIRA DOURADA DA ÁRVORE
     -------------------------------------------------------------- */
  function resizeCanvas(canvas) {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = window.innerWidth * dpr;
    canvas.height = window.innerHeight * dpr;
    canvas.style.width = `${window.innerWidth}px`;
    canvas.style.height = `${window.innerHeight}px`;
    const ctx = canvas.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  const dustCtx = treeDustCanvas.getContext("2d");

  function spawnDustAtProgress(progress) {
    const cx = window.innerWidth / 2;
    const svgEl = document.getElementById("xmas-tree-svg");
    const rect = svgEl.getBoundingClientRect();
    const y = rect.top + rect.height * (0.14 + progress * 0.72);
    const spread = rect.width * 0.08 + progress * rect.width * 0.36;

    for (let i = 0; i < 4; i++) {
      dustParticles.push({
        x: cx + (Math.random() - 0.5) * spread * 2,
        y: y + (Math.random() - 0.5) * 14,
        vx: (Math.random() - 0.5) * 0.9,
        vy: Math.random() * 0.9 + 0.3,
        size: Math.random() * 2.6 + 0.8,
        alpha: Math.random() * 0.65 + 0.35,
        life: 1,
        decay: Math.random() * 0.014 + 0.008,
        color: Math.random() > 0.3 ? "#f6df9d" : "#fff8e0"
      });
    }
  }

  function animateDust() {
    if (!dustActive && dustParticles.length === 0) return;
    dustCtx.clearRect(0, 0, window.innerWidth, window.innerHeight);

    for (let i = dustParticles.length - 1; i >= 0; i--) {
      const p = dustParticles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.life -= p.decay;
      if (p.life <= 0) {
        dustParticles.splice(i, 1);
        continue;
      }
      dustCtx.save();
      dustCtx.globalAlpha = p.alpha * p.life;
      dustCtx.fillStyle = p.color;
      dustCtx.shadowColor = "#e7c377";
      dustCtx.shadowBlur = 10;
      dustCtx.beginPath();
      dustCtx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      dustCtx.fill();
      dustCtx.restore();
    }

    if (dustActive || dustParticles.length > 0) {
      requestAnimationFrame(animateDust);
    }
  }

  /* --------------------------------------------------------------
     2. SEQUÊNCIA DA ÁRVORE DESCENDO DA ESTRELA
     -------------------------------------------------------------- */
  function clearIntroTimers() {
    introTimers.forEach((t) => clearTimeout(t));
    introTimers = [];
    if (revealRaf) {
      cancelAnimationFrame(revealRaf);
      revealRaf = null;
    }
  }

  function finishIntro() {
    if (introFinished) return;
    introFinished = true;
    dustActive = false;
    clearIntroTimers();

    treeIntro.classList.add("is-done");
    btnSkipIntro.style.display = "none";

    setTimeout(() => {
      cardStage.classList.add("is-revealed");
    }, 220);
  }

  function startTreeIntro() {
    clearIntroTimers();
    introFinished = false;
    dustParticles = [];
    resizeCanvas(treeDustCanvas);

    treeRevealRect.setAttribute("height", "0");
    treeIntro.classList.remove("is-done", "play", "caption-on");
    btnSkipIntro.style.display = "";
    cardStage.classList.remove("is-revealed");

    void treeIntro.offsetWidth;

    if (prefersReduced) {
      treeRevealRect.setAttribute("height", "470");
      treeIntro.classList.add("play", "caption-on");
      introTimers.push(setTimeout(finishIntro, 1000));
      return;
    }

    treeIntro.classList.add("play");
    dustActive = true;
    requestAnimationFrame(animateDust);

    const startDelay = 520;
    const duration = 2650;

    introTimers.push(
      setTimeout(() => {
        const startTime = performance.now();
        function step(now) {
          const t = Math.min((now - startTime) / duration, 1);
          const eased = 1 - Math.pow(1 - t, 2.4);
          treeRevealRect.setAttribute("height", (60 + eased * 410).toFixed(1));
          if (Math.random() < 0.72) spawnDustAtProgress(eased);
          if (t < 1 && !introFinished) revealRaf = requestAnimationFrame(step);
        }
        revealRaf = requestAnimationFrame(step);
      }, startDelay)
    );

    introTimers.push(setTimeout(() => treeIntro.classList.add("caption-on"), 2950));
    introTimers.push(setTimeout(finishIntro, 4650));
  }

  btnSkipIntro.addEventListener("click", finishIntro);
  btnReplayTree.addEventListener("click", () => {
    setCardState("closed", false);
    startTreeIntro();
  });

  /* --------------------------------------------------------------
     3. DOBRA 3D REAL DO CARTÃO (CAPA ↔ ABERTO 2 PÁGS ↔ CONTRACAPA)
        No celular (< 860px): 1 página por vez (0 → 1 → 2 → 3)
     -------------------------------------------------------------- */
  let mobilePage = 0; // 0: capa | 1: pág 1 | 2: pág 2 | 3: verso
  cardRig.dataset.mobilePage = "0";

  function isMobileView() {
    return window.innerWidth < 860;
  }

  function setMobilePage(page, withBurst = false) {
    mobilePage = Math.max(0, Math.min(3, page));
    cardRig.dataset.mobilePage = String(mobilePage);

    const desktopEquiv = mobilePage === 0 ? "closed" : mobilePage === 3 ? "back" : "open";
    cardState = desktopEquiv;
    cardRig.classList.remove("state-closed", "state-open", "state-back");
    cardRig.classList.add(`state-${desktopEquiv}`);

    if (withBurst && mobilePage === 1) {
      const rect = btnOpenCard.getBoundingClientRect();
      launchSparkles(rect.left + rect.width / 2, rect.top + rect.height / 2, 24);
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function setCardState(next, withBurst = false) {
    cardState = next;
    cardRig.classList.remove("state-closed", "state-open", "state-back");
    cardRig.classList.add(`state-${next}`);

    if (next === "closed") mobilePage = 0;
    else if (next === "back") mobilePage = 3;
    else if (mobilePage === 0) mobilePage = 1;
    else if (mobilePage === 3) mobilePage = 2;
    cardRig.dataset.mobilePage = String(mobilePage);

    if (withBurst && next === "open") {
      const rect = btnOpenCard.getBoundingClientRect();
      launchSparkles(rect.left + rect.width / 2, rect.top + rect.height / 2, 26);
    }

    if (isMobileView()) {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }

  btnOpenCard.addEventListener("click", (e) => {
    e.stopPropagation();
    if (isMobileView()) setMobilePage(1, true);
    else setCardState("open", true);
  });
  btnCloseCard.addEventListener("click", (e) => {
    e.stopPropagation();
    if (isMobileView()) setMobilePage(0, false);
    else setCardState("closed", false);
  });
  btnToBack.addEventListener("click", (e) => {
    e.stopPropagation();
    if (isMobileView()) setMobilePage(3, false);
    else setCardState("back", false);
  });
  btnBackInside.addEventListener("click", (e) => {
    e.stopPropagation();
    if (isMobileView()) setMobilePage(2, false);
    else setCardState("open", false);
  });
  if (btnMobToRight) {
    btnMobToRight.addEventListener("click", (e) => {
      e.stopPropagation();
      setMobilePage(2, false);
    });
  }
  if (btnMobToLeft) {
    btnMobToLeft.addEventListener("click", (e) => {
      e.stopPropagation();
      setMobilePage(1, false);
    });
  }

  // Swipe horizontal no celular para virar entre capa, pág 1, pág 2 e verso
  let touchStartX = 0;
  let touchStartY = 0;
  cardRig.addEventListener("touchstart", (e) => {
    touchStartX = e.changedTouches[0].clientX;
    touchStartY = e.changedTouches[0].clientY;
  }, { passive: true });
  cardRig.addEventListener("touchend", (e) => {
    if (!introFinished || !isMobileView()) return;
    const dx = e.changedTouches[0].clientX - touchStartX;
    const dy = e.changedTouches[0].clientY - touchStartY;
    if (Math.abs(dx) < 55 || Math.abs(dx) < Math.abs(dy)) return;
    if (dx < 0 && mobilePage < 3) setMobilePage(mobilePage + 1, mobilePage === 0);
    else if (dx > 0 && mobilePage > 0) setMobilePage(mobilePage - 1, false);
  }, { passive: true });

  // Setas do teclado também viram o cartão
  window.addEventListener("keydown", (e) => {
    if (!introFinished) return;
    if (isMobileView()) {
      if (e.key === "ArrowRight" && mobilePage < 3) setMobilePage(mobilePage + 1, mobilePage === 0);
      else if (e.key === "ArrowLeft" && mobilePage > 0) setMobilePage(mobilePage - 1, false);
      return;
    }
    if (e.key === "ArrowRight") {
      if (cardState === "closed") setCardState("open", true);
      else if (cardState === "open") setCardState("back", false);
    } else if (e.key === "ArrowLeft") {
      if (cardState === "back") setCardState("open", false);
      else if (cardState === "open") setCardState("closed", false);
    }
  });

  /* --------------------------------------------------------------
     4. DESEMBRULHAR OS 3 PACOTINHOS ESPALHADOS
     -------------------------------------------------------------- */
  giftParcels.forEach((parcel) => {
    parcel.addEventListener("click", (e) => {
      e.stopPropagation();
      const opening = !parcel.classList.contains("is-unwrapped");
      parcel.classList.toggle("is-unwrapped", opening);
      parcel.setAttribute("aria-expanded", opening ? "true" : "false");

      if (opening) {
        const rect = parcel.getBoundingClientRect();
        launchSparkles(rect.left + rect.width / 2, rect.top + rect.height / 2, 20);
      }
    });
  });

  /* --------------------------------------------------------------
     5. NEVE / PARTÍCULAS DOURADAS AMBIENTES
     -------------------------------------------------------------- */
  const snowCtx = snowCanvas.getContext("2d");
  let snowEnabled = !prefersReduced;
  let snowFlakes = [];

  function initSnow() {
    resizeCanvas(snowCanvas);
    const count = Math.min(Math.floor(window.innerWidth / 22), 54);
    snowFlakes = Array.from({ length: count }, () => ({
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight,
      r: Math.random() * 2.2 + 0.7,
      vy: Math.random() * 0.55 + 0.2,
      vx: (Math.random() - 0.5) * 0.28,
      alpha: Math.random() * 0.5 + 0.16,
      twinkle: Math.random() * Math.PI * 2,
      gold: Math.random() > 0.42
    }));
  }

  function updateSnowUI() {
    snowLabel.textContent = snowEnabled ? "Brilho: ON" : "Brilho: OFF";
    snowDot.style.opacity = snowEnabled ? "1" : "0.35";
  }

  function animateSnow() {
    snowCtx.clearRect(0, 0, window.innerWidth, window.innerHeight);

    if (snowEnabled) {
      for (const f of snowFlakes) {
        f.y += f.vy;
        f.x += f.vx + Math.sin(f.twinkle) * 0.14;
        f.twinkle += 0.018;

        if (f.y > window.innerHeight + 8) {
          f.y = -8;
          f.x = Math.random() * window.innerWidth;
        }
        if (f.x > window.innerWidth + 8) f.x = -8;
        if (f.x < -8) f.x = window.innerWidth + 8;

        const pulse = 0.75 + Math.sin(f.twinkle * 1.4) * 0.25;
        snowCtx.save();
        snowCtx.globalAlpha = f.alpha * pulse;
        snowCtx.fillStyle = f.gold ? "#f4d993" : "#fff7e8";
        if (f.gold) {
          snowCtx.shadowColor = "#e7c377";
          snowCtx.shadowBlur = 8;
        }
        snowCtx.beginPath();
        snowCtx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        snowCtx.fill();
        snowCtx.restore();
      }
    }

    requestAnimationFrame(animateSnow);
  }

  btnToggleSnow.addEventListener("click", () => {
    snowEnabled = !snowEnabled;
    updateSnowUI();
  });

  /* --------------------------------------------------------------
     6. BRILHOS SUTIS AO ABRIR A CAPA / DESEMBRULHAR
     -------------------------------------------------------------- */
  const sparkleCtx = sparkleCanvas.getContext("2d");
  let sparkles = [];
  let sparkleRaf = null;

  function launchSparkles(originX, originY, count = 24) {
    resizeCanvas(sparkleCanvas);
    const palette = ["#fff5d6", "#e7c377", "#c39343", "#c93246", "#f8e3ae"];

    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = Math.random() * 5 + 1.8;
      sparkles.push({
        x: originX,
        y: originY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 1.8,
        gravity: 0.1,
        size: Math.random() * 5 + 2.2,
        rotation: Math.random() * Math.PI,
        vr: (Math.random() - 0.5) * 0.2,
        color: palette[Math.floor(Math.random() * palette.length)],
        life: 1,
        decay: Math.random() * 0.018 + 0.01
      });
    }

    if (!sparkleRaf) sparkleRaf = requestAnimationFrame(animateSparkles);
  }

  function animateSparkles() {
    sparkleCtx.clearRect(0, 0, window.innerWidth, window.innerHeight);

    for (let i = sparkles.length - 1; i >= 0; i--) {
      const s = sparkles[i];
      s.x += s.vx;
      s.y += s.vy;
      s.vy += s.gravity;
      s.vx *= 0.985;
      s.rotation += s.vr;
      s.life -= s.decay;

      if (s.life <= 0) {
        sparkles.splice(i, 1);
        continue;
      }

      sparkleCtx.save();
      sparkleCtx.translate(s.x, s.y);
      sparkleCtx.rotate(s.rotation);
      sparkleCtx.globalAlpha = Math.max(s.life, 0);
      sparkleCtx.fillStyle = s.color;
      sparkleCtx.shadowColor = s.color;
      sparkleCtx.shadowBlur = 8;

      const r = s.size;
      const inner = r * 0.34;
      sparkleCtx.beginPath();
      for (let p = 0; p < 8; p++) {
        const rad = p % 2 === 0 ? r : inner;
        const a = (p * Math.PI) / 4;
        if (p === 0) sparkleCtx.moveTo(Math.cos(a) * rad, Math.sin(a) * rad);
        else sparkleCtx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
      }
      sparkleCtx.closePath();
      sparkleCtx.fill();
      sparkleCtx.restore();
    }

    if (sparkles.length > 0) {
      sparkleRaf = requestAnimationFrame(animateSparkles);
    } else {
      sparkleRaf = null;
      sparkleCtx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    }
  }

  /* --------------------------------------------------------------
     7. INICIALIZAÇÃO
     -------------------------------------------------------------- */
  window.addEventListener("resize", () => {
    resizeCanvas(snowCanvas);
    resizeCanvas(sparkleCanvas);
    resizeCanvas(treeDustCanvas);
  });

  initSnow();
  updateSnowUI();
  resizeCanvas(sparkleCanvas);
  requestAnimationFrame(animateSnow);
  startTreeIntro();
})();
