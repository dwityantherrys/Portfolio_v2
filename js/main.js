(() => {
  "use strict";

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const pad = (n) => String(n).padStart(2, "0");
  const esc = (s) =>
    String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

  /* ---------------- Screenshot gallery ---------------- */
  function galleryMarkup(project) {
    const { gallery } = project;
    if (!gallery || !gallery.slides || !gallery.slides.length) return "";
    const total = gallery.slides.length;
    const slides = gallery.slides
      .map((s, i) => {
        const n = pad(i + 1);
        const inner = s.image
          ? `<img src="${esc(encodeURI(s.image))}" alt="${esc(project.title)} — ${esc(s.name)}" loading="lazy" />`
          : `<p class="slide__label">SCREENSHOT ${n} / ${esc(gallery.short)}</p>
             <span class="slide__frame" aria-hidden="true"></span>
             <p class="slide__title">${esc(s.name)} screenshot</p>
             <p class="slide__sub">Your approved project screenshot goes here</p>
             <p class="slide__slot">IMAGE SLOT / 16:9 · NO PRODUCTION IMAGE ADDED</p>`;
        return `<div class="slide${s.image ? " slide--image" : ""}" role="group" aria-roledescription="slide" aria-label="${n} of ${pad(total)}: ${esc(s.name)}">${inner}</div>`;
      })
      .join("");
    const dots = gallery.slides
      .map((s, i) => `<button class="gallery__dot" type="button" data-go="${i}" aria-label="Show screenshot ${i + 1}: ${esc(s.name)}">○</button>`)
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

    const render = (offsetPx = 0) => {
      track.style.transform = `translateX(calc(${-index} * (100% + 16px) + ${offsetPx}px))`;
      dots.forEach((d, i) => {
        const on = i === index;
        d.setAttribute("aria-current", on ? "true" : "false");
        d.textContent = on ? "●" : "○";
      });
      slides.forEach((s, i) => s.setAttribute("aria-hidden", i === index ? "false" : "true"));
      current.textContent = pad(index + 1);
      fitHeight();
    };
    // Match the viewport height to the visible slide so each image shows in full
    const fitHeight = () => {
      const h = slides[index] && slides[index].offsetHeight;
      if (h) viewport.style.height = `${h + viewport.offsetHeight - viewport.clientHeight}px`;
    };
    if ("ResizeObserver" in window) {
      const ro = new ResizeObserver(fitHeight);
      slides.forEach((s) => ro.observe(s));
    } else {
      $$("img", root).forEach((img) => img.addEventListener("load", fitHeight));
      window.addEventListener("resize", fitHeight);
    }
    const go = (i) => {
      index = (i + total) % total;
      render();
    };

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
  function renderProjects() {
    const grid = $("#project-grid");
    if (!grid) return;
    grid.innerHTML = PROJECTS.map((p) => {
      const kicker = p.kicker ? `<p class="project__kicker">${esc(p.kicker)}</p>` : "";
      return `
        <article class="project project--${p.layout}${p.gallery ? "" : " project--no-gallery"}" data-project="${p.id}" aria-labelledby="pt-${p.id}">
          ${galleryMarkup(p)}
          <div class="project__body">
            ${kicker}
            <h3 class="project__title" id="pt-${p.id}">${esc(p.title)}</h3>
            <p class="project__summary">${esc(p.summary)}</p>
            <p class="project__tags">${p.tags.map(esc).join("  /  ")}</p>
            <button class="project__cta" type="button" data-open-project="${p.id}" aria-haspopup="dialog">${esc(p.cta)}  ↗</button>
          </div>
        </article>`;
    }).join("");
    $$("[data-gallery]", grid).forEach(initGallery);
    $$(".project", grid).forEach((card) => {
      card.addEventListener("click", (e) => {
        if (e.target.closest("button")) return; // the CTA handles itself
        openProject(card.dataset.project, card);
      });
    });
  }

  /* ---------------- Dialog helpers ---------------- */
  let lastTrigger = null;
  function openDialog(dialog, trigger) {
    if (!dialog) return;
    $$("dialog[open]").forEach((d) => d !== dialog && d.close());
    lastTrigger = trigger || document.activeElement;
    if (!dialog.open) dialog.showModal();
    document.documentElement.classList.add("has-modal");
  }
  function wireDialog(dialog) {
    dialog.addEventListener("click", (e) => {
      if (e.target === dialog) {
        // Only a click outside the dialog box is a backdrop click
        const r = dialog.getBoundingClientRect();
        const inside = e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
        if (!inside) dialog.close();
      }
      if (e.target.closest("[data-close]")) dialog.close();
    });
    dialog.addEventListener("close", () => {
      if (!$("dialog[open]")) document.documentElement.classList.remove("has-modal");
      if (lastTrigger && document.contains(lastTrigger)) lastTrigger.focus({ preventScroll: true });
    });
    // In-page links inside a dialog: close, then scroll
    $$('a[href^="#"]', dialog).forEach((a) =>
      a.addEventListener("click", () => {
        lastTrigger = null;
        dialog.close();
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
      <article class="capability" data-capability="${i}">
        <p class="capability__kicker">${pad(i + 1)}  /  ${esc(c.title)}</p>
        <div class="capability__line" aria-hidden="true"></div>
        <div class="capability__nodes">
          ${c.items.map(([name]) => `<button class="tech-node" type="button" data-capability-open="${i}">${esc(name)}</button>`).join("")}
        </div>
        <button class="capability__explore" type="button" data-capability-open="${i}" aria-haspopup="dialog">EXPLORE CAPABILITY  ↗</button>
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

  /* ---------------- Hero sculpture scaling ---------------- */
  function initCore() {
    const stage = $(".core-stage");
    if (!stage) return;
    const fit = () => stage.style.setProperty("--k", (stage.clientWidth / 680).toFixed(4));
    fit();
    if ("ResizeObserver" in window) new ResizeObserver(fit).observe(stage);
    else window.addEventListener("resize", fit);
  }

  /* ---------------- Active nav link ---------------- */
  function initNavSpy() {
    const links = $$(".site-nav__links a[data-nav]");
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

  /* ---------------- Boot ---------------- */
  renderProjects();
  renderToolkit();
  initCore();
  initNavSpy();
  $$("dialog").forEach(wireDialog);

  document.addEventListener("click", (e) => {
    const openBtn = e.target.closest("[data-open]");
    if (openBtn) openDialog(document.getElementById(openBtn.dataset.open), openBtn);
    const projBtn = e.target.closest("[data-open-project]");
    if (projBtn) openProject(projBtn.dataset.openProject, projBtn);
  });
})();
