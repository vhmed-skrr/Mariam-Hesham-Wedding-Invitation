import { qs, resolveAsset } from "../utils/dom.js";
import { registerSectionEntrance, registerParallax, registerSectionExit } from "../scroll.js";

const cleanupFns = [];

/**
 * Initializes Section 4: Wedding Venue & Map.
 * @param {object} ctx
 */
export function init(ctx) {
  const section = qs("#section-venue");
  if (!section) return;

  const { venue } = ctx.config;

  // Bind floral accent via slot name only
  const floralEl = qs("#venue-floral-peony", section);
  if (floralEl) floralEl.src = resolveAsset("flower-peony");

  // Populate config copy
  const eyebrowEl = qs("#venue-eyebrow", section);
  const titleEl = qs("#venue-title", section);
  const nameEl = qs("#venue-name", section);
  const addressEl = qs("#venue-address", section);
  const fallbackNameEl = qs("#venue-fallback-name", section);
  const fallbackAddressEl = qs("#venue-fallback-address", section);
  const ctaEl = qs("#venue-directions-btn", section);
  const fallbackCtaEl = qs("#venue-fallback-directions-btn", section);
  const archEl = qs("#venue-arch", section);
  const iframeEl = qs("#venue-map-iframe", section);
  const fallbackEl = qs("#venue-fallback", section);

  function activateFallback() {
    archEl?.classList.add("is-fallback");
    if (fallbackEl) {
      fallbackEl.removeAttribute("aria-hidden");
      fallbackEl.removeAttribute("inert");
    }
    if (iframeEl) {
      iframeEl.setAttribute("aria-hidden", "true");
      iframeEl.setAttribute("tabindex", "-1");
    }
  }

  if (eyebrowEl) eyebrowEl.textContent = venue.eyebrow;
  if (titleEl) titleEl.textContent = venue.title;
  if (nameEl) nameEl.textContent = venue.name;
  if (addressEl) addressEl.textContent = venue.address;
  if (fallbackNameEl) fallbackNameEl.textContent = venue.name;
  if (fallbackAddressEl) fallbackAddressEl.textContent = venue.address;

  const directionsUrl = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(
    venue.directionsQuery
  )}`;

  [ctaEl, fallbackCtaEl].forEach((link) => {
    if (!link) return;
    link.textContent = venue.ctaLabel;
    link.href = directionsUrl;
  });

  if (iframeEl && archEl) {
    iframeEl.title = `Map showing ${venue.name}, ${venue.address}`;
    if (navigator.onLine === false) {
      activateFallback();
    } else {
      iframeEl.src = `https://maps.google.com/maps?q=${encodeURIComponent(
        venue.mapEmbedQuery
      )}&t=&z=15&ie=UTF8&iwloc=&output=embed`;

      const onError = () => {
        activateFallback();
      };
      const onOffline = () => {
        activateFallback();
      };

      iframeEl.addEventListener("error", onError);
      window.addEventListener("offline", onOffline);
      cleanupFns.push(() => {
        iframeEl.removeEventListener("error", onError);
        window.removeEventListener("offline", onOffline);
      });
    }
  }

  // Smooth scroll-linked entrance, parallax, and exit
  const containerEl = qs(".venue-container", section);
  registerSectionEntrance(section, [
    ".venue-eyebrow",
    "#venue-title",
    "#venue-name",
    "#venue-address",
    ".venue-arch-wrap",
    "#venue-directions-btn",
  ]);
  registerParallax(".venue-arch-wrap", { y: 12, trigger: section });
  registerSectionExit(containerEl, "#section-gallery");
}

/**
 * Cleans up event listeners for Section 4.
 */
export function destroy() {
  while (cleanupFns.length > 0) {
    const fn = cleanupFns.pop();
    if (typeof fn === "function") fn();
  }
}
