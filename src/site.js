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
    ["localhost", "127.0.0.1"].includes(location.hostname) ||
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
    [item.title, item.category, item.desc, item.name, ...item.views].join(" "),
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
        (["historia", "oficio"].includes(sections.at(-1)?.id)
          ? "#" + sections.at(-1).id
          : "")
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
    img.src = "/img/" + item.id + "-" + view + "-176.webp";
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
function heroVideo(hero, reducedMotion) {
  const video = $(".landscape-video", hero);
  const portrait = matchMedia("(max-width: 710px) and (max-aspect-ratio: 4/5)");
  const tablet = matchMedia("(max-aspect-ratio: 4/3)");
  let unlocked = false;
  let visible = false;
  let ready = false;
  let resumeAt = 0;
  const source = () =>
    "/video/atardecer-" + (portrait.matches ? "movil" : tablet.matches ? "tableta" : "escritorio") + ".mp4";
  function sync() {
    const wantsVideo = !reducedMotion.matches;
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
      video.muted = false;
      if (video.paused && !reducedMotion.matches && visible) {
        video.play().catch(() => {});
      }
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
  reducedMotion.addEventListener("change", sync);
  document.addEventListener("visibilitychange", sync);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting && entry.intersectionRatio >= 0.05;
    sync();
  }, { threshold: [0, 0.05] }).observe(hero);
  const start = () => setTimeout(() => {
    ready = true;
    sync();
  }, 300);
  if (document.readyState === "complete") start();
  else window.addEventListener("load", start, { once: true });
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
  let autoTimer = 0;
  let heroInView = true;
  function stopAuto() {
    clearInterval(autoTimer);
    autoTimer = 0;
  }
  function restartAuto() {
    stopAuto();
    if (reducedMotion.matches || document.hidden || !heroInView) return;
    autoTimer = setInterval(() => {
      if (!start && !reducedMotion.matches && !document.hidden && heroInView) {
        move(1);
      }
    }, 5200);
  }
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
    if (!suppress) scene.setPointerCapture(e.pointerId);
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
function choose(key, containers) {
  const switches = $$("[data-" + key + "]");
  for (const button of switches)
    button.onclick = () => {
      const select = button.dataset[key];
      history.replaceState({ ...history.state, [key]: select }, "");
      switches.forEach((el) =>
        el.setAttribute("aria-pressed", el.dataset[key] === select),
      );
      for (const list of containers)
        $$(list + " > div").forEach((el, i) => (el.hidden = i !== +select));
    };
  const saved = history.state?.[key];
  if (saved != null)
    switches.find((btn) => btn.dataset[key] === saved)?.click();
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
  let eTimer = 0;
  let eFadeTimer = 0;
  let eVisible = false;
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
    clearInterval(eTimer);
    eTimer = 0;
  }
  function startEditorial() {
    stopEditorial();
    if (reduced.matches || document.hidden || !eVisible || eSlides.length < 2)
      return;
    eTimer = setInterval(() => showEditorial(eIndex + 1), 5600);
  }
  new IntersectionObserver(
    ([entry]) => {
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
  let category = params.get("tipo") || "Todas";
  const tabs = $$("[data-category]");
  if (!tabs.some((b) => b.dataset.category === category)) category = "Todas";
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
    $(".results span").textContent = n
      ? n + (n === 1 ? " pieza" : " piezas")
      : "No hay piezas con estos filtros.";
    $(".reset").hidden = !filter.value && category === "Todas";
    const url = new URL(location.href);
    for (const [key, v] of Object.entries({
      tipo: category === "Todas" ? "" : category,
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
  for (const el of photos)
    el.onclick = (e) => {
      e.preventDefault();
      zoomImage();
      zoom.showModal();
    };
  zoom.onclose = () => photos[index].focus({ preventScroll: true });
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
  if (img.complete && !img.naturalWidth) missing(img);
});
{
  const story = $("#historia");
  const copy = $("[data-story-copy]");
  const media = $("[data-story-media]");
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (story && copy && media && !reduced) {
    const clamp = (v, min, max) => Math.min(max, Math.max(min, v));
    const updateStory = () => {
      const rect = story.getBoundingClientRect();
      const travel = Math.max(1, story.offsetHeight - window.innerHeight);
      const p = clamp(-rect.top / travel, 0, 1);
      const textOut = clamp((p - 0.12) / 0.38, 0, 1);
      const mediaIn = clamp((p - 0.45) / 0.38, 0, 1);
      copy.style.opacity = (1 - textOut).toFixed(3);
      copy.style.transform = `translateY(${(-28 * textOut).toFixed(1)}px)`;
      copy.style.pointerEvents = textOut > 0.85 ? "none" : "auto";
      media.style.opacity = mediaIn.toFixed(3);
      media.style.transform = `translateY(${((1 - mediaIn) * 28).toFixed(1)}px) scale(${(0.95 + 0.05 * mediaIn).toFixed(3)})`;
      media.style.pointerEvents = mediaIn > 0.2 ? "auto" : "none";
    };
    let raf = 0;
    const onScroll = () => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        updateStory();
      });
    };
    updateStory();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
  }
}
