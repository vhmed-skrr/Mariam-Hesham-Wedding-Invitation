import { qs } from "./utils/dom.js";
import { refreshScrollTriggers } from "./scroll.js";

const STORAGE_KEY = "invite_pass_v1";
const SAFETY_TIMEOUT_MS = 60000;
const VISIBILITY_RATIO = 0.6;

let stageEl = null;
let cueEl = null;
let steps = [];
let currentIndex = 0;
let isActive = false;
let isGateOpened = false;
let isUnlockedAll = false;
let showCue = true;
let revealedScratchCount = 0;
let totalScratchCount = 3;

let stepActiveStarted = false;
let stepElapsedMs = 0;
let lastTickMs = 0;
let lastProgressMs = 0;
let rafId = null;
let safetyIntervalId = null;
let resizeObserver = null;
let intersectionObserver = null;
let observedEl = null;
let pendingClipRaf = null;
const cleanupFns = [];

function safeGetVisited() {
  try {
    return window.localStorage.getItem(STORAGE_KEY) === "1";
  } catch {
    return false;
  }
}

function safeSetVisited() {
  try {
    window.localStorage.setItem(STORAGE_KEY, "1");
  } catch {
    // Storage unavailable (private mode / disabled); fail silently
  }
}

function safeClearVisited() {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Storage unavailable; fail silently
  }
}

function setCueHidden(hidden) {
  if (!cueEl) return;
  if (hidden || !showCue) {
    cueEl.classList.add("is-hidden");
  } else {
    cueEl.classList.remove("is-hidden");
  }
}

function setCueState(state, progress = 0, dotsFilled = 0) {
  if (!cueEl || !showCue) return;
  cueEl.dataset.cueState = state;
  cueEl.dataset.dotsFilled = String(dotsFilled);
  cueEl.style.setProperty("--cue-progress", String(Math.max(0, Math.min(1, progress))));
}

function isElementVisibleEnough(el) {
  if (!el) return false;
  const rect = el.getBoundingClientRect();
  const vh = window.innerHeight || document.documentElement.clientHeight || 1;
  if (rect.height <= 0) return false;
  const visibleTop = Math.max(0, rect.top);
  const visibleBottom = Math.min(vh, rect.bottom);
  const visibleH = Math.max(0, visibleBottom - visibleTop);
  const ratio = visibleH / rect.height;
  // Support tall sections on short viewports (e.g. 320x640) where 60% of element > viewport
  return ratio >= VISIBILITY_RATIO || visibleH >= vh * VISIBILITY_RATIO;
}

function applyClipLimit() {
  if (!stageEl || isUnlockedAll) return;
  const step = steps[currentIndex];
  if (!step || !step.el || step.kind === "end") {
    unlockAll("end-reached");
    return;
  }

  const stageRect = stageEl.getBoundingClientRect();
  const stepRect = step.el.getBoundingClientRect();
  const pad = step.padBottom || 0;
  const limitPx = Math.max(200, Math.ceil(stepRect.bottom - stageRect.top + pad));

  const bgByStep = {
    hero: "var(--bg-hero)",
    dateCards: "var(--bg-date)",
    verse: "var(--bg-verse)",
    countdown: "var(--bg-countdown)",
    venue: "var(--bg-venue)",
    gallery: "var(--bg-gallery)",
  };
  stageEl.style.backgroundColor = bgByStep[step.id] || "var(--bg-hero)";
  stageEl.style.maxHeight = `${limitPx}px`;
  stageEl.style.overflow = "clip";
  refreshScrollTriggers();
}

function scheduleClipRecompute() {
  if (isUnlockedAll || pendingClipRaf !== null) return;
  pendingClipRaf = window.requestAnimationFrame(() => {
    pendingClipRaf = null;
    try {
      applyClipLimit();
    } catch {
      unlockAll("recompute-error");
    }
  });
}

function observeCurrentStep() {
  if (intersectionObserver && observedEl) {
    intersectionObserver.unobserve(observedEl);
    observedEl = null;
  }
  if (isUnlockedAll || !isActive) return;
  const step = steps[currentIndex];
  if (!step || !step.el) return;

  if (step.kind === "end") {
    unlockAll("footer-reached");
    return;
  }

  if (intersectionObserver) {
    observedEl = step.el;
    intersectionObserver.observe(step.el);
  }
  checkStepVisibility();
}

