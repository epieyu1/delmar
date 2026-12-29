const $ = (s, root = document) => root.querySelector(s);
const $$ = (s, root = document) => Array.from(root.querySelectorAll(s));
const items = JSON.parse($("#items").textContent);
const analyticsCfg = (() => {
  try {
    return JSON.parse($("#analytics-cfg")?.textContent || "null");
  } catch {
    return null;
  }
})();
function trackIntent(productId, eventType, variantIndex = null) {
  if (
    !analyticsCfg ||
    !analyticsCfg.host ||
    location.hostname !== analyticsCfg.host ||
    !productId
  )
    return;
  try {
    fetch(analyticsCfg.url + "/rest/v1/rpc/record_intent_event", {
      method: "POST",
      keepalive: true,
      headers: {
        "Content-Type": "application/json",
        apikey: analyticsCfg.apikey,
      },
      body: JSON.stringify({
        p_product_id: productId,
        p_event_type: eventType,
        p_variant: variantIndex,
      }),
    }).catch(() => {});
  } catch {}
}
const money = (n) => "$" + n.toLocaleString("es-CO") + " COP";
const byId = (id) => items.find((item) => item.id === id);
const viewQuery = (item, view) =>
  view === item.galleryOrder[0] ? "" : "?foto=" + view;
const normalize = (s) =>
  s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
function matches(item, query) {
  const text = normalize(
    [
      item.title,
      item.category,
      item.desc,
      item.name,
      item.keywords || "",
      ...item.views,
    ].join(" "),
  );
  return normalize(query)
    .split(/\s+/)
    .every((term) => text.includes(term));
}
const notice = $(".notice");
let timer;
function announce(text) {
  clearTimeout(timer);
  notice.textContent = text;
  timer = setTimeout(() => (notice.textContent = ""), 3000);
}
for (const link of $$("header nav a")) {
  if (location.hash === link.hash && link.pathname === location.pathname)
    link.setAttribute("aria-current", "page");
}
function activeLink() {
  $("header").classList.toggle("scrolled", scrollY > 16);
  const sections = $$("main section[id]").filter(
    (el) => el.getBoundingClientRect().top < innerHeight * 0.35,
  );
  const active =
    location.pathname === "/"
      ? "/" +
        (sections.at(-1)?.id === "historia" ? "#historia" : "")
      : "/catalogo/";
  $$("header nav a").forEach((link) => {
    if (link.getAttribute("href") === active)
      link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  });
}
window.addEventListener("scroll", activeLink, { passive: true });
activeLink();
let bag = new Map();
const storeKey = "delmar.bolsa";
function read() {
  try {
    const raw =
      localStorage.getItem(storeKey) ||
      localStorage.getItem("delmar.favoritos") ||
      "[]";
    const stored = JSON.parse(raw);
    if (!Array.isArray(stored)) return;
    const entries = stored.flatMap((entry) => {
      const [id, n] = Array.isArray(entry) ? entry : [entry, 1];
      const item = byId(id);
      if (!item) return [];
      const view =
        Number.isInteger(n) && n >= 1 && n <= item.views.length
          ? n
          : item.galleryOrder[0];
      return [[id, view]];
    });
    bag = new Map(entries);
  } catch {}
}
function refresh() {
  for (const b of $$("[data-save]")) {
    const id = b.dataset.save;
    const selected = b.dataset.view ? Number(b.dataset.view) : null;
    const saved = bag.has(id);
    const matchesView =
      saved && (selected === null || bag.get(id) === selected);
    b.setAttribute("aria-pressed", matchesView);
    b.setAttribute(
      "aria-label",
      (matchesView
        ? "Quitar de la bolsa "
        : saved
          ? "Actualizar en la bolsa "
          : "Agregar a la bolsa ") + byId(id).title,
    );
  }
  const badge = $(".badge");
  badge.hidden = !bag.size;
  badge.textContent = bag.size;
  badge.parentElement.setAttribute("aria-label", "Mi bolsa, " + bag.size);
}
function renderBag() {
  const root = $("#bolsa");
  const list = $(".list", root);
  const found = items.filter((item) => bag.has(item.id));
  $("[role=status]", root).textContent = found.length
    ? found.length + (found.length === 1 ? " pieza" : " piezas")
    : "Tu bolsa está vacía. Toca el ícono de bolsa en una pieza para agregarla aquí.";
  list.replaceChildren();
  $(".bag-help", root).hidden = found.length === 0;
  for (const item of found) {
    const row = document.createElement("div");
    const link = document.createElement("a");
    const view = bag.get(item.id);
    link.href = item.path + viewQuery(item, view);
    const img = new Image(70, 82);
    img.src = item.thumbnails[view - 1];
    img.alt = "";
    const label = document.createElement("span");
    const price = document.createElement("small");
    price.textContent = money(item.effective_price || item.price);
    const variant = document.createElement("small");
    variant.textContent = item.views[view - 1];
    label.append(item.title, variant, price);
    link.append(img, label);
    row.append(link);
    const button = document.createElement("button");
    button.type = "button";
    button.className = "control";
    button.dataset.save = item.id;
    button.append($("[data-close] svg").cloneNode(true));
    row.append(button);
    list.append(row);
  }
  refresh();
}
read();
refresh();
window.addEventListener("pageshow", () => {
  read();
  refresh();
});
window.addEventListener("storage", () => {
  read();
  refresh();
  if ($("#bolsa").open) renderBag();
});
document.addEventListener("click", (e) => {
  const b = e.target.closest("[data-save]");
  if (!b) return;
  const id = b.dataset.save;
  const selected = b.dataset.view ? Number(b.dataset.view) : null;
  const alreadySaved = bag.has(id);
  const removing =
    alreadySaved && (selected === null || bag.get(id) === selected);
  if (removing) bag.delete(id);
  else {
    const v = selected || byId(id).galleryOrder[0];
    bag.set(id, v);
    trackIntent(id, "bag_add", v);
  }
  try {
    localStorage.setItem(storeKey, JSON.stringify([...bag]));
  } catch {}
  if ($("#bolsa").open) {
    const index = $$("#bolsa [data-save]").indexOf(b);
    renderBag();
    const remaining = $$("#bolsa [data-save]");
    (remaining[index] || remaining.at(-1) || $("#bolsa [data-close]")).focus();
  } else {
    refresh();
    announce(
      removing
        ? "Pieza quitada de tu bolsa"
        : alreadySaved
          ? "Diseño actualizado en tu bolsa"
          : "Pieza agregada a tu bolsa",
    );
  }
});
for (const b of $$("[data-dialog]"))
  b.onclick = () => {
    const id = b.dataset.dialog;
    const d = $("#" + id);
    d.onclose = () => {
      if (!document.querySelector("dialog[open]"))
        b.focus({ preventScroll: true });
    };
    if (id === "bolsa") renderBag();
    d.showModal();
  };
