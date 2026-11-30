import { qs, resolveAsset } from "../utils/dom.js";
import { registerSectionEntrance, registerParallax, registerSectionExit } from "../scroll.js";
import { buildGoogleCalendarUrl, downloadIcsFile } from "../utils/ics.js";

let tickTimeoutId = null;
let targetMs = 0;
let clockOffsetMs = 0;
let isReducedMotion = false;
const cleanupFns = [];
const previousDigits = {
  days: "",
  hours: "",
  minutes: "",
  seconds: "",
};

/**
 * Returns the effective current timestamp in ms (honors ?now=<ISO> offset without drift).
 * @returns {number}
 */
function getEffectiveNowMs() {
  return Date.now() + clockOffsetMs;
}

/**
 * Breaks remaining milliseconds into padded 2+ digit strings.
 * @param {number} remainingMs
 * @returns {{ days: string, hours: string, minutes: string, seconds: string }}
 */
function computeParts(remainingMs) {
  const totalSeconds = Math.max(0, Math.floor(remainingMs / 1000));
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  return {
    days: String(days).padStart(2, "0"),
    hours: String(hours).padStart(2, "0"),
    minutes: String(minutes).padStart(2, "0"),
    seconds: String(seconds).padStart(2, "0"),
  };
}

/**
 * Renders digit spans into a unit container, animating only digits that changed.
 * @param {Element|null} container
 * @param {string} unitKey
 * @param {string} valueStr
 */
function renderUnitDigits(container, unitKey, valueStr) {
  if (!container) return;
  const prevStr = previousDigits[unitKey];
  if (prevStr === valueStr) return;

  const chars = valueStr.split("");
  const existingSpans = Array.from(container.children);
  const needsRebuild = existingSpans.length !== chars.length;

  if (needsRebuild) {
    container.innerHTML = "";
    chars.forEach((ch, idx) => {
      const span = document.createElement("span");
      span.className = "countdown-digit";
      span.textContent = ch;
      if (!isReducedMotion && prevStr !== "" && prevStr[idx] !== ch) {
        span.classList.add("is-ticking");
      }
      container.appendChild(span);
    });
  } else {
    chars.forEach((ch, idx) => {
      const span = existingSpans[idx];
      if (span.textContent !== ch) {
        span.textContent = ch;
        if (!isReducedMotion) {
          span.classList.remove("is-ticking");
          // Force reflow so the CSS animation replays cleanly on the changed digit only
          void span.offsetWidth;
          span.classList.add("is-ticking");
        }
      }
    });
  }

  previousDigits[unitKey] = valueStr;
}

/**
 * Updates the countdown DOM for the current timestamp and schedules the next whole-second tick.
 * @param {object} refs
 */
function updateAndSchedule(refs) {
  if (tickTimeoutId !== null) {
    window.clearTimeout(tickTimeoutId);
    tickTimeoutId = null;
  }

  const nowMs = getEffectiveNowMs();
  const remainingMs = targetMs - nowMs;

  if (remainingMs <= 0) {
    refs.timerEl?.setAttribute("data-finished", "true");
    refs.subtitleEl?.classList.add("is-hidden");
    renderUnitDigits(refs.daysEl, "days", "00");
    renderUnitDigits(refs.hoursEl, "hours", "00");
    renderUnitDigits(refs.minutesEl, "minutes", "00");
    renderUnitDigits(refs.secondsEl, "seconds", "00");
    return;
  }

  refs.timerEl?.removeAttribute("data-finished");
  refs.subtitleEl?.classList.remove("is-hidden");

  const parts = computeParts(remainingMs);
  renderUnitDigits(refs.daysEl, "days", parts.days);
  renderUnitDigits(refs.hoursEl, "hours", parts.hours);
  renderUnitDigits(refs.minutesEl, "minutes", parts.minutes);
  renderUnitDigits(refs.secondsEl, "seconds", parts.seconds);

  // Align next tick to the next whole-second boundary (no drift accumulation)
  const msUntilNextSecond = 1000 - (nowMs % 1000) + 16;
  tickTimeoutId = window.setTimeout(() => {
    updateAndSchedule(refs);
  }, msUntilNextSecond);
}

/**
 * Initializes Section 3: Countdown & Save the Date.
 * @param {object} ctx
 */
