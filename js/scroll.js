import { getGsap, prefersReducedMotion } from "./utils/motion.js";

const registeredTriggers = [];

/**
 * Registers a GSAP ScrollTrigger reveal animation on a target element.
 * Animates only transform and opacity, and falls back to immediate visibility
 * when prefers-reduced-motion is enabled.
 *
 * @param {Element} target
 * @param {object} [options]
 * @returns {any|null}
 */
export function registerScrollReveal(target, options = {}) {
  if (!target) return null;

  const {
    y = 18,
    duration = 0.9,
    delay = 0,
    start = "top 86%",
    trigger = target,
  } = options;

  if (prefersReducedMotion()) {
    target.style.opacity = "1";
    target.style.transform = "none";
    return null;
  }

  const { gsap, ScrollTrigger } = getGsap();
  if (!gsap || !ScrollTrigger) {
    target.style.opacity = "1";
    target.style.transform = "none";
    return null;
  }

  const tl = gsap.timeline({ paused: true });
  tl.fromTo(
    target,
    { opacity: 0, y, scale: 0.982 },
    {
      opacity: 1,
      y: 0,
      scale: 1,
      duration,
      delay,
      ease: "power2.out",
      clearProps: "transform",
    }
  );

  const st = ScrollTrigger.create({
    trigger,
    start,
    once: true,
    onEnter: () => tl.play(),
  });
  registeredTriggers.push(st);
  return tl;
}

/**
 * Registers a paused, staggered section entrance timeline (heading + content)
 * using only transform and opacity, played only when the section enters view.
 *
 * @param {Element} container
 * @param {Array<Element|string>} targetSelectors
 * @param {object} [options]
 * @returns {any|null}
 */
export function registerSectionEntrance(container, targetSelectors = [], options = {}) {
  if (!container) return null;
  const targets = targetSelectors
    .map((t) => (typeof t === "string" ? container.querySelector(t) : t))
    .filter(Boolean);
  if (!targets.length) return null;

  const {
    y = 18,
    scale = 0.982,
    duration = 0.9,
    stagger = 0.1,
    start = "top 86%",
  } = options;

  if (prefersReducedMotion()) {
    targets.forEach((el) => {
      el.style.opacity = "1";
      el.style.transform = "none";
    });
    return null;
  }

  const { gsap, ScrollTrigger } = getGsap();
  if (!gsap || !ScrollTrigger) {
    targets.forEach((el) => {
      el.style.opacity = "1";
      el.style.transform = "none";
    });
    return null;
  }

  const tl = gsap.timeline({ paused: true });
  tl.fromTo(
    targets,
    { opacity: 0, y, scale },
    {
      opacity: 1,
      y: 0,
      scale: 1,
      duration,
      stagger,
      ease: "power2.out",
      clearProps: "transform",
    }
  );

  const st = ScrollTrigger.create({
    trigger: container,
    start,
    once: true,
    onEnter: () => tl.play(),
  });
  registeredTriggers.push(st);
  return tl;
}

/**
 * Registers a subtle scroll-linked parallax scrub on a decorative or content element.
 *
 * @param {Element|string} target
 * @param {object} [options]
 */
export function registerParallax(target, options = {}) {
  const el = typeof target === "string" ? document.querySelector(target) : target;
  if (!el || prefersReducedMotion()) return null;

  const { y = 14, trigger = el, start = "top bottom", end = "bottom top" } = options;
  const { gsap, ScrollTrigger } = getGsap();
  if (!gsap || !ScrollTrigger) return null;

  const tween = gsap.fromTo(
    el,
    { y: -y },
    {
      y,
      ease: "none",
      scrollTrigger: {
        trigger,
        start,
        end,
        scrub: true,
      },
    }
  );
  if (tween.scrollTrigger) {
    registeredTriggers.push(tween.scrollTrigger);
  }
  return tween;
}

/**
 * Registers a gentle scroll-linked exit (fade/scale/translateY) on the previous
 * section's inner content while the next section arrives.
 *
 * @param {Element|string} prevContent
 * @param {Element|string} nextSection
 */
export function registerSectionExit(prevContent, nextSection) {
  const prevEl = typeof prevContent === "string" ? document.querySelector(prevContent) : prevContent;
  const nextEl = typeof nextSection === "string" ? document.querySelector(nextSection) : nextSection;
  if (!prevEl || !nextEl || prefersReducedMotion()) return null;

  const { gsap, ScrollTrigger } = getGsap();
  if (!gsap || !ScrollTrigger) return null;

  const tween = gsap.fromTo(
    prevEl,
    { opacity: 1, scale: 1, y: 0 },
    {
      opacity: 0.58,
      scale: 0.975,
      y: -14,
      ease: "none",
      scrollTrigger: {
        trigger: nextEl,
        start: "top 92%",
        end: "top 30%",
        scrub: true,
      },
    }
  );
  if (tween.scrollTrigger) {
    registeredTriggers.push(tween.scrollTrigger);
  }
  return tween;
}

/**
 * Refreshes ScrollTrigger positions (e.g. after gate removal or layout changes).
 */
export function refreshScrollTriggers() {
  const { ScrollTrigger } = getGsap();
  if (ScrollTrigger) {
    ScrollTrigger.refresh();
  }
}

/**
 * Kills all ScrollTriggers registered via scroll helpers.
 */
export function destroyScrollReveals() {
  while (registeredTriggers.length > 0) {
    const st = registeredTriggers.pop();
    if (st && typeof st.kill === "function") {
      st.kill();
    }
  }
}