for (const d of $$("dialog")) {
  d.addEventListener("click", (e) => {
    if (e.target === d || e.target.closest("[data-close], a")) d.close();
  });
}
function carousel(root, change) {
  if (!root) return;
  $$("[data-dir]", root).forEach(
    (b) => (b.onclick = () => change(Number(b.dataset.dir))),
  );
  root.addEventListener("keydown", (e) => {
    if (["ArrowLeft", "ArrowRight"].includes(e.key)) {
      e.preventDefault();
      change(e.key === "ArrowLeft" ? -1 : 1);
    }
  });
  let start;
  root.addEventListener(
    "touchstart",
    (e) => {
      start = e.touches.length === 1 ? e.touches[0] : null;
    },
    { passive: true },
  );
  root.addEventListener(
    "touchend",
    (e) => {
      if (!start || $("[aria-pressed=true]", root)) return;
      const t = e.changedTouches[0],
        dx = t.clientX - start.clientX,
        dy = t.clientY - start.clientY;
      if (Math.abs(dx) > 60 && Math.abs(dy) < Math.abs(dx) * 0.52)
        change(dx > 0 ? -1 : 1);
      start = null;
    },
    { passive: true },
  );
}
// Las diapositivas superpuestas están a la misma distancia del viewport.
// Solo se prepara la próxima, dejando acabar la primera pintura y la transición.
function loadImage(container) {
  const img = container && $("img", container);
  if (img?.loading === "lazy") img.loading = "eager";
  return img;
}
function scheduleSlide(next, delay, advance) {
  let cancelled = false;
  let timer = setTimeout(() => {
    const img = loadImage(next);
    timer = setTimeout(async () => {
      try {
        await img.decode();
      } catch {
        // La fuente pudo cambiar al girar el teléfono o al reintentar una foto.
      }
      if (!cancelled) advance(img.complete && img.naturalWidth > 0);
    }, delay / 2);
  }, delay / 2);
  return () => {
    cancelled = true;
    clearTimeout(timer);
  };
}
function prepareNearby(selector, margin) {
  const sections = $$(selector);
  if (!sections.length) return null;
  const nearby = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      const section = entry.target;
      $$("img", section).forEach((img) => { img.loading = "eager"; });
      nearby.unobserve(section);
    }
  }, { rootMargin: margin + "px 0px" });
  sections.forEach((section) => nearby.observe(section));
  return nearby;
}
prepareNearby(".band-quote, .band-best", 480);
const nearbyTiles = prepareNearby(".catalog .card:nth-child(n+5) .tile, .detail .tile", 240);
function heroVideo(hero, reducedMotion) {
  const video = $(".landscape-video", hero);
  const portrait = matchMedia("(max-width: 710px) and (max-aspect-ratio: 4/5)");
  const tablet = matchMedia("(max-aspect-ratio: 6/5)");
  const laptop = matchMedia("(max-width: 1536px)");
  const retina = matchMedia("(min-width: 1024px) and (min-resolution: 1.5dppx)");
  const files = JSON.parse(video.dataset.files);
  const connection = navigator.connection;
  let forceMp4 = !video.canPlayType('video/webm; codecs="vp9,opus"');
  let unlocked = false;
  let visible = false;
  let ready = false;
  let resumeAt = 0;
  const profile = () =>
    portrait.matches
      ? "movil"
      : tablet.matches
        ? "tableta"
        : laptop.matches && !retina.matches
          ? "laptop"
          : "escritorio";
  const source = () =>
    files[profile() + (forceMp4 ? ".mp4" : ".webm")];
  function sync() {
    const saveData = connection?.saveData || /^(slow-2g|2g|3g)$/.test(connection?.effectiveType);
    const wantsVideo = !reducedMotion.matches && (!saveData || unlocked);
    if (!ready || !visible || !wantsVideo || document.hidden) {
      video.pause();
      return;
    }
    const next = source();
    if (video.getAttribute("src") !== next || video.error) {
      resumeAt = video.currentTime || resumeAt;
      video.removeAttribute("data-ready");
      video.src = next;
    }
    video.muted = !unlocked;
    if (video.paused) video.play().catch(() => {});
  }
  const unlockSound = () => {
    if (!unlocked) {
      unlocked = true;
      sync();
    }
  };
  window.addEventListener("pointerdown", unlockSound, { once: true, passive: true });
  window.addEventListener("keydown", unlockSound, { once: true, passive: true });
  video.addEventListener("loadedmetadata", () => {
    if (resumeAt && Number.isFinite(video.duration)) {
      video.currentTime = Math.min(resumeAt, Math.max(0, video.duration - 0.1));
      resumeAt = 0;
    }
  });
  video.addEventListener("playing", () => {
    video.setAttribute("data-ready", "");
  });
  video.addEventListener("error", () => {
    video.removeAttribute("data-ready");
    if (!forceMp4) {
      forceMp4 = true;
      sync();
    }
  });
  function resizeVideo() {
    if (video.getAttribute("src") && video.getAttribute("src") !== source() && video.paused) {
      resumeAt = video.currentTime || resumeAt;
      video.removeAttribute("data-ready");
      video.removeAttribute("src");
      video.load();
    }
    sync();
  }
  portrait.addEventListener("change", resizeVideo);
  tablet.addEventListener("change", resizeVideo);
  laptop.addEventListener("change", resizeVideo);
  retina.addEventListener("change", resizeVideo);
  connection?.addEventListener?.("change", sync);
  reducedMotion.addEventListener("change", sync);
  document.addEventListener("visibilitychange", sync);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting && entry.intersectionRatio >= 0.05;
    sync();
  }, { threshold: [0, 0.05] }).observe(hero);
  const start = () => requestAnimationFrame(() => {
    ready = true;
    sync();
  });
  if (document.readyState === "complete") start();
  else window.addEventListener("load", start, { once: true });
}
function bindCarouselPause(root, onState) {
  let hovered = false;
  let focused = false;
  const sync = () => onState(hovered || focused);
  root.addEventListener("pointerenter", (e) => {
    if (e.pointerType !== "mouse") return;
    hovered = true;
    sync();
  });
  root.addEventListener("pointerleave", (e) => {
    if (e.pointerType !== "mouse") return;
    hovered = false;
    sync();
  });
  root.addEventListener("focusin", () => {
    focused = true;
    sync();
  });
  root.addEventListener("focusout", (e) => {
    if (e.relatedTarget && root.contains(e.relatedTarget)) return;
    focused = false;
    sync();
  });
}
const hero = $(".hero");
if (hero) {
  const frames = $$(".frame", hero),
    scene = $(".pieces", hero),
    spot = $(".spot", hero),
    explore = $(".hero-actions .explore", hero),
    copy = $(".copy", hero),
    sand = $(".sand", hero);
  const mobile = matchMedia("(max-width:710px)");
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  heroVideo(hero, reducedMotion);
  function updateShading() {
    const top = hero.getBoundingClientRect().top;
    const copyEnd = copy.getBoundingClientRect().bottom - top + 4;
    const sandStart = sand.getBoundingClientRect().top - top - 4;
    hero.style.setProperty("--hero-copy-end", copyEnd + "px");
    hero.style.setProperty("--hero-sand-start", sandStart + "px");
  }
  const shading = new ResizeObserver(updateShading);
  for (const area of [hero, copy, sand]) shading.observe(area);
  updateShading();
  let current = 0,
    start = null,
    suppress = false;
  let pointer = null,
    dragDepth = 0,
    depthFrame = 0;
  function updateDepth() {
    depthFrame = 0;
    const rect = hero.getBoundingClientRect();
    if (rect.bottom <= 0 || rect.top >= innerHeight) return;
    const clamp = (n) => Math.max(-1, Math.min(1, n));
    const x = pointer
      ? clamp(((pointer.x - rect.left) / rect.width) * 2 - 1)
      : 0;
    const y = pointer
      ? clamp(((pointer.y - rect.top) / rect.height) * 2 - 1)
      : 0;
    const scrollDepth = Math.min(14, Math.max(0, -rect.top) * 0.06);
    const landscapeY = Math.min(14, -y * 6 + scrollDepth);
    hero.style.setProperty("--landscape-x", (-x * 10 + dragDepth) + "px");
    hero.style.setProperty("--landscape-y", landscapeY + "px");
    hero.style.setProperty("--piece-x", x * 5 + "px");
    hero.style.setProperty("--piece-y", y * 4 + "px");
  }
  function requestDepth() {
    if (!depthFrame && !reducedMotion.matches)
      depthFrame = requestAnimationFrame(updateDepth);
  }
  hero.addEventListener("pointermove", (e) => {
    if (e.pointerType !== "mouse" || start) return;
    pointer = { x: e.clientX, y: e.clientY };
    requestDepth();
  });
  hero.addEventListener("pointerleave", () => {
    pointer = null;
    requestDepth();
  });
  window.addEventListener("scroll", requestDepth, { passive: true });
  reducedMotion.addEventListener("change", () => {
    cancelAnimationFrame(depthFrame);
    depthFrame = 0;
    pointer = null;
    dragDepth = 0;
    requestDepth();
  });
  function move(dir, resetAuto = false) {
    const refocus = frames.includes(document.activeElement);
    const n = frames.length;
    current = (current + n + dir) % n;
    frames.forEach((el, i) => {
      const pos = ((i - current + n + 2) % n) - 2;
      el.dataset.pos = pos;
      el.inert = Math.abs(pos) > (mobile.matches ? 0 : 1);
      if (!el.inert) loadImage(el);
      el.setAttribute(
        "aria-label",
        (pos ? "Centrar " : "Ver ") + el.dataset.title,
      );
    });
    if (dir) history.replaceState({ ...history.state, featured: current }, "");
    const selected = frames[current];
    spot.href = selected.href;
    $("strong", spot).textContent = selected.dataset.title;
    $("span", spot).textContent = selected.dataset.price;
    if (explore && selected.dataset.wa) explore.href = selected.dataset.wa;
    if (refocus) selected.focus({ preventScroll: true });
    if (resetAuto) restartAuto();
  }
  let cancelAuto;
  let heroInView = true;
  let heroPaused = false;
  function stopAuto() {
    cancelAuto?.();
  }
  function restartAuto() {
    stopAuto();
    if (
      reducedMotion.matches ||
      document.hidden ||
      !heroInView ||
      heroPaused ||
      frames.length < 2
    )
      return;
    cancelAuto = scheduleSlide(frames[(current + 1) % frames.length], 5200, (ready) => {
      if (
        ready &&
        !start &&
        !reducedMotion.matches &&
        !document.hidden &&
        heroInView &&
        !heroPaused
      )
        move(1);
      restartAuto();
    });
  }
  bindCarouselPause(hero, (paused) => {
    heroPaused = paused;
    if (paused) stopAuto();
    else restartAuto();
  });
  new IntersectionObserver(([entry]) => {
    heroInView = entry.isIntersecting && entry.intersectionRatio >= 0.15;
    if (heroInView) restartAuto();
    else stopAuto();
  }, { threshold: [0, 0.15] }).observe(hero);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) stopAuto();
    else restartAuto();
  });
  reducedMotion.addEventListener("change", () => {
    if (reducedMotion.matches) stopAuto();
    else restartAuto();
  });
  mobile.addEventListener("change", () => move(0));
  const featured = Number(history.state?.featured);
  move(
    Number.isInteger(featured) && featured >= 0 && featured < frames.length
      ? featured
      : 0,
  );
  restartAuto();
  $$("[data-dir]", hero).forEach(
    (b) => (b.onclick = () => move(+b.dataset.dir, true)),
  );
  hero.addEventListener("keydown", (e) => {
    if (!["ArrowLeft", "ArrowRight"].includes(e.key)) return;
    e.preventDefault();
    move(e.key === "ArrowLeft" ? -1 : 1, true);
  });
  scene.addEventListener("pointerdown", (e) => {
    if (!e.isPrimary || e.button !== 0) return;
    suppress = false;
    start = { x: e.clientX, y: e.clientY, id: e.pointerId };
    pointer = null;
    requestDepth();
  });
  scene.addEventListener("pointermove", (e) => {
    if (e.pointerId !== start?.id) return;
    const dx = e.clientX - start.x;
    if (Math.abs(dx) < 7 && !suppress) return;
    if (!suppress) {
      loadImage(frames[(current + (dx > 0 ? -1 : 1) + frames.length) % frames.length]);
      scene.setPointerCapture(e.pointerId);
    }
    suppress = true;
    const shift = Math.max(-110, Math.min(110, dx * 0.55));
    scene.style.setProperty("--shift", shift + "px");
    dragDepth = shift * 0.07;
    requestDepth();
  });
  function release(e) {
    if (e.pointerId !== start?.id) return;
    const dx = e.clientX - start.x;
    if (
      e.type === "pointerup" &&
      Math.abs(dx) > 38 &&
      Math.abs(dx) > Math.abs(e.clientY - start.y)
    )
      move(dx > 0 ? -1 : 1, true);
    start = null;
    scene.style.removeProperty("--shift");
    dragDepth = 0;
    requestDepth();
  }
  scene.onpointerup = scene.onpointercancel = release;
  scene.addEventListener("lostpointercapture", (e) => {
    if (e.target === scene) release(e);
  });
  scene.addEventListener("click", (e) => {
    const link = e.target.closest(".frame");
    if (!link) return;
    if (suppress && e.detail) {
      e.preventDefault();
      return;
    }
    if (+link.dataset.pos && !e.ctrlKey && !e.metaKey) {
      e.preventDefault();
      move(+link.dataset.pos, true);
    }
  });
}
const editorialRoot = $(".band-editorial");
if (editorialRoot) {
  const eSlides = $$("[data-editorial-slide]", editorialRoot);
  const eCopy = $(".editorial-copy", editorialRoot);
  const eTitle = $("h2", editorialRoot);
  const eDesktopDesc = $(".only-desktop", editorialRoot);
  const eBtn = $(".editorial-btn", editorialRoot);
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let eIndex = 0;
  let cancelEditorial;
  let eFadeTimer = 0;
  let eVisible = false;
  let ePaused = false;
  // Empezar al acercarse con el primer desplazamiento o al entrar directamente
  // en la sección. En reposo la portada solo necesita las fotos visibles.
  function prepareEditorial() {
    loadImage(eSlides[eIndex]);
  }
  window.addEventListener("scroll", prepareEditorial, { once: true, passive: true });
  function showEditorial(next) {
    if (!eSlides.length) return;
    eIndex = (next + eSlides.length) % eSlides.length;
    eSlides.forEach((el, i) => (el.dataset.active = String(i === eIndex)));
    const cur = eSlides[eIndex];
    clearTimeout(eFadeTimer);
    if (eCopy && !reduced.matches) {
      eCopy.dataset.fading = "true";
      eFadeTimer = setTimeout(() => {
        if (eTitle && cur.dataset.title) eTitle.textContent = cur.dataset.title;
        if (eDesktopDesc && cur.dataset.desc)
          eDesktopDesc.textContent = " " + cur.dataset.desc;
        if (eBtn && cur.dataset.href) eBtn.href = cur.dataset.href;
        delete eCopy.dataset.fading;
      }, 360);
    } else {
      if (eTitle && cur.dataset.title) eTitle.textContent = cur.dataset.title;
      if (eDesktopDesc && cur.dataset.desc)
        eDesktopDesc.textContent = " " + cur.dataset.desc;
      if (eBtn && cur.dataset.href) eBtn.href = cur.dataset.href;
    }
  }
  function stopEditorial() {
    cancelEditorial?.();
  }
  function startEditorial() {
    stopEditorial();
    if (
      reduced.matches ||
      document.hidden ||
      !eVisible ||
      ePaused ||
      eSlides.length < 2
    )
      return;
    const next = (eIndex + 1) % eSlides.length;
    cancelEditorial = scheduleSlide(eSlides[next], 5600, (ready) => {
      if (
        ready &&
        eVisible &&
        !document.hidden &&
        !reduced.matches &&
        !ePaused
      )
        showEditorial(next);
      startEditorial();
    });
  }
  bindCarouselPause(editorialRoot, (paused) => {
    ePaused = paused;
    if (paused) stopEditorial();
    else startEditorial();
  });
  new IntersectionObserver(
    ([entry]) => {
      if (entry.isIntersecting) prepareEditorial();
      eVisible = entry.isIntersecting && entry.intersectionRatio >= 0.15;
      if (eVisible) startEditorial();
      else stopEditorial();
    },
    { threshold: [0, 0.15] },
  ).observe(editorialRoot);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) stopEditorial();
    else startEditorial();
  });
  reduced.addEventListener("change", () => {
    if (reduced.matches) stopEditorial();
    else startEditorial();
  });
}

