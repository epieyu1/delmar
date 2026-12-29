// Ventanas CSS representativas: Mac Retina, Windows escalado, Full HD, QHD
// y ultrapanorámica. Emular ventana/DPR no equivale a ejecutar el SO físico.
export const encuadres = [
  [1512, 982, 2, "escritorio"],
  [1728, 1117, 2, "escritorio"],
  [1440, 900, 2, "escritorio"],
  [1366, 768, 1, "laptop"],
  [1280, 800, 1.25, "laptop"],
  [1536, 864, 1.25, "laptop"],
  [1920, 1080, 1, "escritorio"],
  [2560, 1440, 1, "escritorio"],
  [3440, 1440, 1, "escritorio"],
];

export async function inspeccionarEncuadre(profile) {
  const hero = document.querySelector(".hero");
  const paisaje = hero.querySelector(".landscape");
  const video = paisaje.querySelector("video");
  const poster = paisaje.querySelector("img");
  await poster.decode();
  const h = hero.getBoundingClientRect();
  const sameBounds = (el) => {
    const r = el.getBoundingClientRect();
    return ["x", "y", "width", "height"].every((key) => Math.abs(r[key] - h[key]) <= 1);
  };
  const inspect = (el, w, tall) => {
    const style = getComputedStyle(el);
    const bounds = el.getBoundingClientRect();
    const factor = Math.min(bounds.width / w, bounds.height / tall);
    return {
      fit: style.objectFit,
      position: style.objectPosition,
      ratio: w / tall,
      bounds: sameBounds(el),
      visibleWidth: w * factor,
      visibleHeight: tall * factor,
    };
  };
  const still = inspect(poster, poster.naturalWidth, poster.naturalHeight);
  const film = inspect(video, video.videoWidth, video.videoHeight);
  const style = getComputedStyle(paisaje);
  const valid = (item) => item.fit === "contain" && item.position === "50% 50%" &&
    Math.abs(item.ratio - 16 / 9) < 0.01 && item.bounds;
  const expectedWidth = profile === "laptop" ? 1440 : 1920;
  return {
    ok: valid(still) && valid(film) && sameBounds(paisaje) &&
      style.scale === "none" && style.translate === "none" &&
      style.animationName === "none" &&
      new RegExp(`atardecer-${profile}\\.(mp4|webm)$`).test(new URL(video.currentSrc).pathname) &&
      /[?]v=[a-f0-9]{16}$/.test(video.currentSrc) &&
      video.videoWidth === expectedWidth && video.videoHeight === expectedWidth * 9 / 16 &&
      video.hasAttribute("data-ready") && !video.paused,
    still, film, source: video.currentSrc,
    scale: style.scale, translate: style.translate, animation: style.animationName,
    hero: { width: h.width, height: h.height },
  };
}
