(() => {
  const doc = document.documentElement;
  doc.classList.add("js");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  document.getElementById("year").textContent = new Date().getFullYear();

  /* Nav: solid background after scroll + active section link */
  const nav = document.querySelector(".nav");
  const toTop = document.querySelector(".to-top");
  const onScroll = () => {
    nav.classList.toggle("is-scrolled", window.scrollY > 24);
    toTop.classList.toggle("is-on", window.scrollY > 600);
  };

  /* Logo, footer link and floating button: scroll to the very top */
  document.querySelectorAll('a[href="#top"]').forEach((a) =>
    a.addEventListener("click", (e) => {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
      history.replaceState(null, "", location.pathname + location.search);
    })
  );
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  const links = [...document.querySelectorAll(".nav__links a")];
  const sections = links.map((a) => document.querySelector(a.getAttribute("href"))).filter(Boolean);
  const spy = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        links.forEach((a) => a.classList.toggle("is-active", a.getAttribute("href") === "#" + e.target.id));
      });
    },
    { rootMargin: "-45% 0px -50% 0px" }
  );
  sections.forEach((s) => spy.observe(s));

  /* Reveal on scroll */
  const revealer = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add("is-in");
          revealer.unobserve(e.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
  );
  document.querySelectorAll(".reveal").forEach((el, i) => {
    el.style.transitionDelay = `${(i % 4) * 60}ms`;
    revealer.observe(el);
  });

  /* Hero rotating word */
  const word = document.querySelector(".rotator__word");
  const words = ["products.", "dashboards.", "healthcare.", "eCommerce.", "mobile."];
  if (word && !reduceMotion) {
    let i = 0;
    setInterval(() => {
      word.classList.add("is-out");
      setTimeout(() => {
        i = (i + 1) % words.length;
        word.textContent = words[i];
        word.classList.remove("is-out");
      }, 350);
    }, 2600);
  }

  /* Project filters, "show more" + lightbox — only on pages with the gallery */
  if (document.getElementById("lightbox")) {
  const filters = document.querySelectorAll(".filter");
  const projects = document.querySelectorAll(".project");
  const moreWrap = document.querySelector(".projects__more");
  const moreBtn = document.getElementById("show-more");
  let current = "all";
  let expanded = false;
  const apply = () => {
    projects.forEach((p) => {
      const inCat = current === "all" || p.dataset.cat === current;
      const collapsed = current === "all" && !expanded && p.classList.contains("project--more");
      const show = inCat && !collapsed;
      p.classList.toggle("is-hidden", !show);
      // The wide card spans 2 columns only in the full grid
      p.classList.toggle("project--wide", show && current === "all" && p.dataset.wide !== undefined);
      if (show) p.classList.add("is-in");
    });
    moreWrap.hidden = current !== "all" || expanded;
  };
  filters.forEach((btn) =>
    btn.addEventListener("click", () => {
      current = btn.dataset.filter;
      filters.forEach((b) => {
        const on = b === btn;
        b.classList.toggle("is-active", on);
        b.setAttribute("aria-pressed", on);
      });
      apply();
    })
  );
  moreBtn.addEventListener("click", () => { expanded = true; apply(); });
  apply();

  /* Lightbox */
  const lb = document.getElementById("lightbox");
  const lbImg = document.getElementById("lb-img");
  const lbTitle = document.getElementById("lb-title");
  const lbCount = document.getElementById("lb-count");
  const prev = document.getElementById("lb-prev");
  const next = document.getElementById("lb-next");
  const close = document.getElementById("lb-close");
  const visit = document.getElementById("lb-visit");
  let gallery = [];
  let idx = 0;
  let lastFocus = null;

  const show = () => {
    lbImg.classList.remove("is-tall");
    lbImg.onload = () => lbImg.classList.toggle("is-tall", lbImg.naturalHeight / lbImg.naturalWidth > 1.2);
    lbImg.src = gallery[idx];
    lbImg.parentElement.scrollTop = 0;
    lbImg.alt = `${lbTitle.textContent}, screen ${idx + 1} of ${gallery.length}`;
    lbCount.textContent = gallery.length > 1 ? `${idx + 1} / ${gallery.length}` : "";
    prev.hidden = next.hidden = gallery.length < 2;
  };
  const open = (card) => {
    gallery = card.dataset.gallery.split("|");
    idx = 0;
    lbTitle.textContent = card.dataset.title;
    visit.hidden = !card.dataset.url;
    if (card.dataset.url) visit.href = card.dataset.url;
    lastFocus = card.querySelector(".project__open");
    show();
    lb.hidden = false;
    document.body.style.overflow = "hidden";
    close.focus();
  };
  const shut = () => {
    lb.hidden = true;
    document.body.style.overflow = "";
    lbImg.removeAttribute("src");
    lastFocus && lastFocus.focus();
  };
  const step = (d) => {
    idx = (idx + d + gallery.length) % gallery.length;
    show();
  };

  projects.forEach((p) => p.querySelector(".project__open").addEventListener("click", () => open(p)));
  prev.addEventListener("click", () => step(-1));
  next.addEventListener("click", () => step(1));
  close.addEventListener("click", shut);
  lb.addEventListener("click", (e) => {
    if (e.target === lb || e.target.classList.contains("lightbox__stage")) shut();
  });
  document.addEventListener("keydown", (e) => {
    if (lb.hidden) return;
    if (e.key === "Escape") shut();
    if (e.key === "ArrowLeft") step(-1);
    if (e.key === "ArrowRight") step(1);
    if (e.key === "Tab") {
      const f = [...lb.querySelectorAll("button:not([hidden]), a:not([hidden])")];
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });
  } /* end gallery guard */

  /* Copy email */
  const toast = document.getElementById("toast");
  let toastTimer;
  const say = (msg) => {
    toast.textContent = msg;
    toast.classList.add("is-on");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("is-on"), 2200);
  };
  // Email is assembled at runtime so it never appears whole in the HTML (keeps scrapers out)
  const addr = (el) => `${el.dataset.u}@${el.dataset.d}`;
  document.querySelectorAll("[data-email]").forEach((a) => {
    a.href = `mailto:${addr(a)}`;
    a.textContent = addr(a);
  });
  document.querySelectorAll("[data-copy-email]").forEach((btn) =>
    btn.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(addr(btn));
        say("Email copied to clipboard");
      } catch {
        say(addr(btn));
      }
    })
  );

  /* YouTube feed: refresh with the newest videos when the API is reachable.
     Falls back silently to the baked-in tiles (e.g. opened as a local file). */
  const ytFeed = document.getElementById("yt-feed");
  if (ytFeed) {
    const esc = (s) => { const d = document.createElement("div"); d.textContent = s; return d.innerHTML; };
    fetch("/api/youtube")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!data || !Array.isArray(data.items) || !data.items.length) return;
        ytFeed.innerHTML = data.items
          .map((v) => {
            const id = encodeURIComponent(v.id);
            const t = esc(v.title || "");
            return `<a class="short" href="https://www.youtube.com/watch?v=${id}" target="_blank" rel="noopener noreferrer">
            <span class="short__thumb"><img src="https://i.ytimg.com/vi/${id}/hqdefault.jpg" alt="${t}" loading="lazy"><span class="short__play" aria-hidden="true">▶</span></span>
            <span class="short__title">${t}</span>
          </a>`;
          })
          .join("");
      })
      .catch(() => {});
  }

  /* Instagram feed: shows recent posts when the API returns data.
     Stays hidden (just the follow button shows) if there's no data. */
  const igFeed = document.getElementById("ig-feed");
  if (igFeed) {
    const escI = (s) => { const d = document.createElement("div"); d.textContent = s; return d.innerHTML; };
    fetch("/api/instagram")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!data || !Array.isArray(data.items) || !data.items.length) return;
        igFeed.innerHTML = data.items
          .slice(0, 9)
          .map((m) => {
            const cap = escI(m.caption || "Instagram post");
            return `<a class="ig__item" href="${escI(m.permalink)}" target="_blank" rel="noopener noreferrer" aria-label="${cap}">
            <img src="${escI(m.img)}" alt="${cap}" loading="lazy">
            ${m.type === "VIDEO" ? '<span class="ig__play" aria-hidden="true">▶</span>' : ""}
          </a>`;
          })
          .join("");
        igFeed.hidden = false;
      })
      .catch(() => {});
  }
})();
