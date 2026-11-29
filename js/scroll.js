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
    duration = 1.0,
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

  const tween = gsap.fromTo(
    target,
    { opacity: 0, y },
    {
      opacity: 1,
      y: 0,
      duration,
      delay,
      ease: "power2.out",
      clearProps: "transform",
      scrollTrigger: {
        trigger,
        start,
        once: true,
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
 * Kills all ScrollTriggers registered via registerScrollReveal.
 */
export function destroyScrollReveals() {
  while (registeredTriggers.length > 0) {
    const st = registeredTriggers.pop();
    if (st && typeof st.kill === "function") {
      st.kill();
    }
  }
}
