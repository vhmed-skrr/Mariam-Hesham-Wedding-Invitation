import { ASSETS_MAP } from "../../config/assets.map.js";

/**
 * Query a single element within root.
 * @param {string} selector
 * @param {ParentNode} [root=document]
 * @returns {Element|null}
 */
export function qs(selector, root = document) {
  return root.querySelector(selector);
}

/**
 * Query all matching elements within root as an Array.
 * @param {string} selector
 * @param {ParentNode} [root=document]
 * @returns {Element[]}
 */
export function qsa(selector, root = document) {
  return Array.from(root.querySelectorAll(selector));
}

/**
 * Resolve an asset slot name from config/assets.map.js.
 * @param {string} slotName
 * @returns {string}
 */
export function resolveAsset(slotName) {
  const path = ASSETS_MAP[slotName];
  if (!path) {
    throw new Error(`Missing asset slot in assets.map.js: "${slotName}"`);
  }
  return path;
}

/**
 * Preload an array of image slot names in the background.
 * @param {string[]} slotNames
 * @returns {Promise<void>}
 */
export function preloadAssetSlots(slotNames) {
  const tasks = slotNames.map((slot) => {
    return new Promise((resolve) => {
      const img = new Image();
      img.decoding = "async";
      img.onload = () => resolve();
      img.onerror = () => resolve();
      img.src = resolveAsset(slot);
    });
  });
  return Promise.all(tasks).then(() => undefined);
}
