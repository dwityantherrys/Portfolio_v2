(() => {
  "use strict";

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const pad = (n) => String(n).padStart(2, "0");
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const part = (v, from, to) => clamp((v - from) / (to - from));
  const ease = (t) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);
  const esc = (s) =>
    String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const root = document.documentElement;

  /* ---------------- Smooth scroll (Lenis, as on ndoghstudio.com) ---------------- */
  const navOffset = () => -($("#site-nav")?.offsetHeight || 76) - 8;
  const lenis = window.Lenis && !calm ? new window.Lenis({ lerp: 0.1, anchors: { offset: navOffset() } }) : null;
  window.dbuLenis = lenis;
  const scrollToY = (y, opts = {}) => (lenis ? lenis.scrollTo(y, { duration: 1.1, ...opts }) : window.scrollTo({ top: y, behavior: calm ? "auto" : "smooth" }));
  const scrollToEl = (el) => el && scrollToY(el.getBoundingClientRect().top + window.scrollY + navOffset());

  /* ---------------- Screenshot gallery ---------------- */
  function galleryMarkup(project) {
    const { gallery } = project;
    if (!gallery || !gallery.slides || !gallery.slides.length) return "";
    const total = gallery.slides.length;
    const slides = gallery.slides
      .map((s, i) => {
        const n = pad(i + 1);
        return `<div class="slide slide--image" role="group" aria-roledescription="slide" aria-label="${n} of ${pad(total)}: ${esc(s.name)}"><img src="${esc(encodeURI(s.image))}" alt="${esc(project.title)} — ${esc(s.name)}" loading="lazy" /></div>`;
      })
      .join("");
    const dots = gallery.slides
      .map((s, i) => `<button class="gallery__dot" type="button" data-go="${i}" aria-label="Show screenshot ${i + 1}: ${esc(s.name)}">${i + 1}</button>`)
      .join("");
    return `
      <div class="gallery" data-gallery aria-roledescription="carousel" aria-label="${esc(project.title)} screenshots">
        <div class="gallery__head">
          <p class="gallery__label">${esc(gallery.label)}</p>
          <p class="gallery__count" aria-live="polite"><span data-current>01</span> / ${pad(total)}</p>
        </div>
        <div class="gallery__viewport" tabindex="0" aria-label="Use left and right arrow keys to change screenshot">
          <div class="gallery__track">${slides}</div>
        </div>
        <div class="gallery__controls">
          <button class="gallery__arrow" type="button" data-prev aria-label="Previous screenshot">←</button>
          <div class="gallery__dots">${dots}</div>
          <button class="gallery__arrow" type="button" data-next aria-label="Next screenshot">→</button>
        </div>
      </div>`;
  }

  function initGallery(root) {
    if (root.dataset.ready) return;
    root.dataset.ready = "1";
    const track = $(".gallery__track", root);
    const viewport = $(".gallery__viewport", root);
    const slides = $$(".slide", root);
    const dots = $$(".gallery__dot", root);
    const current = $("[data-current]", root);
    const total = slides.length;
    let index = 0;

    // Match the viewport height to the visible slide so each image shows in full
    const fitHeight = () => {
      const h = slides[index] && slides[index].offsetHeight;
      if (h) viewport.style.height = `${h + viewport.offsetHeight - viewport.clientHeight}px`;
    };
    const render = (offsetPx = 0) => {
      track.style.transform = `translateX(calc(${-index} * (100% + 16px) + ${offsetPx}px))`;
      dots.forEach((d, i) => d.setAttribute("aria-current", i === index ? "true" : "false"));
      slides.forEach((s, i) => s.setAttribute("aria-hidden", i === index ? "false" : "true"));
      current.textContent = pad(index + 1);
      fitHeight();
    };
    if ("ResizeObserver" in window) {
      const ro = new ResizeObserver(fitHeight);
      slides.forEach((s) => ro.observe(s));
    } else {
      $$("img", root).forEach((img) => img.addEventListener("load", fitHeight));
      window.addEventListener("resize", fitHeight);
    }
    const go = (i) => { index = (i + total) % total; render(); };

    root.addEventListener("click", (e) => {
      const btn = e.target.closest("button");
      if (!btn || !root.contains(btn)) return;
      if (btn.hasAttribute("data-prev")) go(index - 1);
      else if (btn.hasAttribute("data-next")) go(index + 1);
      else if (btn.dataset.go) go(Number(btn.dataset.go));
    });
    viewport.addEventListener("keydown", (e) => {
      if (e.key === "ArrowLeft") { e.preventDefault(); go(index - 1); }
      if (e.key === "ArrowRight") { e.preventDefault(); go(index + 1); }
    });

    // Drag / swipe
    let startX = 0, dx = 0, dragging = false, pointerId = null;
    viewport.addEventListener("pointerdown", (e) => {
      if (e.button !== 0) return;
      dragging = true; startX = e.clientX; dx = 0; pointerId = e.pointerId;
      track.classList.add("is-dragging");
    });
    viewport.addEventListener("pointermove", (e) => {
      if (!dragging || e.pointerId !== pointerId) return;
      dx = e.clientX - startX;
      if (Math.abs(dx) > 4 && !viewport.hasPointerCapture(pointerId)) viewport.setPointerCapture(pointerId);
      render(dx);
    });
    const end = (e) => {
      if (!dragging || (e && e.pointerId !== pointerId)) return;
      dragging = false;
      track.classList.remove("is-dragging");
      const threshold = Math.min(80, viewport.clientWidth * 0.15);
      if (dx > threshold) go(index - 1);
      else if (dx < -threshold) go(index + 1);
      else render();
      if (Math.abs(dx) > 4) root.dataset.dragged = "1";
    };
    viewport.addEventListener("pointerup", end);
    viewport.addEventListener("pointercancel", end);
    // Don't let a drag or any gallery interaction open the parent project
    root.addEventListener("click", (e) => {
      e.stopPropagation();
      if (root.dataset.dragged) { delete root.dataset.dragged; e.preventDefault(); }
    });

    render();
  }

  /* ---------------- Project cards ---------------- */
  // Projects without screenshots show their architecture flow instead.
  function schemaMarkup(p) {
    const steps = p.detail.architecture;
    return `<div class="schema">
        <p class="schema__label">ARCHITECTURE / CONCEPT</p>
        <div class="schema__flow">${steps
          .map((s, i) => `<span class="schema__node">${esc(s)}</span>${i < steps.length - 1 ? '<span class="schema__arrow" aria-hidden="true">→</span>' : ""}`)
          .join("")}</div>
      </div>`;
  }

  function renderProjects() {
    const grid = $("#project-grid");
    if (!grid) return;
    grid.innerHTML = PROJECTS.map((p) => {
      const kicker = p.kicker ? `<p class="project__kicker" data-b="type">${esc(p.kicker)}</p>` : "";
      const media = p.gallery ? galleryMarkup(p) : schemaMarkup(p);
      return `
        <article class="project project--${p.layout}" data-project="${p.id}" data-cat="${p.category}" aria-labelledby="pt-${p.id}" data-unit>
          <div class="project__media" data-b="media" data-b-label="${p.gallery ? "gallery" : "schema"}.${p.id}">${media}</div>
          <div class="project__body">
            <span class="project__num" data-b="type" aria-hidden="true">${esc(p.number)}</span>
            <div class="project__info">
              ${kicker}
              <h3 class="project__title" id="pt-${p.id}" data-b="type">${esc(p.title)}</h3>
              <p class="project__summary" data-b="text">${esc(p.summary)}</p>
              <p class="project__tags" data-b="text">${p.tags.map(esc).join("  /  ")}</p>
              <button class="project__cta" type="button" data-open-project="${p.id}" aria-haspopup="dialog" data-b="pop">${esc(p.cta)}  ↗</button>
            </div>
          </div>
        </article>${p.film ? filmMarkup(p) : ""}`;
    }).join("");
    $$("[data-gallery]", grid).forEach(initGallery);
    $$(".project", grid).forEach((card) => {
      card.addEventListener("click", (e) => {
        if (e.target.closest("button")) return; // the CTA handles itself
        openProject(card.dataset.project, card);
      });
    });
  }

  /* ---------------- Project filter ---------------- */
  function initFilters() {
    const bar = $(".filters");
    const grid = $("#project-grid");
    if (!bar || !grid) return;
    bar.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-filter]");
      if (!btn) return;
      const f = btn.dataset.filter;
      $$("[data-filter]", bar).forEach((b) => {
        const on = b === btn;
        b.classList.toggle("is-active", on);
        b.setAttribute("aria-pressed", on ? "true" : "false");
      });
      grid.classList.toggle("is-filtered", f !== "all");
      $$(".project", grid).forEach((card) => {
        const show = f === "all" || card.dataset.cat === f;
        card.hidden = !show;
        const film = card.nextElementSibling;
        if (film && film.classList.contains("film")) {
          film.hidden = !show;
          const v = $("video", film);
          if (!show && v && !v.paused) v.pause();
        }
      });
      document.dispatchEvent(new CustomEvent("dbu:layout"));
    });
  }

  /* ---------------- Showcase film (after the CASSI card) ---------------- */
  function filmMarkup(p) {
    const f = p.film;
    return `
        <section class="film" id="${esc(p.id)}-film" aria-label="${esc(f.title)}" data-unit>
          <div class="film__head">
            <p class="film__kicker" data-b="type">${esc(f.kicker)}</p>
            <p class="film__meta" data-b="type">${esc(f.meta)}</p>
          </div>
          <div class="film__frame" data-b="media" data-b-label="video.cassi">
            <video class="film__video" playsinline preload="none" poster="${esc(f.poster)}" aria-label="${esc(f.title)}">
              <source src="${esc(f.src)}" type="video/mp4" />
            </video>
            <button class="film__start" type="button" data-film-play><span aria-hidden="true">▶</span> PLAY FILM</button>
            <div class="film__bar" aria-hidden="true"><span class="film__progress"></span></div>
            <div class="film__controls">
              <button class="film__btn" type="button" data-film-toggle aria-label="Pause film">❚❚</button>
              <button class="film__btn" type="button" data-film-sound aria-label="Turn sound on">SOUND OFF</button>
              <span class="film__time" aria-hidden="true">00:00</span>
              <button class="film__btn film__btn--skip" type="button" data-film-skip>SKIP&nbsp;&nbsp;↓</button>
            </div>
            <div class="film__end" hidden>
              <p class="film__end-title">${esc(f.endTitle)}</p>
              <div class="film__end-actions">
                <button class="btn btn--primary" type="button" data-film-continue>CONTINUE&nbsp;&nbsp;↓</button>
                <button class="btn btn--ghost" type="button" data-film-replay>REPLAY&nbsp;&nbsp;↺</button>
              </div>
            </div>
          </div>
        </section>`;
  }

  function initFilm(root) {
    const video = $(".film__video", root), frame = $(".film__frame", root);
    const startBtn = $("[data-film-play]", root), toggleBtn = $("[data-film-toggle]", root), soundBtn = $("[data-film-sound]", root);
    const bar = $(".film__progress", root), time = $(".film__time", root), end = $(".film__end", root);
    let assisted = false, dismissed = false, lastY = window.scrollY, dirDown = true, assisting = false;

    const nextTarget = () => {
      let n = root.nextElementSibling;
      while (n && n.hidden) n = n.nextElementSibling;
      return n || root.closest(".section").nextElementSibling;
    };
    // Center the frame in the viewport (below the fixed nav when it doesn't fit)
    function center() {
      const r = frame.getBoundingClientRect();
      const navOff = $("#site-nav").offsetHeight;
      const room = window.innerHeight - navOff;
      const top = r.height < room ? window.scrollY + r.top - navOff - (room - r.height) / 2 : window.scrollY + r.top - navOff - 8;
      assisting = true;
      scrollToY(Math.max(0, top), { lock: true, duration: 0.9 });
      setTimeout(() => { assisting = false; }, calm ? 50 : 950);
    }
    function setSound(on) {
      video.muted = !on;
      soundBtn.textContent = on ? "SOUND ON" : "SOUND OFF";
      soundBtn.setAttribute("aria-label", on ? "Mute film" : "Turn sound on");
      soundBtn.classList.toggle("is-on", on);
    }
    async function play() {
      if (!video.paused || dismissed || !end.hidden) return;
      if (video.preload === "none") { video.preload = "auto"; video.load(); }
      // Sound is only allowed after the visitor has interacted with the page
      const canSound = navigator.userActivation ? navigator.userActivation.hasBeenActive : false;
      setSound(canSound);
      try { await video.play(); }
      catch (e) { setSound(false); try { await video.play(); } catch (e2) { root.classList.remove("is-playing"); } }
    }
    const fmt = (s) => `${pad(Math.floor(s / 60))}:${pad(Math.floor(s % 60))}`;

    video.addEventListener("play", () => { root.classList.add("is-playing", "is-started"); toggleBtn.textContent = "❚❚"; toggleBtn.setAttribute("aria-label", "Pause film"); });
    video.addEventListener("pause", () => { root.classList.remove("is-playing"); toggleBtn.textContent = "▶"; toggleBtn.setAttribute("aria-label", "Play film"); });
    video.addEventListener("timeupdate", () => {
      const d = video.duration || 0;
      bar.style.transform = `scaleX(${d ? video.currentTime / d : 0})`;
      time.textContent = `${fmt(video.currentTime)} / ${fmt(d)}`;
    });
    video.addEventListener("ended", () => { end.hidden = false; root.classList.add("is-ended"); $("[data-film-continue]", root).focus({ preventScroll: true }); });

    startBtn.addEventListener("click", () => {
      dismissed = false; if (video.preload === "none") video.preload = "auto";
      setSound(true); video.play().catch(() => { setSound(false); video.play().catch(() => {}); });
    });
    toggleBtn.addEventListener("click", () => { if (video.paused) { dismissed = false; video.play().catch(() => {}); } else video.pause(); });
    soundBtn.addEventListener("click", () => setSound(video.muted));
    video.addEventListener("click", () => toggleBtn.click());
    $("[data-film-skip]", root).addEventListener("click", () => { dismissed = true; video.pause(); scrollToEl(nextTarget()); });
    $("[data-film-continue]", root).addEventListener("click", () => { dismissed = true; scrollToEl(nextTarget()); });
    $("[data-film-replay]", root).addEventListener("click", () => {
      end.hidden = true; root.classList.remove("is-ended"); dismissed = false; video.currentTime = 0; setSound(true); video.play().catch(() => { setSound(false); video.play(); });
    });

    window.addEventListener("scroll", () => { const y = window.scrollY; if (Math.abs(y - lastY) > 2) dirDown = y > lastY; lastY = y; }, { passive: true });

    if (!("IntersectionObserver" in window)) return;
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        const r = en.intersectionRatio;
        if (!en.isIntersecting) {                       // left the viewport: reset for the next visit
          assisted = false; dismissed = false;
          if (!video.paused) video.pause();
          return;
        }
        // Scroll assist: coming down into the film, glide it to the center once (after the agents built it)
        if (!assisted && dirDown && !assisting && r >= 0.2 && r < 0.85 && frame.classList.contains("b-done")) { assisted = true; center(); }
        if (r >= 0.6 && !calm) play();
        if (r < 0.35 && !video.paused) video.pause();
      });
    }, { threshold: [0, 0.2, 0.35, 0.6, 0.85, 1] });
    io.observe(frame);
  }

  /* ---------------- Dialog helpers ---------------- */
  let lastTrigger = null;
  function openDialog(dialog, trigger) {
    if (!dialog) return;
    $$("dialog[open]").forEach((d) => d !== dialog && d.close());
    lastTrigger = trigger || document.activeElement;
    if (!dialog.open) dialog.showModal();
    root.classList.add("has-modal");
    if (lenis) lenis.stop();
  }
  function wireDialog(dialog) {
    dialog.setAttribute("data-lenis-prevent", "");
    dialog.addEventListener("click", (e) => {
      if (e.target === dialog && !dialog.classList.contains("menu")) {
        // Only a click outside the dialog box is a backdrop click
        const r = dialog.getBoundingClientRect();
        const inside = e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
        if (!inside) dialog.close();
      }
      if (e.target.closest("[data-close]")) dialog.close();
    });
    dialog.addEventListener("close", () => {
      if (!$("dialog[open]")) { root.classList.remove("has-modal"); if (lenis) lenis.start(); }
      if (lastTrigger && document.contains(lastTrigger)) lastTrigger.focus({ preventScroll: true });
    });
    // In-page links inside a dialog: close, then scroll
    $$('a[href^="#"]', dialog).forEach((a) =>
      a.addEventListener("click", (e) => {
        e.preventDefault();
        lastTrigger = null;
        dialog.close();
        const to = document.querySelector(a.getAttribute("href"));
        requestAnimationFrame(() => (a.getAttribute("href") === "#top" ? scrollToY(0) : scrollToEl(to)));
      })
    );
  }

  /* ---------------- Project detail ---------------- */
  function openProject(id, trigger) {
    const p = PROJECTS.find((x) => x.id === id);
    const dialog = $("#project-dialog");
    if (!p || !dialog) return;
    const d = p.detail;
    const block = (label, text) =>
      `<div class="detail__block"><p class="detail__label">${label}</p><p class="detail__text">${esc(text)}</p></div>`;
    $("#project-dialog-crumb").textContent = `DBU / PROJECT ${p.number}`;
    $("#project-dialog-body").innerHTML = `
      <p class="detail__kicker">${esc(p.detailKicker)}</p>
      <h2 class="detail__title" id="project-dialog-title">${esc(p.title)}</h2>
      <p class="detail__summary">${esc(p.summary)}</p>
      ${p.gallery ? `<div class="detail__gallery">${galleryMarkup(p)}</div>` : ""}
      <div class="detail__sections">
        ${block("BUSINESS CONTEXT", d.context)}
        ${block("THE SOLUTION", d.solution)}
        ${block("MY ROLE", d.role)}
        ${block("TECHNICAL APPROACH", d.approach)}
        <div class="detail__block">
          <p class="detail__label">ARCHITECTURE / CONCEPT TO CONFIRM</p>
          <div class="architecture">${d.architecture
            .map((s, i, a) => `<span>${esc(s)}${i < a.length - 1 ? "  →" : ""}</span>`)
            .join("")}</div>
        </div>
        ${block("TECHNOLOGY STACK / PROJECT SCOPE", d.stack)}
        ${block("KEY FEATURES &amp; CAPABILITIES", d.features)}
        ${block("CHALLENGES / ADD PROJECT EVIDENCE", d.challenges)}
        ${block("VERIFIED OUTCOME / TO ADD", d.outcome || OUTCOME_PLACEHOLDER)}
      </div>
      <button class="detail__back" type="button" data-close>BACK TO THE PORTFOLIO  ↗</button>
      <div class="detail__end" aria-hidden="true"></div>`;
    $$("[data-gallery]", dialog).forEach(initGallery);
    openDialog(dialog, trigger);
    dialog.scrollTop = 0;
  }

  /* ---------------- Toolkit ---------------- */
  function renderToolkit() {
    const grid = $("#toolkit-grid");
    if (!grid) return;
    grid.innerHTML = CAPABILITIES.map(
      (c, i) => `
      <article class="capability" data-capability="${i}" data-unit>
        <p class="capability__kicker" data-b="type"><b>${pad(i + 1)}</b>TOOLKIT</p>
        <h3 class="capability__title" data-b="type">${esc(c.title)}</h3>
        <div class="capability__nodes">
          ${c.items.map(([name]) => `<button class="tech-node" type="button" data-capability-open="${i}" data-b="pop">${esc(name)}</button>`).join("")}
        </div>
        <button class="capability__explore" type="button" data-capability-open="${i}" aria-haspopup="dialog" data-b="pop">EXPLORE CAPABILITY  ↗</button>
      </article>`
    ).join("");
    grid.addEventListener("click", (e) => {
      const card = e.target.closest("[data-capability]");
      if (!card) return;
      const trigger = e.target.closest("button") || $(".capability__explore", card);
      openCapability(Number(card.dataset.capability), trigger);
    });
  }
  function openCapability(i, trigger) {
    const c = CAPABILITIES[i];
    const dialog = $("#capability-dialog");
    if (!c || !dialog) return;
    $("#capability-kicker").textContent = `TOOLKIT / ${pad(i + 1)}`;
    $("#capability-title").textContent = c.title;
    $("#capability-list").innerHTML = c.items
      .map(([name, desc]) => `<div><dt>${esc(name)}</dt><dd>${esc(desc)}</dd></div>`)
      .join("");
    openDialog(dialog, trigger);
  }

  /* ---------------- Header: solid after the hero, hides while scrolling down ---------------- */
  function initNav() {
    const nav = $("#site-nav");
    let from = 0;
    const onScroll = () => {
      const y = window.scrollY, vh = window.innerHeight;
      nav.classList.toggle("is-scrolled", y > 40);
      if (root.classList.contains("has-modal")) return;
      if (y < vh * 0.6 || y < from - 12) { nav.classList.remove("is-hidden"); from = y; }
      else if (y > from + 80) { nav.classList.add("is-hidden"); from = y; }
      else if (nav.classList.contains("is-hidden") ? y > from : y < from) from = y;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  /* ---------------- Active nav link ---------------- */
  function initNavSpy() {
    const links = $$(".nav__links a[data-nav]");
    const map = { top: "top", about: "about", experience: "experience", projects: "projects", "more-projects": "projects", skills: "skills", ai: "skills", process: "skills", lab: "skills", education: "about", contact: "contact" };
    const sections = Object.keys(map).map((id) => document.getElementById(id)).filter(Boolean);
    if (!("IntersectionObserver" in window)) return;
    const visible = new Map();
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((en) => visible.set(en.target.id, en.isIntersecting ? en.intersectionRatio : 0));
        let best = null, ratio = 0;
        visible.forEach((r, id) => { if (r > ratio) { ratio = r; best = id; } });
        if (!best) return;
        const key = map[best];
        links.forEach((a) => a.classList.toggle("is-active", a.dataset.nav === key));
      },
      { rootMargin: "-40% 0px -50% 0px", threshold: [0, 0.01, 0.5, 1] }
    );
    sections.forEach((s) => io.observe(s));
  }

  /* ---------------- Scroll scenes (adapted from ndoghstudio.com) ---------------- */
  // WORK letters spread apart as the section scrolls in.
  function initSpread() {
    const el = $("[data-spread]");
    if (!el) return null;
    const letters = $$("i", el);
    let top = 0, h = 0, go = [];
    return {
      measure() {
        top = el.getBoundingClientRect().top + window.scrollY; h = el.offsetHeight;
        const w = letters.map((l) => l.offsetWidth);
        const free = el.clientWidth - parseFloat(getComputedStyle(el).paddingLeft) * 2 - w.reduce((a, b) => a + b, 0);
        go = letters.map((_, i) => (free * i) / (letters.length - 1));
      },
      draw(y, vh) {
        const p = calm ? 1 : ease(part(y, top - vh * 0.95, top + h - vh * 0.35));
        letters.forEach((l, i) => (l.style.transform = `translate3d(${(go[i] * p).toFixed(1)}px,0,0)`));
      },
    };
  }
  // "MEANINGFUL." bends with the scroll speed.
  function initBend() {
    // The agents' typewriter re-renders the heading, so look the word up each time.
    const host = $("[data-bend]") && $("[data-bend]").closest("section");
    if (!host || calm) return null;
    let seen = false, goal = 0, now = 0;
    new IntersectionObserver(([e]) => (seen = e.isIntersecting)).observe(host);
    return {
      push(d) { if (seen) goal = clamp(d / 38, -1, 1); },
      step() {
        if (!goal && !now) return;
        const letters = $$("[data-bend] i", host), mid = (letters.length - 1) / 2;
        now += (goal - now) * 0.12; goal *= 0.86;
        if (Math.abs(goal) < 0.002) goal = 0;
        if (!goal && Math.abs(now) < 0.002) now = 0;
        letters.forEach((l, i) => { const a = (i - mid) / mid; l.style.transform = now ? `translateY(${((1 - a * a) * now * 0.3).toFixed(3)}em) rotate(${(-a * now * 6).toFixed(2)}deg)` : ""; });
      },
    };
  }
  function initScenes() {
    const spread = initSpread(), bend = initBend();
    let lastY = -1, vh = window.innerHeight, dirty = true;
    const measure = () => { vh = window.innerHeight; spread && spread.measure(); dirty = true; };
    const tick = (t) => {
      if (lenis) lenis.raf(t);
      const y = window.scrollY;
      if (dirty || y !== lastY) {
        spread && spread.draw(y, vh);
        if (bend && lastY >= 0) bend.push(y - lastY);
        lastY = y; dirty = false;
      }
      bend && bend.step();
      requestAnimationFrame(tick);
    };
    let timer;
    const again = () => { clearTimeout(timer); timer = setTimeout(measure, 120); };
    window.addEventListener("resize", again);
    window.addEventListener("load", measure);
    document.addEventListener("dbu:layout", again);
    if (document.fonts) document.fonts.ready.then(measure);
    if ("ResizeObserver" in window) new ResizeObserver(again).observe(document.body);
    measure();
    requestAnimationFrame(tick);
  }

  /* ---------------- Boot ---------------- */
  renderProjects();
  $$(".film").forEach(initFilm);
  renderToolkit();
  initFilters();
  initNav();
  initNavSpy();
  initScenes();
  $$("dialog").forEach(wireDialog);

  document.addEventListener("click", (e) => {
    const openBtn = e.target.closest("[data-open]");
    if (openBtn) openDialog(document.getElementById(openBtn.dataset.open), openBtn);
    const projBtn = e.target.closest("[data-open-project]");
    if (projBtn) openProject(projBtn.dataset.openProject, projBtn);
  });
})();
