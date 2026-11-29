import { qs } from "../utils/dom.js";
import { registerScrollReveal } from "../scroll.js";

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

  const innerEl = qs(".footer-inner", footer);
  registerScrollReveal(innerEl, { y: 16, duration: 1.0, start: "top 90%" });
}

/**
 * Cleans up Footer resources.
 */
export function destroy() {}
