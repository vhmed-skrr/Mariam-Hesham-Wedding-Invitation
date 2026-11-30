import { qs, resolveAsset, preloadAssetSlots } from "../utils/dom.js";
import { getGsap } from "../utils/motion.js";
import { registerSectionEntrance, registerParallax, registerSectionExit } from "../scroll.js";

const SWIPE_THRESHOLD_PX = 42;

let activeIndex = 0;
let slides = [];
let dots = [];
let items = [];
let counterEl = null;
let isReducedMotion = false;
const cleanupFns = [];

/**
 * Formats zero-padded index / total string (e.g. "01 / 04").
 * @param {number} idx
 * @param {number} total
 * @returns {string}
 */
function formatCounter(idx, total) {
  const pad = (n) => String(n).padStart(2, "0");
  return `${pad(idx + 1)} / ${pad(total)}`;
}

/**
 * Computes shortest circular signed offset from activeIndex.
 * @param {number} index
 * @param {number} active
 * @param {number} total
 * @returns {number}
 */
function getCircularOffset(index, active, total) {
  let diff = index - active;
  if (diff > total / 2) diff -= total;
  if (diff < -total / 2) diff += total;
  return diff;
}

/**
 * Preloads immediate neighbors of the active photo.
 * @param {number} idx
 */
function preloadNeighbors(idx) {
  if (items.length <= 1) return;
  const prevIdx = (idx - 1 + items.length) % items.length;
  const nextIdx = (idx + 1) % items.length;
  const slotsToLoad = [];
  if (items[prevIdx]?.slot) slotsToLoad.push(items[prevIdx].slot);
  if (items[nextIdx]?.slot && nextIdx !== prevIdx) slotsToLoad.push(items[nextIdx].slot);
  if (slotsToLoad.length > 0) {
    preloadAssetSlots(slotsToLoad);
  }
}

/**
 * Positions all slides around activeIndex using GSAP (or instant set under reduced motion).
 * @param {number} [dragOffsetX=0]
 * @param {boolean} [immediate=false]
 */
function layoutSlides(dragOffsetX = 0, immediate = false) {
  const total = slides.length;
  if (total === 0) return;

  const { gsap } = getGsap();
  const useInstant = immediate || isReducedMotion || !gsap;

  slides.forEach((slide, idx) => {
    const rel = getCircularOffset(idx, activeIndex, total);
    const isActive = rel === 0;
    slide.classList.toggle("is-active", isActive);
    slide.setAttribute("aria-hidden", isActive ? "false" : "true");

    let targetX = 0;
    let targetY = 0;
    let targetScale = 1;
    let targetRot = 0;
    let targetOpacity = 1;
    let zIndex = 30;

    if (rel === 0) {
      targetX = dragOffsetX * 0.65;
      targetY = 0;
      targetScale = 1;
      targetRot = dragOffsetX * 0.03;
      targetOpacity = 1;
      zIndex = 30;
    } else if (Math.abs(rel) === 1) {
      const dir = rel > 0 ? 1 : -1;
      targetX = dir * 88 + dragOffsetX * 0.25;
      targetY = 10;
      targetScale = 0.84;
      targetRot = dir * 6;
      targetOpacity = 0.82;
      zIndex = 20;
    } else {
      const dir = rel > 0 ? 1 : -1;
      targetX = dir * 130;
      targetY = 18;
      targetScale = 0.72;
      targetRot = dir * 10;
      targetOpacity = 0;
      zIndex = 10;
    }

    slide.style.zIndex = String(zIndex);

    const props = {
      x: targetX,
      y: targetY,
      scale: targetScale,
      rotation: targetRot,
      opacity: targetOpacity,
    };

    if (useInstant) {
      if (gsap) {
        gsap.set(slide, props);
      } else {
        slide.style.opacity = String(targetOpacity);
        slide.style.transform = `translate3d(${targetX}px, ${targetY}px, 0) scale(${targetScale}) rotate(${targetRot}deg)`;
      }
    } else {
      gsap.to(slide, {
        ...props,
        duration: 0.55,
        ease: "power3.out",
        overwrite: "auto",
      });
    }
  });
}