function checkStepVisibility() {
  if (isUnlockedAll || !isActive || !isGateOpened) return;
  const step = steps[currentIndex];
  if (!step || !step.el) return;

  if (step.kind === "end") {
    unlockAll("footer-reached");
    return;
  }

  const visibleEnough = isElementVisibleEnough(step.el);
  if (!visibleEnough) {
    if (!stepActiveStarted) {
      setCueState("arrow");
      setCueHidden(false);
    }
    return;
  }

  if (!stepActiveStarted) {
    stepActiveStarted = true;
    stepElapsedMs = 0;
    lastTickMs = performance.now();
  }

  if (step.kind === "scratch") {
    setCueState("dots", 0, revealedScratchCount);
    setCueHidden(false);
    if (revealedScratchCount >= totalScratchCount) {
      advanceStep();
    }
  } else if (step.kind === "dwell") {
    const requiredMs = Math.max(step.dwellMs, step.animMs || 0);
    setCueState("ring", requiredMs > 0 ? stepElapsedMs / requiredMs : 1);
    setCueHidden(false);
    startTickLoop();
  }
}

function stopTickLoop() {
  if (rafId !== null) {
    window.cancelAnimationFrame(rafId);
    rafId = null;
  }
}

function startTickLoop() {
  if (rafId !== null || isUnlockedAll || !isActive) return;
  lastTickMs = performance.now();
  const tick = (now) => {
    rafId = null;
    try {
      if (isUnlockedAll || !isActive || !isGateOpened) return;
      const step = steps[currentIndex];
      if (!step || step.kind !== "dwell" || !stepActiveStarted) return;

      if (!document.hidden) {
        const delta = Math.max(0, Math.min(250, now - lastTickMs));
        stepElapsedMs += delta;
      }
      lastTickMs = now;

      const requiredMs = Math.max(step.dwellMs, step.animMs || 0);
      const progress = requiredMs > 0 ? Math.min(1, stepElapsedMs / requiredMs) : 1;
      setCueState("ring", progress);

      if (stepElapsedMs >= requiredMs) {
        advanceStep();
        return;
      }
      rafId = window.requestAnimationFrame(tick);
    } catch {
      unlockAll("tick-error");
    }
  };
  rafId = window.requestAnimationFrame(tick);
}

function advanceStep() {
  stopTickLoop();
  stepActiveStarted = false;
  stepElapsedMs = 0;
  lastProgressMs = performance.now();
  currentIndex += 1;

  if (currentIndex >= steps.length - 1) {
    unlockAll("completed");
    return;
  }

  applyClipLimit();
  setCueState("arrow");
  setCueHidden(false);
  observeCurrentStep();
}

export function unlockAll(reason = "manual") {
  if (isUnlockedAll) return;
  isUnlockedAll = true;
  isActive = false;
  stopTickLoop();

  if (safetyIntervalId !== null) {
    window.clearInterval(safetyIntervalId);
    safetyIntervalId = null;
  }
  if (pendingClipRaf !== null) {
    window.cancelAnimationFrame(pendingClipRaf);
    pendingClipRaf = null;
  }
  if (intersectionObserver) {
    intersectionObserver.disconnect();
    intersectionObserver = null;
  }
  if (resizeObserver) {
    resizeObserver.disconnect();
    resizeObserver = null;
  }

  if (stageEl) {
    stageEl.style.backgroundColor = "";
    stageEl.style.maxHeight = "";
    stageEl.style.overflow = "";
  }
  setCueHidden(true);

  if (reason === "completed" || reason === "footer-reached" || reason === "end-reached") {
    safeSetVisited();
  }
  refreshScrollTriggers();
}

export function setScratchProgress(revealed, total) {
  try {
    revealedScratchCount = revealed;
    totalScratchCount = total;
    lastProgressMs = performance.now();

    if (!isActive || isUnlockedAll) return;
    const step = steps[currentIndex];
    if (step && step.kind === "scratch") {
      setCueState("dots", 0, revealedScratchCount);
      if (revealedScratchCount >= totalScratchCount) {
        advanceStep();
      }
    }
  } catch {
    unlockAll("scratch-error");
  }
}

export function onGateOpen() {
  try {
    isGateOpened = true;
    lastProgressMs = performance.now();
    if (!isActive || isUnlockedAll) return;
    observeCurrentStep();
  } catch {
    unlockAll("gate-error");
  }
}

