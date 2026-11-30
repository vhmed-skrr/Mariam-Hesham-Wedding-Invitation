import { qs, qsa, resolveAsset } from "../utils/dom.js";
import { getGsap } from "../utils/motion.js";
import { registerSectionEntrance, registerParallax, registerSectionExit } from "../scroll.js";

const BRUSH_RADIUS = 16;
const REVEAL_THRESHOLD = 0.5;
const CHECK_THROTTLE_MS = 150;

let sectionEl = null;
let verseScrollTrigger = null;
const cleanupFns = [];

/**
 * Draws a champagne-gold foil coat with subtle grain, shimmer, and label onto a canvas.
 * @param {HTMLCanvasElement} canvas
 * @param {string} label
 */
function paintGoldFoil(canvas, label) {
  const rect = canvas.getBoundingClientRect();
  const width = Math.max(1, Math.round(rect.width || 104));
  const height = Math.max(1, Math.round(rect.height || 120));
  const dpr = Math.min(window.devicePixelRatio || 1, 2);

  canvas.width = width * dpr;
  canvas.height = height * dpr;

  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) return null;

  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  // Champagne-gold metallic gradient
  const grad = ctx.createLinearGradient(0, 0, width, height);
  grad.addColorStop(0, "#dcc8a3");
  grad.addColorStop(0.35, "#bfa173");
  grad.addColorStop(0.68, "#cfb68b");
  grad.addColorStop(1, "#9a7b4d");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);

  // Fine organic foil grain
  for (let i = 0; i < 420; i += 1) {
    const x = Math.random() * width;
    const y = Math.random() * height;
    const alpha = 0.04 + Math.random() * 0.08;
    ctx.fillStyle = i % 2 === 0 ? `rgba(255,253,251,${alpha})` : `rgba(43,28,19,${alpha * 0.6})`;
    ctx.fillRect(x, y, 1.5, 1.5);
  }

  // Subtle sparkle flecks
  for (let i = 0; i < 18; i += 1) {
    const x = 10 + Math.random() * (width - 20);
    const y = 10 + Math.random() * (height - 20);
    const r = 0.8 + Math.random() * 1.4;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(255, 253, 251, 0.45)";
    ctx.fill();
  }

  // Hairline inner frame
  ctx.strokeStyle = "rgba(255, 253, 251, 0.45)";
  ctx.lineWidth = 1;
  ctx.strokeRect(5.5, 5.5, width - 11, height - 11);

  // Centered tile label ("Day", "Month", "Year") scaled with card width
  const labelPx = Math.max(13, Math.min(15, Math.round(width * 0.14)));
  ctx.fillStyle = "rgba(255, 253, 251, 0.92)";
  ctx.font = `500 ${labelPx}px "Cinzel", Georgia, serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(label.toUpperCase(), width / 2, height / 2);

  return ctx;
}

/**
 * Samples a downsampled grid of alpha values to compute cleared ratio [0..1].
 * @param {CanvasRenderingContext2D} ctx
 * @param {HTMLCanvasElement} canvas
 * @returns {number}
 */
function computeClearedRatio(ctx, canvas) {
  const w = canvas.width;
  const h = canvas.height;
  if (!w || !h) return 0;

  const data = ctx.getImageData(0, 0, w, h).data;
  const stepX = Math.max(1, Math.floor(w / 20));
  const stepY = Math.max(1, Math.floor(h / 20));
  let total = 0;
  let cleared = 0;

  for (let y = 0; y < h; y += stepY) {
    for (let x = 0; x < w; x += stepX) {
      const idx = (y * w + x) * 4 + 3;
      total += 1;
      if (data[idx] < 48) {
        cleared += 1;
      }
    }
  }
  return total > 0 ? cleared / total : 0;
}

/**
 * Interpolates circular destination-out strokes between two points so fast drags leave no gaps.
 * @param {CanvasRenderingContext2D} ctx
 * @param {number} x0
 * @param {number} y0
 * @param {number} x1
 * @param {number} y1
 */
function scratchLine(ctx, x0, y0, x1, y1) {
  const dx = x1 - x0;
  const dy = y1 - y0;
  const dist = Math.hypot(dx, dy);
  const step = Math.max(4, BRUSH_RADIUS * 0.45);
  const steps = Math.max(1, Math.ceil(dist / step));

  ctx.save();
  ctx.globalCompositeOperation = "destination-out";
  ctx.fillStyle = "#000";
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const x = x0 + dx * t;
    const y = y0 + dy * t;
    ctx.beginPath();
    ctx.arc(x, y, BRUSH_RADIUS, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

/**
 * Populates Section 2 DOM from config & assets.map.js.
 * @param {object} config
 */
function hydrateSection(config) {
  const titleEl = qs("#date-reveal-title", sectionEl);
  const hintEl = qs("#date-reveal-hint", sectionEl);
  const unlockedEl = qs("#date-reveal-unlocked", sectionEl);

  if (titleEl) titleEl.textContent = config.dateReveal.title;
  if (hintEl) hintEl.textContent = config.dateReveal.hint;
  if (unlockedEl) unlockedEl.textContent = config.dateReveal.unlockedMessage;

  const tileEls = qsa(".scratch-tile-wrap", sectionEl);
  config.dateReveal.tiles.forEach((tileData, idx) => {
    const wrap = tileEls[idx];
    if (!wrap) return;
    const tileEl = qs(".scratch-tile", wrap);
    if (tileEl && tileData.key) {
      tileEl.classList.add(`scratch-tile--${tileData.key}`);
    }
    const valueEl = qs(".scratch-tile__value", wrap);
    const btnEl = qs(".scratch-tile__fallback", wrap);
    if (valueEl) valueEl.textContent = tileData.value;
    if (btnEl) {
      btnEl.setAttribute("aria-label", `Reveal ${tileData.label}`);
      btnEl.textContent = "Reveal";
    }
  });

  // Verse & Lace Envelope
  const backImg = qs("#verse-envelope-back", sectionEl);
  const frontImg = qs("#verse-envelope-front", sectionEl);
  const bismillahEl = qs("#verse-bismillah", sectionEl);
  const verseTextEl = qs("#verse-text", sectionEl);
  const verseRefEl = qs("#verse-reference", sectionEl);

  if (backImg) backImg.src = resolveAsset("lace-envelope-back");
  if (frontImg) frontImg.src = resolveAsset("lace-envelope-front");
  if (bismillahEl) bismillahEl.textContent = config.verse.bismillah;
  if (verseTextEl) verseTextEl.textContent = config.verse.text;
  if (verseRefEl) verseRefEl.textContent = config.verse.reference;
}

/**
 * Registers the scroll-driven rise of the verse card out of the lace envelope pocket.
 * @param {boolean} reducedMotion
 */
function setupVerseScroll(reducedMotion) {
  const envelopeEl = qs("#verse-envelope", sectionEl);
  const cardEl = qs("#verse-card", sectionEl);
  if (!envelopeEl || !cardEl) return;

  const { gsap, ScrollTrigger } = getGsap();
  if (reducedMotion || !gsap || !ScrollTrigger) {
    cardEl.style.transform = "translateY(-36px)";
    return;
  }

  const tween = gsap.fromTo(
    cardEl,
    { y: 18 },
    {
      y: -96,
      ease: "none",
      scrollTrigger: {
        trigger: envelopeEl,
        start: "top 85%",
        end: "bottom 92%",
        scrub: true,
      },
    }
  );
  verseScrollTrigger = tween.scrollTrigger || null;
}

/**
 * Initializes Section 2: Date Reveal & Quran Verse.
 * @param {object} ctx
 */
export function init(ctx) {
  sectionEl = qs("#section-date-verse");
  if (!sectionEl) return;

  hydrateSection(ctx.config);

  const wraps = qsa(".scratch-tile-wrap", sectionEl);
  const dateRevealBlock = qs("#date-reveal-block", sectionEl);
  const unlockedEl = qs("#date-reveal-unlocked", sectionEl);
  const verseBlockEl = qs("#verse-block", sectionEl);
  const SHIMMER_DELAY_MS = 10000;
  let revealedCount = 0;
  let shimmerTimerId = null;

  if (dateRevealBlock) {
    registerSectionEntrance(dateRevealBlock, ["#date-reveal-title", "#date-reveal-hint", ".scratch-grid"]);
    registerParallax("#date-reveal-hint", { y: 8, trigger: dateRevealBlock });
    registerSectionExit(dateRevealBlock, "#verse-block");
  }
  if (verseBlockEl) {
    registerSectionEntrance(verseBlockEl, ["#verse-card__ornament", "#verse-bismillah", "#verse-text", "#verse-reference"]);
    registerParallax("#verse-envelope-back", { y: 14, trigger: verseBlockEl });
    registerSectionExit(verseBlockEl, "#section-countdown");
  }

  function clearShimmerHint() {
    qsa(".scratch-tile.is-hint-shimmer", sectionEl).forEach((el) => {
      el.classList.remove("is-hint-shimmer");
    });
  }

  function scheduleShimmerHint() {
    if (shimmerTimerId !== null) {
      window.clearTimeout(shimmerTimerId);
      shimmerTimerId = null;
    }
    clearShimmerHint();
    if (ctx.reducedMotion || revealedCount >= wraps.length) return;
    shimmerTimerId = window.setTimeout(() => {
      if (revealedCount >= wraps.length) return;
      qsa(".scratch-tile:not(.is-revealed)", sectionEl).forEach((el) => {
        el.classList.add("is-hint-shimmer");
      });
    }, SHIMMER_DELAY_MS);
  }

  if (dateRevealBlock && !ctx.reducedMotion && typeof IntersectionObserver === "function") {
    const hintObserver = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting) && revealedCount < wraps.length) {
          scheduleShimmerHint();
          hintObserver.disconnect();
        }
      },
      { threshold: 0.4 }
    );
    hintObserver.observe(dateRevealBlock);
    cleanupFns.push(() => hintObserver.disconnect());
  }

  cleanupFns.push(() => {
    if (shimmerTimerId !== null) {
      window.clearTimeout(shimmerTimerId);
      shimmerTimerId = null;
    }
  });

  function unlockAllDone() {
    if (shimmerTimerId !== null) {
      window.clearTimeout(shimmerTimerId);
      shimmerTimerId = null;
    }
    clearShimmerHint();
    if (unlockedEl) {
      unlockedEl.classList.add("is-visible");
    }
    if (verseBlockEl) {
      verseBlockEl.classList.add("is-unlocked");
    }
  }

  wraps.forEach((wrap, idx) => {
    const tileConfig = ctx.config.dateReveal.tiles[idx];
    const tile = qs(".scratch-tile", wrap);
    const canvas = qs(".scratch-tile__canvas", wrap);
    const fallbackBtn = qs(".scratch-tile__fallback", wrap);
    if (!tile || !canvas || !tileConfig) return;

    let isRevealed = false;

    function revealTile() {
      if (isRevealed) return;
      isRevealed = true;
      tile.classList.add("is-revealed");
      tile.classList.remove("is-hint-shimmer");
      if (!ctx.reducedMotion) {
        tile.classList.add("is-sparkling");
      }
      canvas.setAttribute("aria-hidden", "true");
      if (fallbackBtn) {
        fallbackBtn.classList.add("is-hidden");
        fallbackBtn.disabled = true;
      }
      revealedCount += 1;
      if (typeof ctx.onScratchProgress === "function") {
        ctx.onScratchProgress(revealedCount, wraps.length);
      }
      if (revealedCount >= wraps.length) {
        unlockAllDone();
      } else {
        scheduleShimmerHint();
      }
    }

    if (ctx.reducedMotion) {
      revealTile();
      return;
    }

    let canvasCtx = null;
    try {
      canvasCtx = paintGoldFoil(canvas, tileConfig.label);
    } catch {
      canvasCtx = null;
    }
    if (!canvasCtx) {
      revealTile();
      return;
    }

    if (typeof ResizeObserver === "function") {
      let lastW = Math.round(canvas.getBoundingClientRect().width);
      const tileResizeObserver = new ResizeObserver(() => {
        if (isRevealed) return;
        const nextW = Math.round(canvas.getBoundingClientRect().width);
        if (nextW > 0 && nextW !== lastW) {
          lastW = nextW;
          try {
            paintGoldFoil(canvas, tileConfig.label);
          } catch {
            revealTile();
          }
        }
      });
      tileResizeObserver.observe(tile);
      cleanupFns.push(() => tileResizeObserver.disconnect());
    }

    let activePointerId = null;
    let lastPt = null;
    let lastCheckTime = 0;

    function getLocalPoint(e) {
      const rect = canvas.getBoundingClientRect();
      return {
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
      };
    }

    function maybeAutoReveal(force = false) {
      if (isRevealed) return;
      const nowMs = performance.now();
      if (!force && nowMs - lastCheckTime < CHECK_THROTTLE_MS) return;
      lastCheckTime = nowMs;

      const ratio = computeClearedRatio(canvasCtx, canvas);
      if (ratio >= REVEAL_THRESHOLD) {
        revealTile();
      }
    }

    function onPointerDown(e) {
      if (isRevealed) return;
      scheduleShimmerHint();
      activePointerId = e.pointerId;
      canvas.setPointerCapture(e.pointerId);
      const pt = getLocalPoint(e);
      scratchLine(canvasCtx, pt.x, pt.y, pt.x, pt.y);
      lastPt = pt;
      maybeAutoReveal(false);
    }

    function onPointerMove(e) {
      if (isRevealed || activePointerId !== e.pointerId || !lastPt) return;
      const pt = getLocalPoint(e);
      scratchLine(canvasCtx, lastPt.x, lastPt.y, pt.x, pt.y);
      lastPt = pt;
      maybeAutoReveal(false);
    }

    function onPointerUp(e) {
      if (activePointerId !== e.pointerId) return;
      activePointerId = null;
      lastPt = null;
      maybeAutoReveal(true);
    }

    canvas.addEventListener("pointerdown", onPointerDown);
    canvas.addEventListener("pointermove", onPointerMove);
    canvas.addEventListener("pointerup", onPointerUp);
    canvas.addEventListener("pointercancel", onPointerUp);

    cleanupFns.push(() => {
      canvas.removeEventListener("pointerdown", onPointerDown);
      canvas.removeEventListener("pointermove", onPointerMove);
      canvas.removeEventListener("pointerup", onPointerUp);
      canvas.removeEventListener("pointercancel", onPointerUp);
    });

    if (fallbackBtn) {
      const onFallbackClick = () => revealTile();
      fallbackBtn.addEventListener("click", onFallbackClick);
      cleanupFns.push(() => fallbackBtn.removeEventListener("click", onFallbackClick));
    }
  });

  setupVerseScroll(Boolean(ctx.reducedMotion));
}

/**
 * Cleans up event listeners and ScrollTrigger instances.
 */
export function destroy() {
  while (cleanupFns.length > 0) {
    const fn = cleanupFns.pop();
    fn();
  }
  if (verseScrollTrigger) {
    verseScrollTrigger.kill();
    verseScrollTrigger = null;
  }
  sectionEl = null;
}
