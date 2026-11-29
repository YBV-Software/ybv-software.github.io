(() => {
  "use strict";

  // =========================================================================
  // Configurable Donation Goal (Next YBV Tool: Free AI Website Generator)
  // =========================================================================
  const DONATION_GOAL_CURRENT_EUR = 0;
  const DONATION_GOAL_TARGET_EUR = 150;

  const REDUCED_MOTION_QUERY = window.matchMedia("(prefers-reduced-motion: reduce)");
  let prefersReducedMotion = REDUCED_MOTION_QUERY.matches;
  REDUCED_MOTION_QUERY.addEventListener("change", (event) => {
    prefersReducedMotion = event.matches;
  });

  // =========================================================================
  // 1. Sync Donation Goal Progress Across Popover & Roadmap Card
  // =========================================================================
  function initDonationGoal() {
    const safeTarget = Math.max(1, Number(DONATION_GOAL_TARGET_EUR) || 150);
    const safeCurrent = Math.max(0, Number(DONATION_GOAL_CURRENT_EUR) || 0);
    const ratio = Math.min(1, safeCurrent / safeTarget);
    const labelText = `\u20AC${safeCurrent} / \u20AC${safeTarget}`;

    const amountEl = document.getElementById("donation-goal-amount");
    const barEl = document.getElementById("donation-goal-bar");
    const fillEl = document.getElementById("donation-goal-fill");

    if (amountEl) {
      amountEl.textContent = labelText;
    }
    if (barEl) {
      barEl.setAttribute("aria-valuemax", String(safeTarget));
      barEl.setAttribute("aria-valuenow", String(safeCurrent));
    }
    if (fillEl) {
      // Visual hairline hint when 0% so progress track feels crisp, exact scale when > 0
      fillEl.style.transform = `scaleX(${ratio})`;
    }

    document.querySelectorAll("[data-goal-amount]").forEach((el) => {
      el.textContent = labelText;
    });
    document.querySelectorAll("[data-goal-fill]").forEach((el) => {
      el.style.transform = `scaleX(${ratio})`;
    });
  }

  // =========================================================================
  // 2. Anchored Donations Popover + Clipboard Copy
  // =========================================================================
  function initDonationsPopover() {
    const toggleBtn = document.getElementById("donations-toggle");
    const popover = document.getElementById("donations-popover");
    const closeBtn = document.getElementById("donations-close");
    const copyBtn = document.getElementById("copy-revolut-btn");
    const anchor = document.getElementById("donations-anchor");

    if (!toggleBtn || !popover || !anchor) {
      return;
    }

    let isOpen = false;
    let hideTimer = null;

    function openPopover() {
      if (hideTimer) {
        window.clearTimeout(hideTimer);
        hideTimer = null;
      }
      popover.hidden = false;
      toggleBtn.setAttribute("aria-expanded", "true");
      isOpen = true;

      // Trigger GPU transition on next frame
      window.requestAnimationFrame(() => {
        popover.classList.add("is-open");
      });
    }

    function closePopover(restoreFocus = false) {
      if (!isOpen) {
        return;
      }
      isOpen = false;
      popover.classList.remove("is-open");
      toggleBtn.setAttribute("aria-expanded", "false");

      const delay = prefersReducedMotion ? 0 : 220;
      hideTimer = window.setTimeout(() => {
        if (!isOpen) {
          popover.hidden = true;
        }
      }, delay);

      if (restoreFocus) {
        toggleBtn.focus();
      }
    }

    toggleBtn.addEventListener("click", (event) => {
      event.stopPropagation();
      if (isOpen) {
        closePopover(false);
      } else {
        openPopover();
      }
    });

    if (closeBtn) {
      closeBtn.addEventListener("click", () => closePopover(true));
    }

    // Buttons elsewhere on the page (e.g., Roadmap Goal card) open the Donations popover
    document.querySelectorAll("[data-open-donations]").forEach((trigger) => {
      trigger.addEventListener("click", (event) => {
        event.stopPropagation();
        openPopover();
        if (closeBtn) {
          closeBtn.focus({ preventScroll: true });
        }
      });
    });

    // Click outside dismisses popover
    document.addEventListener("click", (event) => {
      if (isOpen && !anchor.contains(event.target)) {
        closePopover(false);
      }
    });

    // Escape key dismisses popover
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && isOpen) {
        closePopover(true);
      }
    });

    // One-click copy with "Copied!" feedback
    if (copyBtn) {
      let copyTimer = null;
      const labelEl = copyBtn.querySelector(".btn-copy__label");

      async function copyText(text) {
        if (navigator.clipboard && window.isSecureContext) {
          await navigator.clipboard.writeText(text);
          return true;
        }
        const tempInput = document.createElement("textarea");
        tempInput.value = text;
        tempInput.setAttribute("readonly", "");
        tempInput.style.position = "fixed";
        tempInput.style.opacity = "0";
        document.body.appendChild(tempInput);
        tempInput.select();
        const ok = document.execCommand("copy");
        document.body.removeChild(tempInput);
        return ok;
      }

      copyBtn.addEventListener("click", async () => {
        const text = copyBtn.getAttribute("data-copy-text") || "https://revolut.me/yanismkbt";
        try {
          await copyText(text);
          if (labelEl) {
            labelEl.textContent = "Copied!";
          }
          copyBtn.classList.add("is-copied");
          if (copyTimer) {
            window.clearTimeout(copyTimer);
          }
          copyTimer = window.setTimeout(() => {
            if (labelEl) {
              labelEl.textContent = "Copy";
            }
            copyBtn.classList.remove("is-copied");
          }, 2000);
        } catch {
          if (labelEl) {
            labelEl.textContent = "Link";
          }
        }
      });
    }
  }

  // =========================================================================
  // 3. Mouse-Tracking Spotlight Borders on Cards (60fps rAF throttled)
  // =========================================================================
  function initSpotlights() {
    const cards = Array.from(document.querySelectorAll("[data-spotlight]"));
    if (!cards.length) {
      return;
    }

    cards.forEach((card) => {
      let rafId = null;
      let nextX = 0;
      let nextY = 0;

      card.addEventListener("pointermove", (event) => {
        const rect = card.getBoundingClientRect();
        nextX = event.clientX - rect.left;
        nextY = event.clientY - rect.top;

        if (rafId === null) {
          rafId = window.requestAnimationFrame(() => {
            card.style.setProperty("--mx", `${nextX.toFixed(1)}px`);
            card.style.setProperty("--my", `${nextY.toFixed(1)}px`);
            rafId = null;
          });
        }
      }, { passive: true });
    });
  }

  // =========================================================================
  // 4. Magnetic Primary CTAs (GPU transform only, honors reduced motion)
  // =========================================================================
  function initMagneticButtons() {
    const buttons = Array.from(document.querySelectorAll("[data-magnetic]"));
    if (!buttons.length || !window.matchMedia("(pointer: fine)").matches) {
      return;
    }

    buttons.forEach((btn) => {
      btn.addEventListener("pointermove", (event) => {
        if (prefersReducedMotion) {
          return;
        }
        const rect = btn.getBoundingClientRect();
        const relX = (event.clientX - rect.left) / rect.width - 0.5;
        const relY = (event.clientY - rect.top) / rect.height - 0.5;
        const moveX = relX * 8;
        const moveY = relY * 6;
        btn.style.transform = `translate3d(${moveX.toFixed(2)}px, ${moveY.toFixed(2)}px, 0)`;
      }, { passive: true });

      btn.addEventListener("pointerleave", () => {
        btn.style.transform = "";
      }, { passive: true });
    });
  }

  // =========================================================================
  // 5. Scroll-Triggered Reveals (IntersectionObserver)
  // =========================================================================
  function initScrollReveals() {
    const revealEls = Array.from(document.querySelectorAll("[data-reveal]"));
    if (!revealEls.length) {
      return;
    }

    if (prefersReducedMotion || !("IntersectionObserver" in window)) {
      revealEls.forEach((el) => el.classList.add("is-visible"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) {
            return;
          }
          const delay = Number(entry.target.getAttribute("data-reveal-delay") || 0);
          if (delay > 0) {
            entry.target.style.transitionDelay = `${delay}ms`;
          }
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        });
      },
      {
        threshold: 0.12,
        rootMargin: "0px 0px -48px 0px",
      }
    );

    revealEls.forEach((el) => observer.observe(el));
  }

  // =========================================================================
  // 6. Scroll Telemetry Rail, Navbar Polish & Ambient Parallax
  // =========================================================================
  function initScrollEffects() {
    const navbar = document.getElementById("navbar");
    const indicator = document.getElementById("scroll-indicator");
    const readout = document.getElementById("scroll-readout");
    const track = indicator ? indicator.parentElement : null;
    const parallaxEls = Array.from(document.querySelectorAll("[data-parallax]"));

    let ticking = false;

    function updateScroll() {
      ticking = false;
      const scrollY = window.scrollY || window.pageYOffset;

      if (navbar) {
        navbar.classList.toggle("is-scrolled", scrollY > 18);
      }

      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const progress = Math.min(1, Math.max(0, scrollY / maxScroll));

      if (indicator && track) {
        const travel = Math.max(0, track.clientHeight - 2);
        indicator.style.transform = `translate3d(0, ${(progress * travel).toFixed(1)}px, 0)`;
      }
      if (readout) {
        readout.textContent = `${String(Math.round(progress * 100)).padStart(2, "0")}%`;
      }

      if (!prefersReducedMotion) {
        parallaxEls.forEach((el) => {
          const factor = Number(el.getAttribute("data-parallax") || 0);
          const offset = scrollY * factor;
          el.style.transform = `translate3d(0, ${offset.toFixed(1)}px, 0)`;
        });
      }
    }

    function requestUpdate() {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(updateScroll);
      }
    }

    window.addEventListener("scroll", requestUpdate, { passive: true });
    window.addEventListener("resize", requestUpdate, { passive: true });
    updateScroll();
  }

  // =========================================================================
  // 7. Architectural Orbital Hero Canvas (Lightweight 60fps Native 2D)
  // =========================================================================
  function initHeroCanvas() {
    const canvas = document.getElementById("hero-canvas");
    if (!canvas) {
      return;
    }
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      return;
    }

    let width = 0;
    let height = 0;
    let dpr = 1;
    let pointerX = 0;
    let pointerY = 0;
    let smoothX = 0;
    let smoothY = 0;
    let isVisible = true;
    let rafId = null;

    const nodes = [
      { ring: 0, angle: 0.4, speed: 0.00018, size: 2.4, color: "rgba(116, 170, 255, 0.9)" },
      { ring: 0, angle: 3.55, speed: 0.00018, size: 2.0, color: "rgba(255, 255, 255, 0.7)" },
      { ring: 1, angle: 1.7, speed: -0.00014, size: 2.6, color: "rgba(167, 139, 250, 0.85)" },
      { ring: 1, angle: 4.8, speed: -0.00014, size: 2.0, color: "rgba(116, 170, 255, 0.65)" },
      { ring: 2, angle: 0.95, speed: 0.0001, size: 2.4, color: "rgba(52, 211, 153, 0.85)" },
      { ring: 2, angle: 4.1, speed: 0.0001, size: 1.8, color: "rgba(255, 255, 255, 0.55)" },
    ];

    function resize() {
      const rect = canvas.getBoundingClientRect();
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      drawFrame(performance.now());
    }

    function drawFrame(now) {
      ctx.clearRect(0, 0, width, height);

      smoothX += (pointerX - smoothX) * 0.05;
      smoothY += (pointerY - smoothY) * 0.05;

      const cx = width * 0.5 + smoothX * 18;
      const cy = height * 0.5 + smoothY * 12;
      const baseRadius = Math.min(width, height) * 0.34;
      const radii = [baseRadius * 0.78, baseRadius * 1.12, baseRadius * 1.48];

      // Subtle crosshair axes
      ctx.strokeStyle = "rgba(255, 255, 255, 0.035)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(cx - radii[2] - 28, cy);
      ctx.lineTo(cx + radii[2] + 28, cy);
      ctx.moveTo(cx, cy - radii[2] - 28);
      ctx.lineTo(cx, cy + radii[2] + 28);
      ctx.stroke();

      // Concentric orbital drafting rings with precision ticks
      radii.forEach((radius, idx) => {
        ctx.save();
        ctx.translate(cx, cy);
        const rot = prefersReducedMotion ? 0 : now * (idx % 2 === 0 ? 0.000045 : -0.000035);
        ctx.rotate(rot);

        ctx.beginPath();
        ctx.arc(0, 0, radius, 0, Math.PI * 2);
        ctx.strokeStyle = idx === 1 ? "rgba(116, 170, 255, 0.12)" : "rgba(255, 255, 255, 0.065)";
        ctx.lineWidth = 1;
        if (idx === 2) {
          ctx.setLineDash([3, 7]);
        }
        ctx.stroke();
        ctx.setLineDash([]);

        // Degree ticks along ring
        const tickCount = idx === 0 ? 24 : idx === 1 ? 36 : 48;
        ctx.strokeStyle = "rgba(255, 255, 255, 0.14)";
        for (let i = 0; i < tickCount; i++) {
          const theta = (i / tickCount) * Math.PI * 2;
          const isMajor = i % 6 === 0;
          const len = isMajor ? 7 : 3;
          const x1 = Math.cos(theta) * (radius - len);
          const y1 = Math.sin(theta) * (radius - len);
          const x2 = Math.cos(theta) * radius;
          const y2 = Math.sin(theta) * radius;
          ctx.beginPath();
          ctx.moveTo(x1, y1);
          ctx.lineTo(x2, y2);
          ctx.stroke();
        }
        ctx.restore();
      });

      // Orbital luminous telemetry nodes
      nodes.forEach((node) => {
        const radius = radii[node.ring];
        const angle = prefersReducedMotion ? node.angle : node.angle + now * node.speed;
        const x = cx + Math.cos(angle) * radius;
        const y = cy + Math.sin(angle) * radius;

        const glow = ctx.createRadialGradient(x, y, 0, x, y, node.size * 6);
        glow.addColorStop(0, node.color);
        glow.addColorStop(1, "rgba(0, 0, 0, 0)");
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(x, y, node.size * 6, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = node.color;
        ctx.beginPath();
        ctx.arc(x, y, node.size, 0, Math.PI * 2);
        ctx.fill();
      });
    }

    function loop(now) {
      if (!isVisible || prefersReducedMotion) {
        rafId = null;
        return;
      }
      drawFrame(now);
      rafId = window.requestAnimationFrame(loop);
    }

    function startLoop() {
      if (rafId === null && isVisible && !prefersReducedMotion) {
        rafId = window.requestAnimationFrame(loop);
      }
    }

    window.addEventListener("pointermove", (event) => {
      if (prefersReducedMotion) {
        return;
      }
      pointerX = (event.clientX / Math.max(1, window.innerWidth) - 0.5) * 2;
      pointerY = (event.clientY / Math.max(1, window.innerHeight) - 0.5) * 2;
    }, { passive: true });

    if ("IntersectionObserver" in window) {
      const heroObserver = new IntersectionObserver((entries) => {
        isVisible = entries[0] ? entries[0].isIntersecting : true;
        if (isVisible) {
          startLoop();
        }
      }, { threshold: 0.01 });
      heroObserver.observe(canvas);
    }

    window.addEventListener("resize", resize, { passive: true });
    resize();
    startLoop();
  }

  // =========================================================================
  // Bootstrap
  // =========================================================================
  initDonationGoal();
  initDonationsPopover();
  initSpotlights();
  initMagneticButtons();
  initScrollReveals();
  initScrollEffects();
  initHeroCanvas();
})();
