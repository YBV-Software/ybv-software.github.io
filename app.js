(() => {
  "use strict";

  // =========================================================================
  // Configurable Donation Goal (Next YBV Tool: Free AI Website Generator)
  // =========================================================================
  const DONATION_GOAL_CURRENT_EUR = 0;
  const DONATION_GOAL_TARGET_EUR = 150;

  const REDUCED_MOTION = window.matchMedia("(prefers-reduced-motion: reduce)");
  let prefersReducedMotion = REDUCED_MOTION.matches;
  REDUCED_MOTION.addEventListener("change", (event) => {
    prefersReducedMotion = event.matches;
  });

  // =========================================================================
  // Clipboard Utility
  // =========================================================================
  async function copyToClipboard(text) {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(ta);
    return ok;
  }

  function wireCopyButton(button, defaultLabel, copiedLabel = "Copied!") {
    if (!button) {
      return;
    }
    let timer = null;
    button.addEventListener("click", async () => {
      const text = button.getAttribute("data-copy-text") || "";
      if (!text) {
        return;
      }
      try {
        await copyToClipboard(text);
        button.textContent = copiedLabel;
        button.classList.add("is-copied");
        if (timer) {
          window.clearTimeout(timer);
        }
        timer = window.setTimeout(() => {
          button.textContent = defaultLabel;
          button.classList.remove("is-copied");
        }, 2000);
      } catch {
        button.textContent = "Copy failed";
      }
    });
  }

  // =========================================================================
  // 1. Sync Donation Goal Across Suite & Support Popover
  // =========================================================================
  function initDonationGoal() {
    const target = Math.max(1, Number(DONATION_GOAL_TARGET_EUR) || 150);
    const current = Math.max(0, Number(DONATION_GOAL_CURRENT_EUR) || 0);
    const ratio = Math.min(1, current / target);
    const label = `\u20AC${current} / \u20AC${target}`;

    document.querySelectorAll("[data-goal-amount]").forEach((el) => {
      el.textContent = label;
    });
    document.querySelectorAll("[data-goal-fill]").forEach((el) => {
      el.style.transform = `scaleX(${ratio})`;
    });

    const bar = document.getElementById("donation-goal-bar");
    if (bar) {
      bar.setAttribute("aria-valuemax", String(target));
      bar.setAttribute("aria-valuenow", String(current));
    }
  }

  // =========================================================================
  // 2. Hero Interactive YBV Project Switcher (Orpheus / Apollo / WebGen)
  // =========================================================================
  function initProjectSwitcher() {
    const tabs = Array.from(document.querySelectorAll("[data-project]"));
    const panels = Array.from(document.querySelectorAll("[data-project-panel]"));

    if (!tabs.length || !panels.length) {
      return;
    }

    function activateProject(key) {
      tabs.forEach((tab) => {
        const active = tab.getAttribute("data-project") === key;
        tab.classList.toggle("is-active", active);
        tab.setAttribute("aria-selected", String(active));
      });

      panels.forEach((panel) => {
        const active = panel.getAttribute("data-project-panel") === key;
        panel.hidden = !active;
      });
    }

    tabs.forEach((tab) => {
      tab.addEventListener("click", () => {
        activateProject(tab.getAttribute("data-project"));
      });
    });
  }

  // =========================================================================
  // 3. Support YBV Popover (Triggered from Project Switcher, Suite & Footer)
  // =========================================================================
  function initSupportPopover() {
    const popover = document.getElementById("donations-popover");
    const closeBtn = document.getElementById("donations-close");
    const copyRevolut = document.getElementById("copy-revolut-btn");
    const triggers = Array.from(document.querySelectorAll("[data-donations-trigger]"));

    wireCopyButton(copyRevolut, "Copy", "Copied!");

    if (!popover || !triggers.length) {
      return;
    }

    let activeTrigger = null;
    let isOpen = false;
    let hideTimer = null;

    function positionPopover(trigger) {
      const rect = trigger.getBoundingClientRect();
      const popWidth = Math.min(332, window.innerWidth - 24);
      const popHeight = popover.offsetHeight || 420;
      const margin = 12;

      let left = rect.right - popWidth;
      if (left < margin) {
        left = margin;
      }
      if (left + popWidth > window.innerWidth - margin) {
        left = window.innerWidth - popWidth - margin;
      }

      const spaceBelow = window.innerHeight - rect.bottom;
      let top;
      if (spaceBelow >= popHeight + 16) {
        top = rect.bottom + 10;
      } else {
        top = Math.max(76, rect.top - popHeight - 10);
      }

      popover.style.left = `${Math.round(left)}px`;
      popover.style.top = `${Math.round(top)}px`;
    }

    function openPopover(trigger) {
      if (hideTimer) {
        window.clearTimeout(hideTimer);
        hideTimer = null;
      }
      activeTrigger = trigger;
      isOpen = true;

      triggers.forEach((t) => t.setAttribute("aria-expanded", String(t === trigger)));
      popover.hidden = false;
      positionPopover(trigger);
      void popover.offsetWidth;
      popover.classList.add("is-open");
    }

    function closePopover(restoreFocus = false) {
      if (!isOpen) {
        return;
      }
      isOpen = false;
      popover.classList.remove("is-open");
      triggers.forEach((t) => t.setAttribute("aria-expanded", "false"));

      const delay = prefersReducedMotion ? 0 : 180;
      hideTimer = window.setTimeout(() => {
        if (!isOpen) {
          popover.hidden = true;
        }
      }, delay);

      if (restoreFocus && activeTrigger) {
        activeTrigger.focus();
      }
    }

    triggers.forEach((trigger) => {
      trigger.addEventListener("click", (event) => {
        event.stopPropagation();
        if (isOpen && activeTrigger === trigger) {
          closePopover(false);
        } else {
          openPopover(trigger);
        }
      });
    });

    if (closeBtn) {
      closeBtn.addEventListener("click", () => closePopover(true));
    }

    document.addEventListener("click", (event) => {
      if (!isOpen) {
        return;
      }
      const clickedTrigger = triggers.some((t) => t.contains(event.target));
      if (!popover.contains(event.target) && !clickedTrigger) {
        closePopover(false);
      }
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && isOpen) {
        closePopover(true);
      }
    });

    window.addEventListener("resize", () => {
      if (isOpen && activeTrigger) {
        positionPopover(activeTrigger);
      }
    }, { passive: true });
  }

  // =========================================================================
  // 4. Interactive Mouse-Tracking Spotlight Surfaces
  // =========================================================================
  function initSpotlights() {
    const els = Array.from(document.querySelectorAll("[data-spotlight]"));
    if (!els.length || !window.matchMedia("(pointer: fine)").matches) {
      return;
    }

    els.forEach((el) => {
      let rafId = null;
      let mx = 0;
      let my = 0;

      el.addEventListener("pointermove", (event) => {
        if (prefersReducedMotion) {
          return;
        }
        const rect = el.getBoundingClientRect();
        mx = event.clientX - rect.left;
        my = event.clientY - rect.top;
        if (rafId === null) {
          rafId = window.requestAnimationFrame(() => {
            el.style.setProperty("--mx", `${mx.toFixed(1)}px`);
            el.style.setProperty("--my", `${my.toFixed(1)}px`);
            rafId = null;
          });
        }
      }, { passive: true });
    });
  }

  // =========================================================================
  // 5. Left Studio Rail ScrollSpy
  // =========================================================================
  function initRailScrollSpy() {
    const links = Array.from(document.querySelectorAll("[data-section-link]"));
    if (!links.length || !("IntersectionObserver" in window)) {
      return;
    }

    const targets = links
      .map((l) => document.getElementById(l.getAttribute("data-section-link")))
      .filter(Boolean);

    if (!targets.length) {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) {
            return;
          }
          const activeId = entry.target.id;
          links.forEach((link) => {
            link.classList.toggle("is-active", link.getAttribute("data-section-link") === activeId);
          });
        });
      },
      { rootMargin: "-25% 0px -60% 0px", threshold: 0.01 }
    );

    targets.forEach((target) => observer.observe(target));
  }

  // =========================================================================
  // Bootstrap
  // =========================================================================
  initDonationGoal();
  initProjectSwitcher();
  initSupportPopover();
  initSpotlights();
  initRailScrollSpy();
})();