export function init(ctx) {
  try {
    stageEl = qs("#invitation-stage");
    cueEl = qs("#scroll-cue");
    const pacingCfg = ctx.config?.pacing || {};
    showCue = pacingCfg.showCue !== false;

    const params = new URLSearchParams(window.location.search);
    if (params.get("reset") === "1") {
      safeClearVisited();
    }

    const disabledByParam = params.get("skip") === "1" || params.get("pace") === "off";
    const isReturning = pacingCfg.firstVisitOnly !== false && safeGetVisited();

    if (!pacingCfg.enabled || disabledByParam || isReturning || !stageEl) {
      isActive = false;
      isUnlockedAll = true;
      setCueHidden(true);
      return;
    }

    const reducedMotion = Boolean(ctx.reducedMotion);
    const getDwell = (key, fallback) => {
      if (reducedMotion) return Number(pacingCfg.reducedMotionDwellMs ?? 1500);
      return Number(pacingCfg.dwellMs?.[key] ?? fallback);
    };

    steps = [
      {
        id: "hero",
        el: qs("#section-hero"),
        kind: "dwell",
        dwellMs: getDwell("hero", 3500),
        animMs: reducedMotion ? 0 : 2600,
      },
      {
        id: "dateCards",
        el: qs("#date-reveal-block"),
        kind: "scratch",
        padBottom: 28,
      },
      {
        id: "verse",
        el: qs("#verse-block"),
        kind: "dwell",
        dwellMs: getDwell("verse", 3000),
        animMs: reducedMotion ? 0 : 900,
        padBottom: 24,
      },
      {
        id: "countdown",
        el: qs("#section-countdown"),
        kind: "dwell",
        dwellMs: getDwell("countdown", 3000),
        animMs: reducedMotion ? 0 : 1000,
      },
      {
        id: "venue",
        el: qs("#section-venue"),
        kind: "dwell",
        dwellMs: getDwell("venue", 3000),
        animMs: reducedMotion ? 0 : 1000,
      },
      {
        id: "gallery",
        el: qs("#section-gallery"),
        kind: "dwell",
        dwellMs: getDwell("gallery", 3000),
        animMs: reducedMotion ? 0 : 1100,
      },
      {
        id: "footer",
        el: qs("#section-footer"),
        kind: "end",
      },
    ];

    if (steps.some((s) => !s.el)) {
      unlockAll("missing-section");
      return;
    }

    isActive = true;
    isUnlockedAll = false;
    currentIndex = 0;
    lastProgressMs = performance.now();

    applyClipLimit();

    if (typeof IntersectionObserver === "function") {
      intersectionObserver = new IntersectionObserver(
        () => {
          try {
            checkStepVisibility();
          } catch {
            unlockAll("io-error");
          }
        },
        { threshold: [0, 0.25, 0.6, 0.85] }
      );
    }

    if (typeof ResizeObserver === "function") {
      resizeObserver = new ResizeObserver(() => scheduleClipRecompute());
      resizeObserver.observe(stageEl);
      steps.forEach((s) => {
        if (s.el) resizeObserver.observe(s.el);
      });
    }

    const onScroll = () => {
      try {
        checkStepVisibility();
      } catch {
        unlockAll("scroll-error");
      }
    };
    const onResize = () => scheduleClipRecompute();
    const onVisibility = () => {
      if (!document.hidden) {
        lastTickMs = performance.now();
        lastProgressMs = Math.max(lastProgressMs, performance.now() - SAFETY_TIMEOUT_MS + 10000);
      }
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize, { passive: true });
    window.addEventListener("orientationchange", onResize, { passive: true });
    document.addEventListener("visibilitychange", onVisibility);

    cleanupFns.push(() => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("orientationchange", onResize);
      document.removeEventListener("visibilitychange", onVisibility);
    });

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => scheduleClipRecompute()).catch(() => {});
    }

    safetyIntervalId = window.setInterval(() => {
      try {
        if (!isUnlockedAll && !document.hidden && performance.now() - lastProgressMs >= SAFETY_TIMEOUT_MS) {
          unlockAll("safety-timeout");
        }
      } catch {
        unlockAll("safety-error");
      }
    }, 2000);
  } catch {
    unlockAll("init-error");
  }
}

export function destroy() {
  unlockAll("destroy");
  while (cleanupFns.length > 0) {
    const fn = cleanupFns.pop();
    fn();
  }
  stageEl = null;
  cueEl = null;
  steps = [];
}
