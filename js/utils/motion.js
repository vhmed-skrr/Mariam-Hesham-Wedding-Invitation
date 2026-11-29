/**
 * Motion & GSAP helpers honoring prefers-reduced-motion.
 */

let gsapRegistered = false;

/**
 * Returns true when the user prefers reduced motion.
 * @returns {boolean}
 */
export function prefersReducedMotion() {
  return (
    typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

/**
 * Registers GSAP ScrollTrigger plugin once and returns { gsap, ScrollTrigger }.
 * @returns {{ gsap: any, ScrollTrigger: any }}
 */
export function getGsap() {
  const gsap = window.gsap;
  const ScrollTrigger = window.ScrollTrigger;
  if (gsap && ScrollTrigger && !gsapRegistered) {
    gsap.registerPlugin(ScrollTrigger);
    gsapRegistered = true;
  }
  return { gsap, ScrollTrigger };
}