export function init(ctx) {
  const section = qs("#section-countdown");
  if (!section) return;

  isReducedMotion = Boolean(ctx.reducedMotion);
  const { config } = ctx;
  const { countdown, event, couple, venue } = config;

  // Resolve target timestamp and optional ?now= offset
  const parsedTarget = Date.parse(event.isoDateTime);
  targetMs = Number.isNaN(parsedTarget) ? Date.now() : parsedTarget;
  const bootRealNow = Date.now();
  const bootCtxNow = ctx.now instanceof Date ? ctx.now.getTime() : bootRealNow;
  // Only apply offset when ?now= differs significantly (>500ms) from real clock
  clockOffsetMs = Math.abs(bootCtxNow - bootRealNow) > 500 ? bootCtxNow - bootRealNow : 0;

  // Bind assets via slot names only
  const bgImg = qs("#countdown-bg-img", section);
  const floralLeft = qs("#countdown-floral-left", section);
  const floralRight = qs("#countdown-floral-right", section);
  if (bgImg) bgImg.src = resolveAsset("countdown-bg");
  if (floralLeft) floralLeft.src = resolveAsset("flower-lilies");
  if (floralRight) floralRight.src = resolveAsset("flower-roses");

  // Populate config copy
  const eyebrowEl = qs("#countdown-eyebrow", section);
  const titleEl = qs("#countdown-title", section);
  const dateEl = qs("#countdown-date", section);
  const subtitleEl = qs("#countdown-subtitle", section);
  const saveBtn = qs("#countdown-save-btn", section);
  const gcalLink = qs("#countdown-gcal-link", section);

  if (eyebrowEl) eyebrowEl.textContent = countdown.eyebrow;
  if (titleEl) titleEl.textContent = countdown.title;
  if (dateEl) dateEl.textContent = countdown.dateLabel;
  if (subtitleEl) subtitleEl.textContent = countdown.subtitle;
  if (saveBtn) saveBtn.textContent = countdown.ctaLabel;

  const eventPayload = {
    title: `${couple.displayNames} — Wedding`,
    startIso: event.isoDateTime,
    endIso: event.endIsoDateTime,
    location: `${venue.name}, ${venue.address}`,
    description: `${config.meta.description} (${venue.name}, ${venue.address})`,
  };

  if (gcalLink) {
    gcalLink.href = buildGoogleCalendarUrl(eventPayload);
  }

  if (saveBtn) {
    const onSaveClick = () => {
      downloadIcsFile({
        filename: countdown.icsFilename || "wedding.ics",
        ...eventPayload,
      });
    };
    saveBtn.addEventListener("click", onSaveClick);
    cleanupFns.push(() => saveBtn.removeEventListener("click", onSaveClick));
  }

  const refs = {
    timerEl: qs("#countdown-timer", section),
    daysEl: qs("#countdown-days", section),
    hoursEl: qs("#countdown-hours", section),
    minutesEl: qs("#countdown-minutes", section),
    secondsEl: qs("#countdown-seconds", section),
    subtitleEl,
  };

  updateAndSchedule(refs);

  const onVisibilityChange = () => {
    if (document.visibilityState === "visible") {
      updateAndSchedule(refs);
    }
  };
  document.addEventListener("visibilitychange", onVisibilityChange);
  cleanupFns.push(() => document.removeEventListener("visibilitychange", onVisibilityChange));

  // Smooth scroll-linked entrance, parallax, and exit
  const cardEl = qs(".countdown-card", section);
  registerSectionEntrance(section, [
    ".countdown-eyebrow",
    "#countdown-title",
    "#countdown-date",
    "#countdown-timer",
    "#countdown-subtitle",
    ".countdown-actions",
  ]);
  registerParallax(cardEl, { y: 12, trigger: section });
  registerSectionExit(cardEl, "#section-venue");
}

/**
 * Cleans up timers and event listeners for Section 3.
 */
export function destroy() {
  if (tickTimeoutId !== null) {
    window.clearTimeout(tickTimeoutId);
    tickTimeoutId = null;
  }
  while (cleanupFns.length > 0) {
    const fn = cleanupFns.pop();
    if (typeof fn === "function") fn();
  }
}
