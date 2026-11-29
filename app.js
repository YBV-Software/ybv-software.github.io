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
  // Shared Clipboard Helper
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
  // 1. Sync Donation Goal Across Roadmap Section & Support Popover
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
  // 2. Interactive Flagship App Preview Window (Preloaded Real Screenshots)
  // =========================================================================
  function initAppWindowTabs() {
    const MODES = {
      studio: {
        src: "assets/orpheus-studio-mode.jpg",
        alt: "Orpheus Studio Mode desktop workspace showing Project bin, Program monitor, local Auto Subtitles, Auto-Cut Silence controls, and multi-track timeline",
        file: "Studio Mode \u2022 Main_Edit.orph",
        chip: "FLAGSHIP APP \u2022 ORPHEUS STUDIO MODE",
        desc: "Real Windows screenshot \u2014 Auto Subtitles & Auto-Cut Silence running locally",
      },
      creator: {
        src: "assets/orpheus-creator-mode.jpg",
        alt: "Orpheus Creator Mode showing AI prompt bar, smart 9:16 vertical framing, local Auto Subtitles, and bold title hooks",
        file: "Creator Mode \u2022 Vertical_Clips.orph",
        chip: "ORPHEUS CREATOR MODE \u2022 9:16 CLIPS & HOOKS",
        desc: "Convert widescreen videos into vertical clips with local subtitles and title hooks in seconds",
      },
      import: {
        src: "assets/orpheus-import.jpg",
        alt: "Orpheus Media Import screen showing drag-and-drop file dropzone and starter media bin",
        file: "Media Import \u2022 Drag & Drop Local Files",
        chip: "MEDIA IMPORT \u2022 INSTANT LOCAL INGEST",
        desc: "Drop your MP4, MOV, MKV, WAV, or PNG files straight from disk with zero cloud upload",
      },
      home: {
        src: "assets/orpheus-home.jpg",
        alt: "Orpheus Home Screen showing Creator Mode, Studio Mode, and Recent Projects",
        file: "Home \u2022 Pick Creator or Studio Mode",
        chip: "HOME SCREEN \u2022 CREATOR & STUDIO MODES",
        desc: "Choose Creator Mode for quick social clips or Studio Mode for full multi-track editing",
      },
    };

    // Preload all workspace mode screenshots for instantaneous zero-flicker switching
    Object.values(MODES).forEach((m) => {
      const preload = new Image();
      preload.src = m.src;
    });

    const tabs = Array.from(document.querySelectorAll("[data-mode]"));
    const img = document.getElementById("app-stage-img");
    const fileLabel = document.getElementById("window-file-label");
    const chip = document.getElementById("stage-mode-chip");
    const desc = document.getElementById("stage-mode-desc");
    const panel = document.getElementById("app-stage-panel");

    if (!tabs.length || !img) {
      return;
    }

    function activateMode(modeKey) {
      const mode = MODES[modeKey];
      if (!mode) {
        return;
      }

      tabs.forEach((tab) => {
        const active = tab.getAttribute("data-mode") === modeKey;
        tab.classList.toggle("is-active", active);
        tab.setAttribute("aria-selected", String(active));
        if (active && panel) {
          panel.setAttribute("aria-labelledby", tab.id);
        }
      });

      img.src = mode.src;
      img.alt = mode.alt;
      if (fileLabel) fileLabel.textContent = mode.file;
      if (chip) chip.textContent = mode.chip;
      if (desc) desc.textContent = mode.desc;
    }

    tabs.forEach((tab) => {
      tab.addEventListener("click", () => {
        activateMode(tab.getAttribute("data-mode"));
      });
    });
  }

  // =========================================================================
  // 3. User-Friendly Interactive Timeline Preview
  // =========================================================================
  function initTimelineScrubber() {
    const range = document.getElementById("timeline-scrubber");
    const playhead = document.getElementById("scrub-playhead");
    const tcEl = document.getElementById("scrubber-timecode");
    const statePill = document.getElementById("scrubber-state-pill");
    const captionEl = document.getElementById("live-caption-text");
    const silenceBtn = document.getElementById("silence-toggle");
    const savedMetric = document.getElementById("saved-metric");
    const tracksEl = document.getElementById("scrub-tracks");
    const nextCutBtn = document.getElementById("next-cut-btn");

    if (!range || !playhead) {
      return;
    }

    let autoCutEnabled = true;

    const SILENCE_SPANS = [
      [170, 260],
      [480, 590],
      [770, 850],
    ];

    const CUT_POINTS = [215, 350, 535, 675, 810, 915];

    const CAPTIONS = [
      { max: 170, text: "\u201CWelcome back \u2014 edit YouTube videos, podcasts, or quick clips right on your PC.\u201D" },
      { max: 260, silence: true, text: "[Silent pause spotted \u2014 automatically trimmed by Auto-Cut Silence]" },
      { max: 480, text: "\u201CSmooth scrubbing across long edits, podcasts, or quick clips.\u201D" },
      { max: 590, silence: true, text: "[Long break detected \u2014 removed cleanly with natural breathing room]" },
      { max: 770, text: "\u201CAuto Subtitles generated locally on your computer with zero internet needed.\u201D" },
      { max: 850, silence: true, text: "[Quiet gap skipped automatically to keep pacing tight]" },
      { max: 1001, text: "\u201CReady to export to MP4, Premiere, DaVinci Resolve, VEGAS, or .srt.\u201D" },
    ];

    const SAMPLE_TOTAL_SECONDS = 3200;

    function formatTimecode(permille) {
      const totalSeconds = Math.round((permille / 1000) * SAMPLE_TOTAL_SECONDS);
      const hrs = Math.floor(totalSeconds / 3600);
      const mins = Math.floor((totalSeconds % 3600) / 60);
      const secs = totalSeconds % 60;
      const pad = (n) => String(n).padStart(2, "0");
      return `${pad(hrs)}:${pad(mins)}:${pad(secs)}`;
    }

    function updateScrubber(val) {
      const num = Math.min(1000, Math.max(0, Number(val) || 0));
      const pct = (num / 10).toFixed(1);
      playhead.style.left = `calc((100% - 48px) * ${(num / 1000).toFixed(4)})`;

      const tc = formatTimecode(num);
      if (tcEl) tcEl.textContent = tc;

      const inSilence = SILENCE_SPANS.some(([start, end]) => num >= start && num <= end);
      if (statePill) {
        if (inSilence) {
          statePill.textContent = autoCutEnabled ? "PAUSE CUT" : "SILENT PAUSE";
          statePill.classList.add("is-silence");
        } else {
          statePill.textContent = "SPEAKING";
          statePill.classList.remove("is-silence");
        }
      }

      const cue = CAPTIONS.find((c) => num <= c.max) || CAPTIONS[CAPTIONS.length - 1];
      if (captionEl) {
        if (cue.silence && !autoCutEnabled) {
          captionEl.textContent = "[Silent pause kept \u2014 turn on Auto-Cut Silence to trim it automatically]";
        } else {
          captionEl.textContent = cue.text;
        }
      }

      range.setAttribute("aria-valuetext", `${tc} (${pct}%)`);
    }

    range.addEventListener("input", (event) => {
      updateScrubber(event.target.value);
    });

    if (silenceBtn) {
      silenceBtn.addEventListener("click", () => {
        autoCutEnabled = !autoCutEnabled;
        silenceBtn.classList.toggle("is-active", autoCutEnabled);
        silenceBtn.setAttribute("aria-pressed", String(autoCutEnabled));
        const labelSpan = silenceBtn.querySelector("span:last-child");
        if (labelSpan) {
          labelSpan.textContent = autoCutEnabled ? "Auto-Cut Silence: ON" : "Auto-Cut Silence: OFF";
        }
        if (tracksEl) {
          tracksEl.classList.toggle("is-silence-off", !autoCutEnabled);
        }
        if (savedMetric) {
          savedMetric.textContent = autoCutEnabled ? "3 pauses removed" : "All pauses kept";
        }
        updateScrubber(range.value);
      });
    }

    if (nextCutBtn) {
      nextCutBtn.addEventListener("click", () => {
        const current = Number(range.value) || 0;
        const next = CUT_POINTS.find((pt) => pt > current + 8) ?? CUT_POINTS[0];
        range.value = String(next);
        updateScrubber(next);
      });
    }

    updateScrubber(range.value);
  }

  // =========================================================================
  // 4. Support YBV Popover (Triggered from Roadmap Section & Footer)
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
  // 5. Interactive Mouse-Tracking Spotlight Surfaces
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
  // 6. Left Studio Rail Section Tracking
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
  initAppWindowTabs();
  initTimelineScrubber();
  initSupportPopover();
  initSpotlights();
  initRailScrollSpy();
})();
