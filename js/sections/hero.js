import { qs, qsa, resolveAsset } from "../utils/dom.js";
import { getGsap } from "../utils/motion.js";
import { registerParallax, registerSectionExit } from "../scroll.js";

let sectionEl = null;
let introTimeline = null;
let reducedMotionFlag = false;

/**
 * Populates Hero text and image slots from config and assets.map.js.
 * @param {object} config
 */
function hydrateHero(config) {
  const bgImg = qs("#hero-bg-img", sectionEl);
  const rosesTopLeft = qs("#hero-floral-top-left", sectionEl);
  const peonyTopRight = qs("#hero-floral-top-right", sectionEl);
  const liliesBottomLeft = qs("#hero-floral-bottom-left", sectionEl);
  const rosesBottomRight = qs("#hero-floral-bottom-right", sectionEl);

  if (bgImg) bgImg.src = resolveAsset("hero-background");
  if (rosesTopLeft) rosesTopLeft.src = resolveAsset("hero-roses");
  if (peonyTopRight) peonyTopRight.src = resolveAsset("flower-peony");
  if (liliesBottomLeft) liliesBottomLeft.src = resolveAsset("flower-lilies");
  if (rosesBottomRight) rosesBottomRight.src = resolveAsset("flower-roses");

  const eyebrowEl = qs("#hero-eyebrow", sectionEl);
  const partnerOneEl = qs("#hero-partner-one", sectionEl);
  const ampEl = qs("#hero-ampersand", sectionEl);
  const partnerTwoEl = qs("#hero-partner-two", sectionEl);
  const monthEl = qs("#hero-month", sectionEl);
  const dayEl = qs("#hero-day", sectionEl);
  const yearEl = qs("#hero-year", sectionEl);
  const timeEl = qs("#hero-time", sectionEl);
  const venueNameEl = qs("#hero-venue-name", sectionEl);
  const venueAddrEl = qs("#hero-venue-address", sectionEl);
  const dressCodeEl = qs("#hero-dresscode", sectionEl);

  if (eyebrowEl) eyebrowEl.textContent = config.event.eyebrow;
  if (partnerOneEl) partnerOneEl.textContent = config.couple.partnerOne;
  if (ampEl) ampEl.textContent = config.couple.ampersand;
  if (partnerTwoEl) partnerTwoEl.textContent = config.couple.partnerTwo;
  if (monthEl) monthEl.textContent = config.event.monthDisplay;
  if (dayEl) dayEl.textContent = config.event.dayDisplay;
  if (yearEl) yearEl.textContent = config.event.yearDisplay;
  if (timeEl) timeEl.textContent = config.event.timeDisplay;
  if (venueNameEl) venueNameEl.textContent = config.venue.name;
  if (venueAddrEl) venueAddrEl.textContent = config.venue.address;
  if (dressCodeEl) dressCodeEl.textContent = config.event.dressCode;
}

/**
 * Plays the Hero intro reveal timeline (called when the gate opens or immediately on ?skip=1).
 */
export function playIntro() {
  if (!sectionEl) return;

  const { gsap } = getGsap();
  const lines = qsa("[data-hero-reveal]", sectionEl);
  const rules = qsa(".hero-date-grid__rule", sectionEl);
  const florals = qsa(".hero-floral", sectionEl);
  const bgImg = qs("#hero-bg-img", sectionEl);

  if (reducedMotionFlag || !gsap) {
    lines.forEach((el) => {
      el.style.opacity = "1";
      el.style.transform = "none";
    });
    rules.forEach((el) => {
      el.style.transform = "scaleY(1)";
    });
    florals.forEach((el) => {
      el.style.opacity = "1";
    });
    if (bgImg) bgImg.style.transform = "scale(1)";
    return;
  }

  if (introTimeline) {
    introTimeline.kill();
  }

  introTimeline = gsap.timeline();

  if (bgImg) {
    introTimeline.fromTo(
      bgImg,
      { scale: 1.075 },
      { scale: 1, duration: 3.6, ease: "power2.out", clearProps: "transform" },
      0
    );
  }

  if (florals.length) {
    introTimeline.fromTo(
      florals,
      { opacity: 0 },
      { opacity: 1, duration: 2.0, stagger: 0.16, ease: "power2.out" },
      0.2
    );
  }

  if (lines.length) {
    introTimeline.fromTo(
      lines,
      { opacity: 0, y: 9 },
      {
        opacity: 1,
        y: 0,
        duration: 1.1,
        stagger: 0.16,
        ease: "power2.out",
        clearProps: "transform",
      },
      0.35
    );
  }

  if (rules.length) {
    introTimeline.fromTo(
      rules,
      { scaleY: 0 },
      { scaleY: 1, duration: 1.2, ease: "power2.out", clearProps: "transform" },
      0.65
    );
  }
}

/**
 * Initializes Section 1: Hero.
 * @param {object} ctx
 */
export function init(ctx) {
  sectionEl = qs("#section-hero");
  reducedMotionFlag = Boolean(ctx.reducedMotion);
  if (!sectionEl) return;

  hydrateHero(ctx.config);
  registerParallax(".hero-backdrop", { y: 24, trigger: sectionEl, start: "top top", end: "bottom top" });
  registerSectionExit(".hero-content", "#section-date-verse");
}

/**
 * Cleans up GSAP timelines created by Hero.
 */
export function destroy() {
  if (introTimeline) {
    introTimeline.kill();
    introTimeline = null;
  }
  sectionEl = null;
}
