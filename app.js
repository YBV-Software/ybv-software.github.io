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
  // 1. Sync Donation Goal Across Roadmap Strip & Support Popover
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
  // 2. Verify & Install Trust Drawer (SHA-256 + SmartScreen Guide)
  // =========================================================================
  function initTrustDrawer() {
    const toggle = document.getElementById("trust-drawer-toggle");
    const panel = document.getElementById("trust-drawer-panel");
    const copySha = document.getElementById("copy-sha256-btn");

    wireCopyButton(copySha, "Copy SHA-256", "Copied!");

    if (!toggle || !panel) {
      return;
    }

    toggle.addEventListener("click", () => {
      const expanded = toggle.getAttribute("aria-expanded") === "true";
      toggle.setAttribute("aria-expanded", String(!expanded));
      panel.hidden = expanded;
    });
  }

  // =========================================================================
  // 3. Interactive Orpheus App Window (Real Screenshot Mode Tabs)
  // =========================================================================
  function initAppWindowTabs() {
    const MODES = {
      studio: {
        src: "assets/orpheus-studio-mode.jpg",
        alt: "Orpheus Studio Mode desktop workspace showing Project bin, Program monitor, local Whisper AI Subtitles, Auto-Cut Silence controls, and multi-track timeline",
        file: "Studio Mode \u2022 VOD_12h_Session.orph",
        chip: "STUDIO MODE \u2022 MULTI-TRACK + LOCAL AI",
        desc: "Real Windows screenshot \u2014 Whisper Large v3 Turbo & Auto-Cut Silence running locally",
      },
      creator: {
        src: "assets/orpheus-creator-mode.jpg",
        alt: "Orpheus Creator Mode showing AI prompt bar, 9:16 Shorts framing, local Whisper subtitles, and bold hooks",
        file: "Creator Mode \u2022 Shorts_9x16_Workflow.orph",
        chip: "CREATOR MODE \u2022 9:16 SHORTS & AI PROMPTS",
        desc: "One-click 9:16 vertical framing, Game Stream layouts, and offline Whisper captions",
      },
      import: {
        src: "assets/orpheus-import.jpg",
        alt: "Orpheus Media Import screen showing drag-and-drop file dropzone and starter media bin",
        file: "Media Import \u2022 Drag & Drop Local Footage",
        chip: "MEDIA IMPORT \u2022 INSTANT LOCAL INGEST",
        desc: "Drop multi-gigabyte MP4, MOV, MKV, WAV, or PNG assets with zero cloud upload",
      },
      home: {
        src: "assets/orpheus-home.jpg",
        alt: "Orpheus Home Screen showing Creator Mode, Studio Mode, and Recent Projects",
        file: "Home \u2022 Launch Creator or Studio Workspace",
        chip: "HOME SCREEN \u2022 CREATOR & STUDIO MODES",
        desc: "Jump straight into Creator Mode for fast Shorts or Studio Mode for full NLE timelines",
      },
    };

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
  // 4. Interactive Scrubbable 12-Hour VOD Timeline Bar
  // =========================================================================
  function initTimelineScrubber() {
    const range = document.getElementById("timeline-scrubber");
    const playhead = document.getElementById("scrub-playhead");
    const tcEl = document.getElementById("scrubber-timecode");
    const railTcEl = document.getElementById("rail-timecode");
    const railCutEl = document.getElementById("rail-cut-status");
    const statePill = document.getElementById("scrubber-state-pill");
    const captionEl = document.getElementById("live-caption-text");
    const silenceBtn = document.getElementById("silence-toggle");
    const savedMetric = document.getElementById("saved-metric");
    const tracksEl = document.getElementById("scrub-tracks");
    const cueButtons = Array.from(document.querySelectorAll("[data-cue]"));

    if (!range || !playhead) {
      return;
    }

    let autoCutEnabled = true;

    // Silence ranges in permille (0..1000 matching CSS percentages 17-26%, 48-59%, 77-85%)
    const SILENCE_SPANS = [
      [170, 260],
      [480, 590],
      [770, 850],
    ];

    const CAPTIONS = [
      { max: 170, text: "\u201CWelcome back everyone \u2014 12-hour stream recorded locally in OBS.\u201D" },
      { max: 260, silence: true, text: "[Dead air detected: -46m 12s AFK pause \u2014 auto-skipped by Rust engine]" },
      { max: 480, text: "\u201CZero frame drops scrubbing 4 hours deep into a 12h VOD.\u201D" },
      { max: 590, silence: true, text: "[Dead air detected: -1h 19m queue downtime \u2014 removed automatically]" },
      { max: 770, text: "\u201COffline Whisper captions aligned frame-accurately with 0ms cloud upload.\u201D" },
      { max: 850, silence: true, text: "[Dead air detected: -57m break \u2014 trimmed cleanly with 80ms padding]" },
      { max: 1001, text: "\u201CExport straight to MP4, Premiere/Resolve .xml, VEGAS .edl, or .srt.\u201D" },
    ];

    function formatTimecode(permille) {
      const totalSeconds = Math.round((permille / 1000) * 12 * 3600);
      const hrs = Math.floor(totalSeconds / 3600);
      const mins = Math.floor((totalSeconds % 3600) / 60);
      const secs = totalSeconds % 60;
      const pad = (n) => String(n).padStart(2, "0");
      return `${pad(hrs)}:${pad(mins)}:${pad(secs)}`;
    }

    function updateScrubber(val) {
      const num = Math.min(1000, Math.max(0, Number(val) || 0));
      const pct = (num / 10).toFixed(1);
      // Playhead sits within the track lane (width calc(100% - 48px) starting at 48px)
      playhead.style.left = `calc((100% - 48px) * ${(num / 1000).toFixed(4)})`;

      const tc = formatTimecode(num);
      if (tcEl) tcEl.textContent = tc;
      if (railTcEl) railTcEl.textContent = `${tc}:00`;

      const inSilence = SILENCE_SPANS.some(([start, end]) => num >= start && num <= end);
      if (statePill) {
        if (inSilence) {
          statePill.textContent = autoCutEnabled ? "DEAD AIR CUT" : "SILENCE PAUSE";
          statePill.classList.add("is-silence");
        } else {
          statePill.textContent = "SPEECH ACTIVE";
          statePill.classList.remove("is-silence");
        }
      }

      const cue = CAPTIONS.find((c) => num <= c.max) || CAPTIONS[CAPTIONS.length - 1];
      if (captionEl) {
        if (cue.silence && !autoCutEnabled) {
          captionEl.textContent = "[Silent pause preserved \u2014 enable Auto-Cut Silence to trim automatically]";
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
          savedMetric.textContent = autoCutEnabled ? "-3h 48m dead air" : "0m trimmed (raw VOD)";
        }
        if (railCutEl) {
          railCutEl.textContent = autoCutEnabled ? "SILENCE CUT: ON" : "SILENCE CUT: OFF";
        }
        updateScrubber(range.value);
      });
    }

    cueButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        const targetVal = btn.getAttribute("data-cue");
        if (targetVal !== null) {
          range.value = targetVal;
          updateScrubber(targetVal);
        }
      });
    });

    updateScrubber(range.value);
  }

  // =========================================================================
  // 5. Interactive 03. Interoperable Output Export Pipeline Diagram
  // =========================================================================
  function initExportPipeline() {
    const TARGETS = {
      xml: {
        filename: "vod_cut_sequence.xml",
        spec: "XMEML v4 \u2022 NON-DESTRUCTIVE TIMELINE",
        title: "Premiere Pro & DaVinci Resolve (.xml)",
        desc: "Import your entire silence-trimmed timeline directly into Adobe Premiere Pro or DaVinci Resolve without re-encoding your original 12-hour recording.",
        snippet: `<xmeml version="4">
  <sequence id="orpheus-vod-01">
    <name>VOD_12h_AutoCut</name>
    <rate><timebase>60</timebase></rate>
    <clipitem id="clip-001">
      <start>0</start><end>14820</end> <!-- dead air removed -->
    </clipitem>
  </sequence>
</xmeml>`,
        steps: [
          "Run Auto-Cut Silence & Whisper captions inside Orpheus.",
          "Export sequence as <code>.xml</code> (xmeml v4) in under a second.",
          "Open Premiere Pro or Resolve \u2192 <strong>File \u2192 Import</strong> to resume grading or VFX.",
        ],
      },
      edl: {
        filename: "vod_cut_sequence.edl",
        spec: "CMX 3600 \u2022 FRAME-ACCURATE EDIT LIST",
        title: "VEGAS Pro (.edl)",
        desc: "Standard CMX 3600 edit decision list with exact timecode cut points, engineered for clean handoff into VEGAS Pro and broadcast finishing tools.",
        snippet: `TITLE: ORPHEUS_VOD_12H_CUT
FCM: NON-DROP FRAME

001  AX       V     C        00:00:00:00 00:14:22:12 00:00:00:00 00:14:22:12
* FROM CLIP NAME: STREAM_VOD_RAW.MP4
002  AX       V     C        00:21:08:04 00:48:15:20 00:14:22:12 00:41:29:28`,
        steps: [
          "Trim dead air and mark highlight ranges on the Orpheus timeline.",
          "Choose <strong>Export \u2192 VEGAS Pro (.edl)</strong> for an instant CMX 3600 list.",
          "Open VEGAS Pro \u2192 <strong>File \u2192 Open</strong> and point directly to your raw VOD media.",
        ],
      },
      srt: {
        filename: "whisper_captions.srt",
        spec: "SUBRIP UTF-8 \u2022 OFFLINE WHISPER ASR",
        title: "Universal Subtitles (.srt)",
        desc: "Frame-accurate captions generated locally via Whisper (GPU or CPU). Ready for YouTube uploads, Premiere/Resolve caption tracks, or burned-in Shorts.",
        snippet: `1
00:00:04,200 --> 00:00:07,850
Welcome back — twelve-hour VOD loaded in Rust.

2
00:00:07,920 --> 00:00:11,400
Every dead-air pause cut automatically, 100% offline.`,
        steps: [
          "Pick Whisper model & language once — stored locally on disk.",
          "Generate Bold Pop-In, Reels, or Standard sentence captions offline.",
          "Export <code>.srt</code> for YouTube, DaVinci Resolve, Premiere Pro, or VLC.",
        ],
      },
      mp4: {
        filename: "VOD_Highlights_1080p60.mp4",
        spec: "H.264 / HEVC \u2022 ZERO WATERMARKS",
        title: "Direct Render (.mp4)",
        desc: "Skip external NLEs completely when you just need a fast, clean upload-ready MP4 with color grading, transitions, and burned-in captions.",
        snippet: `ORPHEUS NATIVE RENDER PIPELINE
Codec:      H.264 / HEVC (Hardware Accelerated)
Resolution: 1920x1080 @ 60fps  |  9:16 Vertical Shorts
Audio:      AAC-LC 48 kHz Stereo
Watermarks: None (0%)  |  Cloud Uploads: 0 bytes`,
        steps: [
          "Finish cuts, 9:16 Smart Reframing, color grading, and captions in Orpheus.",
          "Click <strong>Export</strong> and pick MP4 quality preset (H.264 / HEVC).",
          "Save locally at full hardware speed — ready to upload immediately.",
        ],
      },
    };

    const buttons = Array.from(document.querySelectorAll("[data-export]"));
    const panel = document.getElementById("pipeline-inspector");
    const filenameEl = document.getElementById("inspector-filename");
    const specEl = document.getElementById("inspector-spec");
    const snippetEl = document.getElementById("inspector-snippet");
    const titleEl = document.getElementById("inspector-title");
    const descEl = document.getElementById("inspector-desc");
    const stepsEl = document.getElementById("inspector-steps");

    if (!buttons.length || !panel) {
      return;
    }

    function selectExport(key) {
      const cfg = TARGETS[key];
      if (!cfg) {
        return;
      }
      buttons.forEach((btn) => {
        const active = btn.getAttribute("data-export") === key;
        btn.classList.toggle("is-active", active);
        btn.setAttribute("aria-selected", String(active));
        if (active) {
          panel.setAttribute("aria-labelledby", btn.id);
        }
      });

      if (filenameEl) filenameEl.textContent = cfg.filename;
      if (specEl) specEl.textContent = cfg.spec;
      if (snippetEl) snippetEl.textContent = cfg.snippet;
      if (titleEl) titleEl.textContent = cfg.title;
      if (descEl) descEl.textContent = cfg.desc;
      if (stepsEl) {
        stepsEl.innerHTML = cfg.steps.map((s) => `<li>${s}</li>`).join("");
      }
    }

    buttons.forEach((btn) => {
      btn.addEventListener("click", () => {
        selectExport(btn.getAttribute("data-export"));
      });
    });
  }

  // =========================================================================
  // 6. Support YBV Popover (Triggered from Roadmap Strip & Footer)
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

      // Open upward if not enough space below trigger (typical for footer / bottom roadmap)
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

      const delay = prefersReducedMotion ? 0 : 200;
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
  // 7. Interactive Mouse-Tracking Spotlight Surfaces (rAF throttled)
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
  // 8. Left Telemetry Rail Active Section Tracking
  // =========================================================================
  function initRailScrollSpy() {
    const links = Array.from(document.querySelectorAll("[data-section-link]"));
    if (!links.length || !("IntersectionObserver" in window)) {
      return;
    }

    const sectionIds = links.map((l) => l.getAttribute("data-section-link"));
    const targets = sectionIds
      .map((id) => document.getElementById(id))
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
  initTrustDrawer();
  initAppWindowTabs();
  initTimelineScrubber();
  initExportPipeline();
  initSupportPopover();
  initSpotlights();
  initRailScrollSpy();
})();