const filter = $("#filter");
if (filter) {
  const params = new URLSearchParams(location.search);
  const tabs = $$("[data-category]");
  const preset =
    $('[data-category][aria-pressed="true"]')?.dataset.category || "Todas";
  const basePath = location.pathname;
  let category = params.get("tipo") || preset;
  if (!tabs.some((b) => b.dataset.category === category)) category = preset;
  filter.value = params.get("q") || "";
  const update = () => {
    let n = 0;
    for (const b of tabs)
      b.setAttribute("aria-pressed", b.dataset.category === category);
    for (const card of $$(".card")) {
      const p = byId(card.dataset.id);
      const matchCat =
        category === "Todas" ||
        (category === "Ofertas" ? Boolean(p.active_offer) : category === p.category);
      card.hidden = !matchCat || !matches(p, filter.value);
      if (!card.hidden) n++;
    }
    for (const card of $$(".card:not([hidden])")) {
      const lazy = $$("img[loading='lazy']", card);
      if (!lazy.length) continue;
      if (card.getBoundingClientRect().top < innerHeight + 240) {
        lazy.forEach((img) => {
          img.loading = "eager";
        });
      } else if (nearbyTiles) {
        const tile = $(".tile", card);
        if (tile) nearbyTiles.observe(tile);
      }
    }
    $(".results span").textContent = n
      ? n + (n === 1 ? " pieza" : " piezas")
      : "No hay piezas con estos filtros.";
    $(".reset").hidden = !filter.value && category === "Todas";
    const url = new URL(location.href);
    let tipoParam = "";
    if (preset !== "Todas") {
      if (category === preset) {
        url.pathname = basePath;
      } else {
        url.pathname = "/catalogo/";
        tipoParam = category === "Todas" ? "" : category;
      }
    } else {
      tipoParam = category === "Todas" ? "" : category;
    }
    for (const [key, v] of Object.entries({
      tipo: tipoParam,
      q: filter.value,
    })) {
      if (v) url.searchParams.set(key, v);
      else url.searchParams.delete(key);
    }
    history.replaceState(null, "", url);
  };
  tabs.forEach(
    (b) =>
      (b.onclick = () => {
        category = b.dataset.category;
        update();
      }),
  );
  filter.oninput = update;
  $(".reset").onclick = () => {
    category = "Todas";
    filter.value = "";
    update();
    filter.focus();
  };
  update();
}
const zoom = $("#zoom");
if (zoom) {
  const photos = $$(".photo"),
    thumbs = $$(".thumbs a");
  const p = items.find(
    (item) => item.path === location.pathname.replace(/index\.html$/, ""),
  );
  const zoomBtn = $(".zoom-scroll button");
  const embroidery = $("[data-embroidery]");
  let index = 0;
  function zoomImage() {
    zoomBtn.setAttribute("aria-pressed", "false");
    $("img", zoomBtn).src = photos[index].href;
    $("img", zoomBtn).alt = p.views[p.galleryOrder[index] - 1];
  }
  function select(i) {
    const focused = photos[index] === document.activeElement;
    index = (i + photos.length) % photos.length;
    const view = p.galleryOrder[index];
    const label = p.views[view - 1];
    if (embroidery) embroidery.href = photos[index].href;
    photos.forEach((el, j) => (el.hidden = j !== index));
    if (focused) photos[index].focus();
    thumbs.forEach((el, j) => el.setAttribute("aria-current", j === index));
    $(".caption").textContent =
      (photos.length > 1 ? `${index + 1} / ${photos.length} · ` : "") +
      label;
    const url = new URL(location.href);
    if (index) url.searchParams.set("foto", view);
    else url.searchParams.delete("foto");
    history.replaceState(null, "", url);
    const saveButton = $(".order [data-save]");
    saveButton.dataset.view = String(view);
    refresh();
    const choice = $(".choice-label strong");
    if (choice) choice.textContent = label;
    const order = $(".order a");
    const target = new URL(order.href);
    const web =
      $("link[rel=canonical]").href + viewQuery(p, view);
    const name = p.name;
    target.searchParams.set(
      "text",
      `Hola, Del Mar Artesanías. Me interesa ${p.title} (${money(p.effective_price || p.price)}). Referencia del catálogo «${name}». Foto ${index + 1} · ${label}. ¿Me confirman las medidas, la disponibilidad y las opciones de envío?\n${web}`,
    );
    order.href = target;
    order.onclick = () => trackIntent(p.id, "whatsapp_click", view);
    if (zoom.open) zoomImage();
  }
  const requested = Number(new URLSearchParams(location.search).get("foto"));
  select(Math.max(0, p.galleryOrder.indexOf(requested)));
  trackIntent(p.id, "view", p.galleryOrder[index]);
  thumbs.forEach(
    (el, i) =>
      (el.onclick = (e) => {
        e.preventDefault();
        select(i);
      }),
  );
  let zoomTrigger;
  function openZoom(e) {
    e.preventDefault();
    zoomTrigger = e.currentTarget;
    zoomImage();
    zoom.showModal();
  }
  for (const el of photos) el.onclick = openZoom;
  if (embroidery) embroidery.onclick = openZoom;
  zoom.onclose = () => (zoomTrigger === embroidery ? embroidery : photos[index]).focus({ preventScroll: true });
  zoomBtn.onclick = (e) => {
    const expanded = zoomBtn.getAttribute("aria-pressed") !== "true";
    const rect = zoomBtn.getBoundingClientRect();
    const x = e.detail ? (e.clientX - rect.left) / rect.width : 0.5,
      y = e.detail ? (e.clientY - rect.top) / rect.height : 0.5;
    zoomBtn.setAttribute("aria-pressed", expanded);
    const parent = zoomBtn.parentElement;
    parent.scrollTo(
      zoomBtn.offsetWidth * x - parent.clientWidth / 2,
      zoomBtn.offsetHeight * y - parent.clientHeight / 2,
    );
  };
  carousel($(".stage"), (dir) => select(index + dir));
  carousel(zoom, (dir) => select(index + dir));
  $(".share").onclick = async () => {
    const url =
      $("link[rel=canonical]").href + viewQuery(p, p.galleryOrder[index]);
    try {
      if (navigator.share) await navigator.share({ title: p.title, url });
      else {
        await navigator.clipboard.writeText(url);
        announce("Enlace copiado");
      }
    } catch (error) {
      if (error.name !== "AbortError")
        window.prompt("Copia el enlace de la pieza", url);
    }
  };
}
function missing(el) {
  if (el.tagName !== "IMG" || el.dataset.retried) return;
  el.dataset.retried = "true";
  const alt = el.srcset
    .split(", ")
    .map((value) => value.split(" ")[0])
    .find((v) => v && !el.currentSrc.endsWith(v));
  if (alt && alt !== el.currentSrc) {
    el.closest("picture")?.querySelector("source")?.remove();
    el.removeAttribute("srcset");
    el.src = alt;
  } else el.classList.add("missing");
}
document.addEventListener("error", (e) => missing(e.target), true);
$$("img").forEach((img) => {
  // WebKit puede indicar complete antes de elegir la fuente de una imagen diferida.
  if (img.loading === "lazy" && !img.currentSrc) return;
  if (img.complete && !img.naturalWidth) missing(img);
});
{
  const story = $("#historia");
  const copy = $("[data-story-copy]");
  const media = $("[data-story-media]");
  const motion = window.matchMedia("(prefers-reduced-motion: no-preference)");
  const portraitMode = window.matchMedia("(max-aspect-ratio: 19/20)");
  if (story && copy && media) {
    const photo = $(".quote-photo img", media) || $("img", media);
    const caption = $(".quote-caption", media);
    const title = $(".quote-title", copy);
    let animated = false;
    let currentP = -1;
    let raf = 0;
    let lastTs = 0;
    const clamp = (v, min, max) => Math.min(max, Math.max(min, v));
    const smooth = (v) => {
      const t = clamp(v, 0, 1);
      return t * t * (3 - 2 * t);
    };
    const computeTarget = () => {
      const rect = story.getBoundingClientRect();
      const travel = Math.max(1, story.offsetHeight - window.innerHeight);
      return clamp(-rect.top / travel, 0, 1);
    };
    const renderStory = (p) => {
      const textOut = smooth((p - 0.06) / 0.38);
      const photoIn = smooth((p - 0.18) / 0.52);
      const captionIn = smooth((p - 0.32) / 0.46);
      copy.style.opacity = (1 - textOut).toFixed(3);
      title.style.transform = `translate3d(0, ${(-24 * textOut).toFixed(2)}px, 0)`;
      copy.style.pointerEvents = textOut > 0.85 ? "none" : "auto";
      media.style.opacity = photoIn.toFixed(3);
      if (photo) {
        photo.style.transform = `scale(${(1.045 - 0.045 * photoIn).toFixed(4)})`;
      }
      if (caption) {
        caption.style.opacity = captionIn.toFixed(3);
        caption.style.transform = `translate3d(0, ${((1 - captionIn) * 18).toFixed(2)}px, 0)`;
      }
      media.style.pointerEvents = photoIn > 0.2 ? "auto" : "none";
    };
    const stepStory = (ts) => {
      raf = 0;
      if (!animated) return;
      const target = computeTarget();
      const delta = Math.abs(target - currentP);
      if (currentP < 0 || delta > 0.42 || delta < 0.0015) {
        currentP = target;
        lastTs = ts;
        renderStory(currentP);
        return;
      }
      const dt = lastTs ? Math.min(48, Math.max(8, ts - lastTs)) : 16;
      lastTs = ts;
      const alpha = 1 - Math.exp(-dt / 22);
      currentP += (target - currentP) * alpha;
      renderStory(currentP);
      if (Math.abs(target - currentP) >= 0.0015) {
        raf = requestAnimationFrame(stepStory);
      }
    };
    const onScroll = () => {
      if (!animated || raf) return;
      lastTs = 0;
      raf = requestAnimationFrame(stepStory);
    };
    const adaptStory = () => {
      story.removeAttribute("data-story-flow");
      const headerBottom = Math.max(
        0,
        $("header")?.getBoundingClientRect().bottom || 0,
      );
      const stageH = Math.max(240, window.innerHeight - headerBottom);
      const capH = caption ? caption.offsetHeight : 0;
      const titleH = title ? title.offsetHeight : 0;
      const fits =
        titleH <= stageH * 0.92 &&
        (portraitMode.matches ? capH <= stageH * 0.56 : capH <= stageH * 0.92);
      story.toggleAttribute("data-story-flow", !fits);
      const next = motion.matches && fits;
      if (animated !== next) {
        animated = next;
        story.toggleAttribute("data-story-motion", animated);
        if (animated) {
          currentP = -1;
          window.addEventListener("scroll", onScroll, { passive: true });
        } else {
          if (raf) cancelAnimationFrame(raf);
          raf = 0;
          window.removeEventListener("scroll", onScroll);
          for (const el of [copy, title, media, photo, caption]) {
            if (el) {
              el.style.opacity = el.style.transform = el.style.pointerEvents = "";
            }
          }
        }
      }
      if (animated) {
        currentP = computeTarget();
        renderStory(currentP);
      }
    };
    adaptStory();
    if (caption) new ResizeObserver(adaptStory).observe(caption);
    motion.addEventListener("change", adaptStory);
    portraitMode.addEventListener("change", adaptStory);
    window.addEventListener("resize", adaptStory, { passive: true });
  }
}
{
  const footerEl = $("footer");
  const wordmark = $("[data-wordmark]", footerEl);
  const motion = window.matchMedia("(prefers-reduced-motion: no-preference)");
  if (footerEl && wordmark) {
    let footerInView = false;
    let footerRaf = 0;
    const clamp01 = (v) => Math.min(1, Math.max(0, v));
    const updateFooterTide = () => {
      if (!motion.matches || !footerInView) {
        wordmark.style.removeProperty("--tide");
        return;
      }
      const rect = footerEl.getBoundingClientRect();
      const progress = clamp01((rect.bottom - window.innerHeight) / Math.max(1, rect.height));
      wordmark.style.setProperty("--tide", progress.toFixed(3));
    };
    const onFooterScroll = () => {
      if (footerRaf || !footerInView) return;
      footerRaf = requestAnimationFrame(() => {
        footerRaf = 0;
        updateFooterTide();
      });
    };
    new IntersectionObserver(
      ([entry]) => {
        footerInView = entry.isIntersecting;
        if (entry.isIntersecting && motion.matches) {
          footerEl.classList.add("is-visible");
          updateFooterTide();
          window.addEventListener("scroll", onFooterScroll, { passive: true });
        } else {
          window.removeEventListener("scroll", onFooterScroll);
          if (!entry.isIntersecting) wordmark.style.removeProperty("--tide");
        }
      },
      { threshold: [0, 0.12] },
    ).observe(footerEl);
    motion.addEventListener("change", () => {
      if (!motion.matches) {
        footerEl.classList.remove("is-visible");
        wordmark.style.removeProperty("--tide");
      }
    });
  }
}
