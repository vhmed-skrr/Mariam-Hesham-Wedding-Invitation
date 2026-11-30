import { qs } from "../utils/dom.js";
import { registerSectionEntrance, registerParallax } from "../scroll.js";

/**
 * Initializes the invitation Footer.
 * @param {object} ctx
 */
export function init(ctx) {
  const footer = qs("#section-footer");
  if (!footer) return;

  const { footer: footerCfg, couple } = ctx.config;

  const closingEl = qs("#footer-closing", footer);
  const namesEl = qs("#footer-names", footer);

  if (closingEl) closingEl.textContent = footerCfg.closingLine;
  if (namesEl) namesEl.textContent = couple.displayNames;

  registerSectionEntrance(footer, [".footer-ornament", "#footer-closing", "#footer-names"], {
    start: "top 92%",
  });
  registerParallax(".footer-ornament", { y: 10, trigger: footer });
}

/**
 * Cleans up Footer resources.
 */
export function destroy() {}
