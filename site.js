(() => {
  document.querySelectorAll("[data-compare]").forEach((cmp) => {
    const range = cmp.querySelector(".cmp__range");
    const set = (v) => cmp.style.setProperty("--pos", `${v}%`);
    set(range.value);
    range.addEventListener("input", () => set(range.value));
  });

  document.querySelectorAll("[data-drawer]").forEach((dw) => {
    const track = dw.querySelector("[data-drawer-track]");
    const step = () => Math.max(240, track.clientWidth * 0.7);
    dw.querySelector("[data-drawer-prev]")?.addEventListener("click", () => track.scrollBy({ left: -step(), behavior: "smooth" }));
    dw.querySelector("[data-drawer-next]")?.addEventListener("click", () => track.scrollBy({ left: step(), behavior: "smooth" }));
  });

  const nav = document.querySelector(".pn");
  if (nav) {
    const list = nav.querySelector("ol");
    const obs = new MutationObserver(() => {
      const active = nav.querySelector("a.is-active");
      if (active && window.innerWidth < 900) {
        const li = active.parentElement;
        list.scrollTo({ left: li.offsetLeft - 16, behavior: "smooth" });
      }
    });
    obs.observe(nav, { subtree: true, attributes: true, attributeFilter: ["class"] });
  }

  const split = document.querySelector("[data-crisp-wordmark]");
  if (split) {
    const mark = split.parentElement;
    const hero = mark.parentElement;
    let queued = false;
    const fit = () => {
      queued = false;
      const dpr = window.devicePixelRatio || 1;
      split.classList.remove("is-crisp");
      ["--h", "--lw", "--rw", "--bt", "--bh", "width", "margin-left"].forEach((p) => split.style.removeProperty(p));
      mark.style.removeProperty("top");
      const n = Math.max(1, Math.round((split.getBoundingClientRect().height * dpr) / 8));
      const px = (dev) => `${dev / dpr}px`;
      split.style.setProperty("--h", px(8 * n));
      split.style.setProperty("--lw", px(25 * n));
      split.style.setProperty("--rw", px(23 * n));
      split.style.setProperty("--bt", px(5 * n));
      split.style.setProperty("--bh", px(n));
      split.classList.add("is-crisp");
      const heroBox = hero.getBoundingClientRect();
      const markH = mark.getBoundingClientRect().height;
      mark.style.top = px(Math.round(((heroBox.height - markH) / 2) * dpr));
      const left = mark.getBoundingClientRect().left * dpr;
      const shift = Math.ceil(left - 1e-6) - left;
      split.style.marginLeft = px(shift);
      split.style.width = px(Math.floor(mark.getBoundingClientRect().width * dpr - shift));
    };
    const queue = () => { if (!queued) { queued = true; requestAnimationFrame(fit); } };
    fit();
    window.addEventListener("resize", queue);
    window.addEventListener("load", queue);
    document.fonts?.ready.then(queue);
    matchMedia(`(resolution: ${window.devicePixelRatio}dppx)`).addEventListener?.("change", queue);
  }

  document.querySelectorAll("video[data-autoplay]").forEach((v) => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      v.controls = true;
      v.preload = "metadata";
      return;
    }
    new IntersectionObserver(([e]) => {
      if (e.isIntersecting) v.play().catch(() => { v.controls = true; });
      else v.pause();
    }, { threshold: 0.25 }).observe(v);
  });
})();
