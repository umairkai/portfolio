const clamp = (value, min = 0, max = 1) => Math.max(min, Math.min(max, value));
const lerp = (start, end, amount) => start + (end - start) * amount;
const smoothstep = (value) => value * value * (3 - 2 * value);
const range = (value, start, end) => smoothstep(clamp((value - start) / (end - start)));

export function createHackathonsScene(section, lightbox) {
  const bridge = section.querySelector(".hackathons__bridge");
  const header = section.querySelector(".hackathons__header");
  const cards = Array.from(section.querySelectorAll(".certificate"));
  const triggers = Array.from(section.querySelectorAll(".certificate__trigger"));

  const dialogImage = lightbox?.querySelector(".lightbox__image");
  const dialogTitle = lightbox?.querySelector(".lightbox__title");
  const dialogMeta = lightbox?.querySelector(".lightbox__meta");
  const closeButton = lightbox?.querySelector(".lightbox__close");

  function openLightbox(trigger) {
    if (!lightbox || !dialogImage) return;
    const img = trigger.querySelector(".certificate__image");
    if (!img) return;
    dialogImage.src = img.currentSrc || img.src;
    dialogImage.alt = img.alt;
    dialogImage.width = img.naturalWidth || img.width;
    dialogImage.height = img.naturalHeight || img.height;
    if (dialogTitle) dialogTitle.textContent = trigger.dataset.title || "";
    if (dialogMeta) dialogMeta.textContent = trigger.dataset.meta || "";
    lightbox.showModal();
  }

  for (const trigger of triggers) {
    trigger.addEventListener("click", () => openLightbox(trigger));
  }

  closeButton?.addEventListener("click", () => lightbox.close());
  lightbox?.addEventListener("click", (event) => {
    if (event.target === lightbox) lightbox.close();
  });

  function updateScroll(viewHeight) {
    const headerRect = header.getBoundingClientRect();
    const headerProgress = smoothstep(clamp((viewHeight * 0.92 - headerRect.top) / Math.max(1, viewHeight * 0.42)));
    bridge.style.setProperty("--hackathons-bridge-opacity", range(headerProgress, 0, 0.65));
    header.style.setProperty("--hackathons-header-opacity", headerProgress);
    header.style.setProperty("--hackathons-header-y", `${lerp(20, 0, headerProgress)}px`);

    for (let i = 0; i < cards.length; i++) {
      const card = cards[i];
      const rect = card.getBoundingClientRect();
      const raw = clamp((viewHeight * 0.94 - rect.top) / Math.max(1, viewHeight * 0.52));
      const progress = range(raw, i * 0.08, 0.92 + i * 0.08);
      card.style.setProperty("--cert-opacity", progress);
      card.style.setProperty("--cert-y", `${lerp(26, 0, progress)}px`);
      card.style.setProperty("--cert-scale", lerp(0.97, 1, progress));
    }
  }

  function reset() {
    bridge.style.removeProperty("--hackathons-bridge-opacity");
    header.style.removeProperty("--hackathons-header-opacity");
    header.style.removeProperty("--hackathons-header-y");
    for (const card of cards) {
      for (const prop of ["--cert-opacity", "--cert-y", "--cert-scale"]) {
        card.style.removeProperty(prop);
      }
    }
  }

  return { updateScroll, reset };
}
