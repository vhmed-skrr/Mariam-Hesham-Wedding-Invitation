import { resolveAsset } from "./utils/dom.js";

/**
 * Creates the global single-<audio> controller and binds the floating toggle button.
 * Audio only plays after an explicit user gesture.
 *
 * @param {object} config - INVITATION_CONFIG
 * @returns {{ play: () => Promise<void>, pause: () => void, toggle: () => Promise<void>, showToggle: () => void, destroy: () => void }}
 */
export function createAudioController(config) {
  const audioConfig = config.audio;
  const toggleBtn = document.getElementById("audio-toggle");
  const audioEl = new Audio(resolveAsset(audioConfig.slot));
  audioEl.loop = true;
  audioEl.preload = "none";

  let isPlaying = false;

  function syncButtonState() {
    if (!toggleBtn) return;
    toggleBtn.setAttribute("aria-pressed", String(isPlaying));
    toggleBtn.setAttribute(
      "aria-label",
      isPlaying ? audioConfig.labelPause : audioConfig.labelPlay
    );
  }

  async function play() {
    try {
      await audioEl.play();
      isPlaying = true;
    } catch {
      // Autoplay blocked or unsupported — keep state accurate without throwing
      isPlaying = false;
    }
    syncButtonState();
  }

  function pause() {
    audioEl.pause();
    isPlaying = false;
    syncButtonState();
  }

  async function toggle() {
    if (isPlaying) {
      pause();
    } else {
      await play();
    }
  }

  function showToggle() {
    if (!toggleBtn) return;
    toggleBtn.classList.add("is-visible");
    toggleBtn.removeAttribute("tabindex");
    toggleBtn.removeAttribute("aria-hidden");
    syncButtonState();
  }

  function onToggleClick() {
    toggle();
  }

  if (toggleBtn) {
    toggleBtn.addEventListener("click", onToggleClick);
    syncButtonState();
  }

  function destroy() {
    pause();
    if (toggleBtn) {
      toggleBtn.removeEventListener("click", onToggleClick);
    }
  }

  return {
    play,
    pause,
    toggle,
    showToggle,
    destroy,
  };
}
