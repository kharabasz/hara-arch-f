(() => {
  const root = document.documentElement;
  const params = new URLSearchParams(location.search);
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches || params.has("still");
  if (params.has("still")) root.classList.add("is-still");
  root.classList.add("js");

  const menuToggle = document.querySelector("[data-menu-toggle]");
  if (menuToggle) {
    menuToggle.addEventListener("click", () => {
      const open = root.classList.toggle("menu-open");
      menuToggle.setAttribute("aria-expanded", String(open));
    });
  }

  const revealEls = [...document.querySelectorAll("[data-reveal]")];
  if (reduce || !("IntersectionObserver" in window)) {
    revealEls.forEach((el) => el.classList.add("is-in"));
  } else {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add("is-in");
          io.unobserve(e.target);
        }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    revealEls.forEach((el) => io.observe(el));
  }

  const parallaxEls = [...document.querySelectorAll("[data-parallax]")];
  const progressEls = [...document.querySelectorAll("[data-progress]")];
  const hscrolls = [...document.querySelectorAll("[data-hscroll]")];

  const sizeHscroll = () => {
    hscrolls.forEach((sec) => {
      const track = sec.querySelector("[data-hscroll-track]");
      if (!track) return;
      if (window.innerWidth < 900 || reduce) {
        sec.style.height = "";
        track.style.transform = "";
        sec.classList.add("is-flat");
        return;
      }
      sec.classList.remove("is-flat");
      const extra = track.scrollWidth - window.innerWidth;
      sec.style.height = `${window.innerHeight + Math.max(extra, 0)}px`;
      sec.dataset.extra = String(Math.max(extra, 0));
    });
  };

  let ticking = false;
  const update = () => {
    ticking = false;
    const vh = window.innerHeight;
    if (!reduce) {
      parallaxEls.forEach((el) => {
        const speed = parseFloat(el.dataset.parallax) || 0.12;
        const host = el.closest("[data-parallax-host]") || el.parentElement;
        const r = host.getBoundingClientRect();
        if (r.bottom < -vh || r.top > vh * 2) return;
        const center = r.top + r.height / 2 - vh / 2;
        el.style.transform = `translate3d(0, ${(-center * speed).toFixed(1)}px, 0)`;
      });
    }
    progressEls.forEach((el) => {
      const r = el.getBoundingClientRect();
      const total = r.height + vh;
      const p = Math.min(1, Math.max(0, (vh - r.top) / total));
      el.style.setProperty("--progress", p.toFixed(4));
      const pin = Math.min(1, Math.max(0, -r.top / Math.max(1, r.height - vh)));
      el.style.setProperty("--pin", pin.toFixed(4));
    });
    hscrolls.forEach((sec) => {
      if (sec.classList.contains("is-flat")) return;
      const track = sec.querySelector("[data-hscroll-track]");
      const extra = parseFloat(sec.dataset.extra || "0");
      const r = sec.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, -r.top / Math.max(1, r.height - vh)));
      track.style.transform = `translate3d(${(-extra * p).toFixed(1)}px, 0, 0)`;
      sec.style.setProperty("--pin", p.toFixed(4));
    });
    const y = window.scrollY;
    root.classList.toggle("is-scrolled", y > 40);
    root.style.setProperty("--scroll", String(y));
  };
  const onScroll = () => {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(update);
    }
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", () => { sizeHscroll(); onScroll(); });
  window.addEventListener("load", () => { sizeHscroll(); update(); });
  sizeHscroll();
  update();

  document.querySelectorAll("[data-filter-group]").forEach((group) => {
    const scope = document.querySelector(group.dataset.filterGroup) || document;
    const items = [...scope.querySelectorAll("[data-type]")];
    const buttons = [...group.querySelectorAll("[data-filter]")];
    const apply = (f) => {
      buttons.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.filter === f)));
      items.forEach((it) => {
        const show = f === "all" || it.dataset.type === f;
        it.hidden = !show;
      });
      const counter = document.querySelector("[data-filter-count]");
      if (counter) counter.textContent = String(new Set(items.filter((i) => !i.hidden).map((i) => i.getAttribute("href") || i)).size).padStart(2, "0");
    };
    buttons.forEach((b) => b.addEventListener("click", () => {
      apply(b.dataset.filter);
      history.replaceState(null, "", b.dataset.filter === "all" ? location.pathname + location.search : `#${b.dataset.filter}`);
    }));
    const initial = location.hash.slice(1);
    apply(buttons.some((b) => b.dataset.filter === initial) ? initial : "all");
  });

  document.querySelectorAll("[data-view-toggle]").forEach((group) => {
    const target = document.querySelector(group.dataset.viewToggle);
    const buttons = [...group.querySelectorAll("[data-view]")];
    buttons.forEach((b) => b.addEventListener("click", () => {
      buttons.forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
      target.dataset.mode = b.dataset.view;
    }));
  });

  const phaseNav = document.querySelector("[data-phase-nav]");
  if (phaseNav && "IntersectionObserver" in window) {
    const links = [...phaseNav.querySelectorAll('a[href^="#"]')];
    const sections = links.map((a) => document.querySelector(a.getAttribute("href"))).filter(Boolean);
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          links.forEach((a) => a.classList.toggle("is-active", a.getAttribute("href") === `#${e.target.id}`));
          phaseNav.style.setProperty("--phase", String(sections.indexOf(e.target)));
        }
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    sections.forEach((s) => io.observe(s));
  }

  const preview = document.querySelector("[data-hover-preview]");
  if (preview && window.matchMedia("(hover: hover)").matches) {
    const pimg = preview.querySelector("img");
    document.querySelectorAll("[data-preview-src]").forEach((row) => {
      row.addEventListener("mouseenter", () => {
        pimg.src = row.dataset.previewSrc;
        preview.classList.add("is-on");
      });
      row.addEventListener("mouseleave", () => preview.classList.remove("is-on"));
    });
    window.addEventListener("mousemove", (e) => {
      preview.style.setProperty("--x", `${e.clientX}px`);
      preview.style.setProperty("--y", `${e.clientY}px`);
    }, { passive: true });
  }

  const cursor = document.querySelector("[data-cursor]");
  if (cursor && window.matchMedia("(hover: hover)").matches) {
    window.addEventListener("mousemove", (e) => {
      cursor.style.setProperty("--x", `${e.clientX}px`);
      cursor.style.setProperty("--y", `${e.clientY}px`);
    }, { passive: true });
    document.querySelectorAll("[data-cursor-label]").forEach((el) => {
      el.addEventListener("mouseenter", () => { cursor.textContent = el.dataset.cursorLabel; cursor.classList.add("is-on"); });
      el.addEventListener("mouseleave", () => cursor.classList.remove("is-on"));
    });
  }

  const lightboxLinks = [...document.querySelectorAll("[data-lightbox]")];
  if (lightboxLinks.length) {
    const box = document.createElement("div");
    box.className = "lightbox";
    box.setAttribute("role", "dialog");
    box.setAttribute("aria-modal", "true");
    box.innerHTML = '<button class="lightbox__close" aria-label="Close">×</button><button class="lightbox__prev" aria-label="Previous">‹</button><figure><img alt=""><figcaption></figcaption></figure><button class="lightbox__next" aria-label="Next">›</button>';
    document.body.appendChild(box);
    const bimg = box.querySelector("img");
    const cap = box.querySelector("figcaption");
    let i = 0;
    const show = (n) => {
      i = (n + lightboxLinks.length) % lightboxLinks.length;
      const a = lightboxLinks[i];
      bimg.src = a.getAttribute("href");
      bimg.alt = a.dataset.caption || "";
      cap.textContent = a.dataset.caption || "";
    };
    const close = () => { box.classList.remove("is-open"); root.classList.remove("lightbox-open"); };
    lightboxLinks.forEach((a, n) => a.addEventListener("click", (e) => {
      e.preventDefault();
      show(n);
      box.classList.add("is-open");
      root.classList.add("lightbox-open");
    }));
    box.querySelector(".lightbox__close").addEventListener("click", close);
    box.querySelector(".lightbox__prev").addEventListener("click", () => show(i - 1));
    box.querySelector(".lightbox__next").addEventListener("click", () => show(i + 1));
    box.addEventListener("click", (e) => { if (e.target === box) close(); });
    window.addEventListener("keydown", (e) => {
      if (!box.classList.contains("is-open")) return;
      if (e.key === "Escape") close();
      if (e.key === "ArrowLeft") show(i - 1);
      if (e.key === "ArrowRight") show(i + 1);
    });
  }

  document.querySelectorAll("[data-slideshow]").forEach((show) => {
    const slides = [...show.querySelectorAll("[data-slide]")];
    if (slides.length < 2) return;
    let n = 0;
    slides[0].classList.add("is-current");
    const counter = show.querySelector("[data-slide-count]");
    const label = show.querySelector("[data-slide-label]:not([data-slide])");
    const go = (k) => {
      slides[n].classList.remove("is-current");
      n = (k + slides.length) % slides.length;
      slides[n].classList.add("is-current");
      if (counter) counter.textContent = String(n + 1).padStart(2, "0");
      if (label) label.innerHTML = slides[n].dataset.slideLabel || "";
      if (label && label.tagName === "A" && slides[n].dataset.slideHref) label.href = slides[n].dataset.slideHref;
    };
    if (!reduce) setInterval(() => go(n + 1), parseInt(show.dataset.slideshow, 10) || 6000);
  });

  document.querySelectorAll("form[data-demo-form]").forEach((form) => {
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const note = form.querySelector("[data-form-note]");
      if (note) note.hidden = false;
    });
  });
})();
