import { qs, resolveAsset, preloadAssetSlots } from "../utils/dom.js";
import { getGsap } from "../utils/motion.js";

const HERO_PRELOAD_SLOTS = [
  "hero-background",
  "hero-roses",
  "flower-peony",
  "flower-lilies",
  "flower-roses",
];

let gateEl = null;
let sealBtn = null;
let openTimeline = null;
let isOpening = false;
let clickHandler = null;

/**
 * Hydrates gate image slots and accessible labels from config & assets.map.js.
 * @param {object} config
 */
function hydrateGateAssets(config) {
  const flapLeft = qs("#gate-flap-left", gateEl);
  const flapRight = qs("#gate-flap-right", gateEl);
  const flapBottom = qs("#gate-flap-bottom", gateEl);
  const flapTop = qs("#gate-flap-top", gateEl);
  const sealImg = qs("#gate-seal-img", gateEl);
  const hintEl = qs("#gate-hint", gateEl);

  if (flapLeft) flapLeft.src = resolveAsset("flap-left");
  if (flapRight) flapRight.src = resolveAsset("flap-right");
  if (flapBottom) flapBottom.src = resolveAsset("flap-bottom");
  if (flapTop) flapTop.src = resolveAsset("flap-top");
  if (sealImg) sealImg.src = resolveAsset("seal");

  if (sealBtn && config.gate?.ariaLabel) {
    sealBtn.setAttribute("aria-label", config.gate.ariaLabel);
  }
  if (hintEl && config.gate?.hint) {
    hintEl.textContent = config.gate.hint;
  }
}

/**
 * Removes the gate overlay from the DOM and notifies main bootstrap.
 * @param {object} ctx
 */
function finishGateRemoval(ctx) {
  if (gateEl && gateEl.parentNode) {
    gateEl.remove();
  }
  gateEl = null;
  sealBtn = null;
  ctx.onGateOpen();
}

/**
 * Runs the 3D envelope opening timeline (or reduced-motion crossfade).
 * @param {object} ctx
 */
function playOpenSequence(ctx) {
  if (isOpening || !gateEl) return;
  isOpening = true;

  if (sealBtn) {
    sealBtn.disabled = true;
  }

  // Trigger audio directly inside the user click gesture
  ctx.audio.play();

  const { gsap } = getGsap();

  if (ctx.reducedMotion || !gsap) {
    if (gsap) {
      openTimeline = gsap.to(gateEl, {
        opacity: 0,
        duration: 0.25,
        ease: "power1.out",
        onComplete: () => finishGateRemoval(ctx),
      });
    } else {
      finishGateRemoval(ctx);
    }
    return;
  }

  const hintEl = qs("#gate-hint", gateEl);
  const flapTopWrap = qs(".gate-flap-top-perspective", gateEl);
  const flapTop = qs("#gate-flap-top", gateEl);
  const flapLeft = qs("#gate-flap-left", gateEl);
  const flapRight = qs("#gate-flap-right", gateEl);
  const flapBottom = qs("#gate-flap-bottom", gateEl);

  openTimeline = gsap.timeline({
    onComplete: () => finishGateRemoval(ctx),
  });

  // 1. Hint fades out, wax seal pops & fades
  openTimeline
    .to(
      hintEl,
      {
        opacity: 0,
        duration: 0.6,
        ease: "power2.out",
      },
      0
    )
    .to(
      sealBtn,
      {
        scale: 1.22,
        opacity: 0,
        duration: 0.85,
        ease: "power2.out",
      },
      0.15
    )
    // 2. Top flap rotates open in 3D with mid-way z-index swap
    .to(
      flapTop,
      {
        rotationX: -175,
        duration: 1.15,
        ease: "power2.inOut",
        onUpdate: function () {
          if (this.progress() >= 0.5 && flapTopWrap) {
            flapTopWrap.style.zIndex = "1000";
          }
        },
      },
      0.75
    )
    // 3. Side & bottom flaps part away
    .to(
      flapLeft,
      {
        xPercent: -110,
        opacity: 0,
        duration: 1.35,
        ease: "power2.inOut",
      },
      1.35
    )
    .to(
      flapRight,
      {
        xPercent: 110,
        opacity: 0,
        duration: 1.35,
        ease: "power2.inOut",
      },
      1.35
    )
    .to(
      flapBottom,
      {
        yPercent: 100,
        opacity: 0,
        duration: 1.25,
        ease: "power2.inOut",
      },
      1.35
    )
    // 4. Gate scales slightly & fades out cleanly
    .to(
      gateEl,
      {
        scale: 1.04,
        opacity: 0,
        duration: 0.65,
        ease: "power2.out",
      },
      2.2
    );
}

/**
 * Initializes the Envelope Gate section.
 * @param {object} ctx
 */
export function init(ctx) {
  gateEl = qs("#envelope-gate");
  sealBtn = qs("#gate-seal-btn");
  isOpening = false;

  if (!gateEl) {
    ctx.onGateOpen();
    return;
  }

  // ?skip=1 bypasses the gate immediately
  if (ctx.skipGate) {
    finishGateRemoval(ctx);
    return;
  }

  hydrateGateAssets(ctx.config);
  preloadAssetSlots(HERO_PRELOAD_SLOTS);

  if (sealBtn) {
    clickHandler = () => playOpenSequence(ctx);
    sealBtn.addEventListener("click", clickHandler);
  }
}

/**
 * Cleans up event listeners and active timelines.
 */
export function destroy() {
  if (openTimeline) {
    openTimeline.kill();
    openTimeline = null;
  }
  if (sealBtn && clickHandler) {
    sealBtn.removeEventListener("click", clickHandler);
    clickHandler = null;
  }
  isOpening = false;
}
