import { INVITATION_CONFIG } from "../config/invitation.config.js";
import { ASSETS_MAP } from "../config/assets.map.js";
import { createAudioController } from "./audio.js";
import { refreshScrollTriggers } from "./scroll.js";
import { prefersReducedMotion } from "./utils/motion.js";
import * as pacing from "./pacing.js";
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

function cleanupLegacyStorage() {
  try {
    window.localStorage?.removeItem("invite_pass_v1");
  } catch {
    // Ignore when storage is blocked
  }
  try {
    window.sessionStorage?.removeItem("invite_pass_v1");
  } catch {
    // Ignore when storage is blocked
  }
}

function bootstrap() {
  cleanupLegacyStorage();
  if ("scrollRestoration" in window.history) {
    window.history.scrollRestoration = "manual";
  }
  window.scrollTo(0, 0);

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
    try {
      pacing.onGateOpen();
    } catch {
      pacing.unlockAll("gate-callback-error");
    }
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
    onScratchProgress: (revealed, total) => {
      try {
        pacing.setScratchProgress(revealed, total);
      } catch {
        pacing.unlockAll("scratch-callback-error");
      }
    },
  };

  heroSection.init(ctx);
  dateVerseSection.init(ctx);
  countdownSection.init(ctx);
  venueSection.init(ctx);
  gallerySection.init(ctx);
  footerSection.init(ctx);
  try {
    pacing.init(ctx);
  } catch {
    pacing.unlockAll("init-callback-error");
  }
  gateSection.init(ctx);
  initActiveSectionTheme();
}

function initActiveSectionTheme() {
  const themeMeta = document.querySelector('meta[name="theme-color"]');
  const sections = [
    { id: "hero", el: document.getElementById("section-hero"), color: "#F2ECE4" },
    { id: "date", el: document.getElementById("date-reveal-block"), color: "#FCF8F0" },
    { id: "verse", el: document.getElementById("verse-block"), color: "#EFE4D2" },
    { id: "countdown", el: document.getElementById("section-countdown"), color: "#F6EDE2" },
    { id: "venue", el: document.getElementById("section-venue"), color: "#EBE6D9" },
    { id: "gallery", el: document.getElementById("section-gallery"), color: "#FAF5EE" },
    { id: "footer", el: document.getElementById("section-footer"), color: "#ECE2D1" },
  ].filter((s) => s.el);

  if (!sections.length || typeof IntersectionObserver !== "function") return;

  const setActive = (item) => {
    document.body.dataset.activeSection = item.id;
    if (themeMeta) {
      themeMeta.setAttribute("content", item.color);
    }
  };
  setActive(sections[0]);

  const observer = new IntersectionObserver(
    (entries) => {
      let best = null;
      for (const entry of entries) {
        if (entry.isIntersecting && (!best || entry.intersectionRatio > best.intersectionRatio)) {
          best = entry;
        }
      }
      if (!best) return;
      const match = sections.find((s) => s.el === best.target);
      if (match) setActive(match);
    },
    { threshold: [0.35, 0.65] }
  );
  sections.forEach((s) => observer.observe(s.el));
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", bootstrap, { once: true });
} else {
  bootstrap();
}
