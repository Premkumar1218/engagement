(function () {
  /* ---- Loading screen ---- */
  const LOADER_DURATION = 4200;
  const STATUS_MESSAGES = [
    "Preparing your invitation...",
    "Blessings loading...",
    "Decorating with love...",
    "Almost ready...",
    "Welcome!",
  ];

  const loader = document.getElementById("loader");
  const progressBar = document.getElementById("loaderProgress");
  const statusEl = document.getElementById("loaderStatus");
  const invitation = document.querySelector(".invitation-wrapper");
  let loaderDone = false;
  let onLoaderComplete = null;

  function finishLoading() {
    if (loaderDone) return;
    loaderDone = true;

    document.body.classList.remove("is-loading");
    document.body.classList.add("loaded");

    if (invitation) invitation.removeAttribute("aria-hidden");

    if (onLoaderComplete) onLoaderComplete();

    setTimeout(function () {
      if (loader) {
        loader.classList.add("is-hidden");
        loader.setAttribute("aria-hidden", "true");
      }
    }, 1000);
  }

  function runLoader(startTime) {
    return function tick(now) {
      const elapsed = Math.min(now - startTime, LOADER_DURATION);
      const pct = (elapsed / LOADER_DURATION) * 100;

      if (progressBar) progressBar.style.width = pct + "%";

      const msgIndex = Math.min(
        STATUS_MESSAGES.length - 1,
        Math.floor((elapsed / LOADER_DURATION) * STATUS_MESSAGES.length)
      );
      if (statusEl) statusEl.textContent = STATUS_MESSAGES[msgIndex];

      if (elapsed < LOADER_DURATION) {
        requestAnimationFrame(tick);
      } else {
        finishLoading();
      }
    };
  }

  requestAnimationFrame(function (startTime) {
    requestAnimationFrame(runLoader(startTime));
  });

  /* ---- Particle canvas ---- */
  const canvas = document.getElementById("particleCanvas");
  if (!canvas) return;

  const ctx = canvas.getContext("2d");
  let width = 0;
  let height = 0;
  let particles = [];
  let rafId = null;

  const colors = ["#e8751a", "#e8c547", "#c9a227", "#ff6b00", "#ffd700", "#f5a623"];

  function resize() {
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = width;
    canvas.height = height;
  }

  function random(min, max) {
    return Math.random() * (max - min) + min;
  }

  function createPetal() {
    return {
      type: "petal",
      x: random(0, width),
      y: random(-height * 0.2, -20),
      size: random(8, 16),
      speedY: random(0.6, 1.8),
      speedX: random(-0.4, 0.4),
      rotation: random(0, Math.PI * 2),
      spin: random(-0.03, 0.03),
      opacity: random(0.25, 0.65),
      color: colors[Math.floor(Math.random() * colors.length)],
      sway: random(0.5, 2),
      phase: random(0, Math.PI * 2),
    };
  }

  function createSparkle() {
    return {
      type: "sparkle",
      x: random(0, width),
      y: random(0, height),
      size: random(1, 3),
      speedY: random(-0.2, 0.2),
      speedX: random(-0.3, 0.3),
      opacity: random(0.1, 0.7),
      pulse: random(0.02, 0.05),
      phase: random(0, Math.PI * 2),
      color: colors[Math.floor(Math.random() * colors.length)],
    };
  }

  function initParticles() {
    particles = [];
    const petalCount = Math.min(45, Math.floor(width / 18));
    const sparkleCount = Math.min(60, Math.floor(width / 12));

    for (let i = 0; i < petalCount; i++) {
      const p = createPetal();
      p.y = random(-height, height);
      particles.push(p);
    }
    for (let i = 0; i < sparkleCount; i++) {
      particles.push(createSparkle());
    }
  }

  function drawPetal(p) {
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rotation);
    ctx.globalAlpha = p.opacity;

    const grad = ctx.createLinearGradient(-p.size, -p.size, p.size, p.size);
    grad.addColorStop(0, p.color);
    grad.addColorStop(1, "rgba(255, 215, 0, 0.2)");
    ctx.fillStyle = grad;

    ctx.beginPath();
    ctx.moveTo(0, -p.size * 0.6);
    ctx.bezierCurveTo(p.size * 0.5, -p.size * 0.4, p.size * 0.6, p.size * 0.2, 0, p.size * 0.5);
    ctx.bezierCurveTo(-p.size * 0.6, p.size * 0.2, -p.size * 0.5, -p.size * 0.4, 0, -p.size * 0.6);
    ctx.fill();

    ctx.restore();
  }

  function drawSparkle(p, time) {
    const alpha = p.opacity * (0.5 + 0.5 * Math.sin(time * p.pulse + p.phase));
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = p.color;
    ctx.shadowBlur = 8;
    ctx.shadowColor = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function update(time) {
    ctx.clearRect(0, 0, width, height);

    particles.forEach(function (p) {
      if (p.type === "petal") {
        p.y += p.speedY;
        p.x += p.speedX + Math.sin(time * 0.001 + p.phase) * p.sway * 0.02;
        p.rotation += p.spin;

        if (p.y > height + 30) {
          Object.assign(p, createPetal());
        }
        drawPetal(p);
      } else {
        p.x += p.speedX;
        p.y += p.speedY;

        if (p.x < -10) p.x = width + 10;
        if (p.x > width + 10) p.x = -10;
        if (p.y < -10) p.y = height + 10;
        if (p.y > height + 10) p.y = -10;

        drawSparkle(p, time);
      }
    });

    rafId = requestAnimationFrame(update);
  }

  function startParticles() {
    resize();
    initParticles();
    if (rafId) cancelAnimationFrame(rafId);
    rafId = requestAnimationFrame(update);
  }

  onLoaderComplete = startParticles;

  window.addEventListener("resize", function () {
    if (loaderDone) startParticles();
  });
})();