/**
 * Updates active index, dots, counter, and preloads neighbors.
 * @param {number} nextIdx
 */
function goToSlide(nextIdx) {
  const total = slides.length;
  if (total === 0) return;

  activeIndex = ((nextIdx % total) + total) % total;

  dots.forEach((dot, idx) => {
    const isCurrent = idx === activeIndex;
    dot.setAttribute("aria-current", isCurrent ? "true" : "false");
  });

  if (counterEl) {
    counterEl.textContent = formatCounter(activeIndex, total);
  }

  layoutSlides(0, false);
  preloadNeighbors(activeIndex);
}

/**
 * Initializes Section 5: Our Memories (Gallery).
 * @param {object} ctx
 */
export function init(ctx) {
  const section = qs("#section-gallery");
  if (!section) return;

  isReducedMotion = Boolean(ctx.reducedMotion);
  const { gallery } = ctx.config;
  items = Array.isArray(gallery?.items) ? gallery.items : [];

  const eyebrowEl = qs("#gallery-eyebrow", section);
  const titleEl = qs("#gallery-title", section);
  const trackEl = qs("#gallery-track", section);
  const stageEl = qs("#gallery-stage", section);
  const dotsEl = qs("#gallery-dots", section);
  const prevBtn = qs("#gallery-prev-btn", section);
  const nextBtn = qs("#gallery-next-btn", section);
  counterEl = qs("#gallery-counter", section);

  if (eyebrowEl) eyebrowEl.textContent = gallery.eyebrow;
  if (titleEl) titleEl.textContent = gallery.title;

  slides = [];
  dots = [];
  if (trackEl) trackEl.innerHTML = "";
  if (dotsEl) dotsEl.innerHTML = "";

  items.forEach((item, idx) => {
    const slide = document.createElement("figure");
    slide.className = "gallery-slide";
    slide.setAttribute("role", "group");
    slide.setAttribute("aria-roledescription", "slide");
    slide.setAttribute("aria-label", `${idx + 1} of ${items.length}`);

    const frame = document.createElement("div");
    frame.className = "gallery-slide__frame";

    const img = document.createElement("img");
    img.className = "gallery-slide__img";
    img.src = resolveAsset(item.slot);
    img.alt = item.alt || `Couple portrait ${idx + 1}`;
    img.loading = "lazy";
    img.decoding = "async";
    img.draggable = false;
    if (item.objectPosition) {
      img.style.objectPosition = item.objectPosition;
    }

    const wash = document.createElement("div");
    wash.className = "gallery-slide__wash";
    wash.setAttribute("aria-hidden", "true");

    frame.appendChild(img);
    frame.appendChild(wash);
    slide.appendChild(frame);
    trackEl?.appendChild(slide);
    slides.push(slide);

    const dot = document.createElement("button");
    dot.type = "button";
    dot.className = "gallery-dot";
    dot.setAttribute("aria-label", `Go to photo ${idx + 1} of ${items.length}`);
    dot.setAttribute("aria-current", idx === 0 ? "true" : "false");
    const onDotClick = () => goToSlide(idx);
    dot.addEventListener("click", onDotClick);
    cleanupFns.push(() => dot.removeEventListener("click", onDotClick));
    dotsEl?.appendChild(dot);
    dots.push(dot);
  });

  activeIndex = 0;
  if (counterEl && items.length > 0) {
    counterEl.textContent = formatCounter(0, items.length);
  }
  layoutSlides(0, true);
  preloadNeighbors(0);

  if (prevBtn) {
    const onPrev = () => goToSlide(activeIndex - 1);
    prevBtn.addEventListener("click", onPrev);
    cleanupFns.push(() => prevBtn.removeEventListener("click", onPrev));
  }

  if (nextBtn) {
    const onNext = () => goToSlide(activeIndex + 1);
    nextBtn.addEventListener("click", onNext);
    cleanupFns.push(() => nextBtn.removeEventListener("click", onNext));
  }

  // Keyboard navigation when focus is inside the gallery section
  const onKeyDown = (e) => {
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      goToSlide(activeIndex - 1);
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      goToSlide(activeIndex + 1);
    }
  };
  section.addEventListener("keydown", onKeyDown);
  cleanupFns.push(() => section.removeEventListener("keydown", onKeyDown));

  // Pointer-drag / swipe without blocking vertical scroll
  if (stageEl) {
    let pointerId = null;
    let startX = 0;
    let startY = 0;
    let deltaX = 0;
    let isHorizontalDrag = false;
    let startTime = 0;

    const onPointerDown = (e) => {
      if (e.button !== undefined && e.button !== 0) return;
      pointerId = e.pointerId;
      startX = e.clientX;
      startY = e.clientY;
      deltaX = 0;
      isHorizontalDrag = false;
      startTime = performance.now();
    };

    const onPointerMove = (e) => {
      if (pointerId === null || e.pointerId !== pointerId) return;
      const dx = e.clientX - startX;
      const dy = e.clientY - startY;

      if (!isHorizontalDrag) {
        if (Math.abs(dy) > Math.abs(dx) && Math.abs(dy) > 8) {
          // User is scrolling vertically; release horizontal tracking
          pointerId = null;
          return;
        }
        if (Math.abs(dx) > 10 && Math.abs(dx) > Math.abs(dy)) {
          isHorizontalDrag = true;
          stageEl.setPointerCapture?.(e.pointerId);
        }
      }

      if (isHorizontalDrag) {
        deltaX = dx;
        layoutSlides(deltaX, true);
      }
    };

    const finishDrag = (e) => {
      if (pointerId === null || e.pointerId !== pointerId) return;
      if (isHorizontalDrag) {
        const elapsed = Math.max(1, performance.now() - startTime);
        const velocity = Math.abs(deltaX) / elapsed;
        if (deltaX <= -SWIPE_THRESHOLD_PX || (deltaX < -18 && velocity > 0.35)) {
          goToSlide(activeIndex + 1);
        } else if (deltaX >= SWIPE_THRESHOLD_PX || (deltaX > 18 && velocity > 0.35)) {
          goToSlide(activeIndex - 1);
        } else {
          layoutSlides(0, false);
        }
      }
      pointerId = null;
      isHorizontalDrag = false;
      deltaX = 0;
    };

    stageEl.addEventListener("pointerdown", onPointerDown);
    stageEl.addEventListener("pointermove", onPointerMove);
    stageEl.addEventListener("pointerup", finishDrag);
    stageEl.addEventListener("pointercancel", finishDrag);

    cleanupFns.push(() => {
      stageEl.removeEventListener("pointerdown", onPointerDown);
      stageEl.removeEventListener("pointermove", onPointerMove);
      stageEl.removeEventListener("pointerup", finishDrag);
      stageEl.removeEventListener("pointercancel", finishDrag);
    });
  }

  // Smooth scroll-linked entrance, parallax, and exit
  registerSectionEntrance(section, [
    ".gallery-eyebrow",
    "#gallery-title",
    ".gallery-stage",
    ".gallery-controls",
    "#gallery-counter",
  ]);
  registerParallax(stageEl, { y: 12, trigger: section });
  registerSectionExit(stageEl, "#section-footer");
}

/**
 * Cleans up event listeners and slide references for Section 5.
 */
export function destroy() {
  while (cleanupFns.length > 0) {
    const fn = cleanupFns.pop();
    if (typeof fn === "function") fn();
  }
  slides = [];
  dots = [];
  items = [];
  counterEl = null;
}
