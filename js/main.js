import { INVITATION_CONFIG } from "../config/invitation.config.js";
import { ASSETS_MAP } from "../config/assets.map.js";
import { createAudioController } from "./audio.js";
import { refreshScrollTriggers } from "./scroll.js";
import { prefersReducedMotion } from "./utils/motion.js";
import * as gateSection from "./sections/gate.js";
import * as heroSection from "./sections/hero.js";
import * as dateVerseSection from "./sections/date-verse.js";
import * as countdownSection from "./sections/countdown.js";
import * as venueSection from "./sections/venue.js";
import * as gallerySection from "./sections/gallery.js";
import * as footerSection from "./sections/footer.js";

/**
 * Resolves the effective current timestamp, honoring ?now=<ISO> for deterministic testing.
 * @param {URLSearchParams} params
 * @returns {Date}
 */
function resolveNow(params) {
  const rawNow = params.get("now");
  if (rawNow) {
    const parsed = new Date(rawNow);
    if (!Number.isNaN(parsed.getTime())) {
      return parsed;
    }
  }
  return new Date();
}

function bootstrap() {
  const params = new URLSearchParams(window.location.search);
  const skipGate = params.get("skip") === "1";
  const reducedMotion = prefersReducedMotion();
  const now = resolveNow(params);

  // Sync document metadata from config
  document.documentElement.lang = INVITATION_CONFIG.meta.lang || "en";
  document.title = INVITATION_CONFIG.meta.title;
  const metaDesc = document.querySelector('meta[name="description"]');
  if (metaDesc) {
    metaDesc.setAttribute("content", INVITATION_CONFIG.meta.description);
  }
  const ogTitle = document.querySelector('meta[property="og:title"]');
  if (ogTitle) ogTitle.setAttribute("content", INVITATION_CONFIG.meta.title);
  const ogDesc = document.querySelector('meta[property="og:description"]');
  if (ogDesc) ogDesc.setAttribute("content", INVITATION_CONFIG.meta.description);
  const twTitle = document.querySelector('meta[name="twitter:title"]');
  if (twTitle) twTitle.setAttribute("content", INVITATION_CONFIG.meta.title);
  const twDesc = document.querySelector('meta[name="twitter:description"]');
  if (twDesc) twDesc.setAttribute("content", INVITATION_CONFIG.meta.description);

  const audio = createAudioController(INVITATION_CONFIG);

  let gateOpened = false;
  function onGateOpen() {
    if (gateOpened) return;
    gateOpened = true;
    document.documentElement.classList.remove("is-gate-locked");
    document.body.classList.remove("is-gate-locked");
    audio.showToggle();
    heroSection.playIntro();
    refreshScrollTriggers();
  }

  const ctx = {
    config: INVITATION_CONFIG,
    assets: ASSETS_MAP,
    reducedMotion,
    now,
    skipGate,
    audio,
    onGateOpen,
  };

  heroSection.init(ctx);
  dateVerseSection.init(ctx);
  countdownSection.init(ctx);
  venueSection.init(ctx);
  gallerySection.init(ctx);
  footerSection.init(ctx);
  gateSection.init(ctx);
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", bootstrap, { once: true });
} else {
  bootstrap();
}
