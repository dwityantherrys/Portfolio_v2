/* Agents build the page.
   Every [data-unit] is built when it scrolls into view: blueprint boxes are drawn over its
   [data-b] elements, a team of cursors flies in, and each element is "made" by one agent:
     type  – text is typed character by character
     text  – paragraph prints from top to bottom
     media – frame opens from its top-left corner (the agent drags it open)
     pop   – button/chip is clicked into place
     block – card slides into place
     rise  – letters of the hero word rise one by one
   Skipped entirely for visitors who prefer reduced motion (no .agents class). */
(() => {
  "use strict";
  const root = document.documentElement;
  if (!root.classList.contains("agents")) return;

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const rand = (a, b) => a + Math.random() * (b - a);
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const small = window.matchMedia("(max-width: 760px)").matches;

  const AGENTS = small ? 6 : 12;
  const NAMES = ["layout", "", "media", "", "copy", "", "", "grid", "", "qa", "", ""];
  const COLORS = ["#ffffff", "#ffffff", "#7ee0c3", "#ffffff", "#ff9a3d", "#ffffff", "#8ab4ff", "#ffffff", "#ffffff", "#7ee0c3", "#ffffff", "#ff9a3d"];
  const ARROW = '<svg viewBox="0 0 15 20" aria-hidden="true"><path d="M1.2 1.2v14.6l3.9-3.5 2.9 6.4 2.4-1.1-2.8-6.3h5.3z" fill="var(--c)" stroke="#0b0c0f" stroke-width="1.2" stroke-linejoin="round"/></svg>';

  const layer = document.createElement("div");
  layer.id = "agent-layer";
  layer.setAttribute("aria-hidden", "true");
  document.body.appendChild(layer);

  /* ---------- HUD ---------- */
  const hud = $("#agent-hud");
  const hudAgents = $("[data-hud-agents]", hud), hudTask = $("[data-hud-task]", hud);
  const hudDone = $("[data-hud-done]", hud), hudTotal = $("[data-hud-total]", hud), hudBar = $("[data-hud-bar]", hud);
  let total = 0, done = 0, hudTimer = 0;
  const paintHud = (task) => {
    hud.classList.remove("is-idle", "is-live");
    clearTimeout(hudTimer);
    if (task) hudTask.textContent = task;
    hudAgents.textContent = agents.filter((a) => a.on).length;
    hudDone.textContent = done; hudTotal.textContent = total;
    hudBar.style.transform = `scaleX(${total ? done / total : 0})`;
  };
  const restHud = () => {
    const all = done >= total;
    hud.classList.toggle("is-live", all);
    hudTask.textContent = all ? "all sections live" : "standing by";
    hudAgents.textContent = 0;
    clearTimeout(hudTimer);
    hudTimer = setTimeout(() => hud.classList.add("is-idle"), all ? 2600 : 1600);
  };

  /* ---------- Units and their elements ---------- */
  let gen = 0; // bumps on replay so stale work is ignored
  const units = $$("[data-unit]").map((el) => {
    const section = el.closest("section, footer");
    const label = (section && section.dataset.label) || (el.closest("[data-label]") || {}).dataset?.label || "page";
    return { el, label: label.toLowerCase(), state: "wait", items: [] };
  });
  const unitOf = new Map();
  units.forEach((u) => {
    u.items = $$("[data-b]", u.el).filter((b) => b.closest("[data-unit]") === u.el);
    if (u.el.hasAttribute("data-b")) u.items.unshift(u.el);
    u.items.forEach((b) => unitOf.set(b, u));
    total += u.items.length;
  });
  // Anything marked for building but outside every unit is shown as is.
  $$("[data-b]").forEach((b) => { if (!unitOf.has(b)) b.classList.add("b-done"); });
  $$(".hero__giant i").forEach((l, i) => l.style.setProperty("--i", i));

  /* ---------- Agents (cursors) ---------- */
  const agents = Array.from({ length: AGENTS }, (_, i) => {
    const el = document.createElement("div");
    el.className = "ag is-gone";
    el.style.setProperty("--c", COLORS[i % COLORS.length]);
    el.innerHTML = ARROW + (NAMES[i] && !small ? `<span class="ag__name">${NAMES[i]}</span>` : "");
    layer.appendChild(el);
    return { el, x: 0, y: 0, busy: false, on: false };
  });
  const place = (a, x, y) => { a.x = x; a.y = y; a.el.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0)`; };
  function move(a, x, y, ms) {
    const fx = a.x, fy = a.y, dx = x - fx, dy = y - fy;
    const dist = Math.hypot(dx, dy);
    const dur = ms ?? clamp(dist * 0.75, 240, 720) * speed();
    const bow = clamp(dist * 0.18, 0, 70) * (Math.random() < 0.5 ? -1 : 1);
    const mx = fx + dx / 2 + (-dy / (dist || 1)) * bow, my = fy + dy / 2 + (dx / (dist || 1)) * bow;
    place(a, x, y);
    const anim = a.el.animate(
      [
        { transform: `translate3d(${fx}px,${fy}px,0)` },
        { transform: `translate3d(${mx}px,${my}px,0)`, offset: 0.5 },
        { transform: `translate3d(${x}px,${y}px,0)` },
      ],
      { duration: dur, easing: "cubic-bezier(.45,.05,.25,1)" }
    );
    return anim.finished.catch(() => {});
  }
  function wake(a) {
    if (a.on) return;
    a.on = true;
    clearTimeout(a.leave);
    const vw = window.innerWidth, vh = window.innerHeight, sy = window.scrollY;
    const side = Math.floor(Math.random() * 4);
    const x = side === 0 ? -20 : side === 1 ? vw + 10 : rand(0, vw);
    const y = sy + (side === 2 ? -20 : side === 3 ? vh + 10 : rand(0, vh));
    place(a, x, y);
    a.el.classList.remove("is-gone");
  }
  function rest(a) {
    a.leave = setTimeout(() => {
      if (a.busy) return;
      a.on = false;
      a.el.classList.add("is-gone");
      if (agents.every((x) => !x.on)) restHud();
    }, rand(900, 1700));
    // drift a little while idle
    move(a, a.x + rand(-40, 40), a.y + rand(-30, 30), rand(500, 900));
  }

  /* ---------- Work queue ---------- */
  const queue = [];
  const speed = () => clamp(1 - queue.length / 70, 0.35, 1);

  function boxFor(el, i) {
    const r = el.getBoundingClientRect();
    const b = document.createElement("div");
    const sm = r.width < 120 || r.height < 26;
    b.className = "bp is-in" + (sm ? " bp--sm" : "");
    b.style.cssText = `left:${(r.left + window.scrollX).toFixed(1)}px;top:${(r.top + window.scrollY).toFixed(1)}px;width:${r.width.toFixed(1)}px;height:${r.height.toFixed(1)}px;animation-delay:${Math.min(i, 14) * 28}ms`;
    const name = el.dataset.bLabel || `${el.tagName.toLowerCase()}${el.classList[0] ? "." + el.classList[0].split("__").pop() : ""}`;
    b.innerHTML = `<i></i><i></i><i></i><i></i><span class="bp__tag">${name}</span>${sm ? "" : `<span class="bp__dim">${Math.round(r.width)} × ${Math.round(r.height)}</span>`}`;
    layer.appendChild(b);
    return b;
  }
  const fitBox = (t) => {
    const r = t.el.getBoundingClientRect();
    Object.assign(t.box.style, { left: r.left + window.scrollX + "px", top: r.top + window.scrollY + "px", width: r.width + "px", height: r.height + "px" });
    return r;
  };
  const dropBox = (b) => { b.classList.add("is-done"); setTimeout(() => b.remove(), 500); };

  function start(u) {
    if (u.state !== "wait") return;
    u.state = "build";
    u.left = 0;
    u.items.forEach((el, i) => {
      if (el.classList.contains("b-done")) return;
      if (!el.getClientRects().length) { finish(el); return; } // hidden (e.g. filtered out)
      u.left++;
      queue.push({ el, u, type: el.dataset.b || "block", box: boxFor(el, i), g: gen });
    });
    if (!u.left) return complete(u);
    paintHud(`building ${u.label}`);
    u.guard = setTimeout(() => finishUnit(u), 9000); // never leave content hidden for long
    dispatch();
  }
  function complete(u) {
    u.state = "done";
    clearTimeout(u.guard);
    if (units.every((x) => x.state === "done")) paintHud("all sections live");
  }
  function finish(el) {
    if (el.classList.contains("b-done")) return;
    el.classList.add("b-done");
    done++;
  }
  function finishUnit(u) {
    for (let i = queue.length - 1; i >= 0; i--) if (queue[i].u === u) { dropBox(queue[i].box); queue.splice(i, 1); }
    u.items.forEach(finish);
    complete(u);
    paintHud();
  }

  function dispatch() {
    for (const a of agents) {
      if (a.busy || !queue.length) continue;
      // prefer the closest pending task so the team spreads naturally
      a.busy = true;
      wake(a);
      run(a);
    }
  }
  async function run(a) {
    while (queue.length) {
      const t = queue.shift();
      if (t.g !== gen) continue;
      const r = fitBox(t);
      const sx = window.scrollX, sy = window.scrollY;
      await move(a, r.left + sx + Math.min(10, r.width / 2), r.top + sy + Math.min(10, r.height / 2));
      if (t.g !== gen) continue;
      t.box.classList.add("is-active");
      paintHud(`${t.type === "type" ? "typing" : t.type === "media" ? "framing" : t.type === "pop" ? "placing" : "building"} · ${t.u.label}`);
      await work(t, a, r);
      if (t.g !== gen) continue;
      dropBox(t.box);
      if (--t.u.left <= 0 && t.u.state === "build") complete(t.u);
      paintHud();
    }
    a.busy = false;
    rest(a);
  }

  /* ---------- What each agent does ---------- */
  async function work(t, a, r) {
    const { el, type } = t;
    const sx = window.scrollX, sy = window.scrollY;
    const k = speed();
    if (el.classList.contains("b-done")) return;
    if (type === "type") return typeText(el, a, r, k);
    finish(el);
    if (type === "rise") {
      await move(a, r.right + sx - 20, r.top + sy + r.height * 0.6, 900 * k);
      return;
    }
    if (type === "media") {
      const rad = getComputedStyle(el).borderRadius || "0px";
      const d = clamp(500 + r.width * 0.4, 600, 1100) * k;
      el.animate([{ clipPath: `inset(0 100% 100% 0 round ${rad})` }, { clipPath: `inset(0 0 0 0 round ${rad})` }], { duration: d, easing: "cubic-bezier(.76,0,.24,1)" });
      await move(a, r.right + sx - 6, r.bottom + sy - 6, d);
      return;
    }
    if (type === "text") {
      const d = clamp(250 + r.height * 6, 320, 900) * k;
      el.animate([{ clipPath: "inset(0 0 100% 0)", opacity: 0.2 }, { clipPath: "inset(0 0 0 0)", opacity: 1 }], { duration: d, easing: "cubic-bezier(.2,.7,.2,1)" });
      await move(a, r.left + sx + Math.min(r.width, 280) * 0.6, r.bottom + sy - 4, d);
      return;
    }
    if (type === "pop") {
      el.animate([{ transform: "scale(.82)", opacity: 0 }, { transform: "scale(1.04)", opacity: 1, offset: 0.7 }, { transform: "none", opacity: 1 }], { duration: 380 * k, easing: "ease-out" });
      a.el.animate([{ scale: 1 }, { scale: 0.8 }, { scale: 1 }], { duration: 220 });
      await wait(320 * k);
      return;
    }
    // block
    const d = 520 * k;
    el.animate([{ transform: "translateY(18px)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: d, easing: "cubic-bezier(.2,.7,.2,1)" });
    await move(a, r.left + sx + r.width * 0.5, r.top + sy + r.height * 0.5, d);
  }

  // Typewriter: wrap every character, reveal them in order, then restore the original markup.
  async function typeText(el, a, r, k) {
    const original = el.innerHTML;
    const chars = [];
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    for (const n of nodes) {
      // one wrapper per text node, so flex/grid parents keep the same number of items
      const wrap = document.createElement("span");
      wrap.className = "b-run";
      for (const ch of n.textContent) {
        const s = document.createElement("span");
        s.className = "b-ch";
        s.textContent = ch;
        wrap.appendChild(s);
        if (ch.trim()) chars.push(s);
      }
      n.replaceWith(wrap);
    }
    const caret = document.createElement("span");
    caret.className = "b-caret";
    finish(el);
    const all = $$(".b-ch", el);
    const dur = clamp(chars.length * 30, 240, 1300) * k;
    const sx = window.scrollX, sy = window.scrollY;
    move(a, r.right + sx - 4, r.bottom + sy - Math.min(14, r.height / 2), dur);
    const t0 = performance.now();
    let shown = 0;
    await new Promise((resolve) => {
      const step = (now) => {
        const p = clamp((now - t0) / dur, 0, 1);
        const n = Math.round(p * all.length);
        for (; shown < n; shown++) all[shown].classList.add("on");
        if (all[shown - 1]) all[shown - 1].after(caret);
        if (p < 1) requestAnimationFrame(step); else resolve();
      };
      requestAnimationFrame(step);
    });
    await wait(120);
    el.innerHTML = original;
  }

  /* ---------- Triggers ---------- */
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (!en.isIntersecting) return;
      const u = units.find((x) => x.el === en.target);
      if (!u) return;
      io.unobserve(u.el);
      start(u);
    });
  }, { rootMargin: "0px 0px -10% 0px", threshold: 0 });
  units.forEach((u) => io.observe(u.el));

  // Keyboard users never land on something that is not built yet.
  document.addEventListener("focusin", (e) => {
    const u = units.find((x) => x.state !== "done" && x.el.contains(e.target));
    if (u) { io.unobserve(u.el); if (u.state === "wait") u.state = "build"; finishUnit(u); }
  });
  // Items shown later (project filter) are built right away.
  document.addEventListener("dbu:layout", () => {
    units.forEach((u) => { if (u.state === "done") u.items.forEach((b) => { if (!b.classList.contains("b-done") && b.getClientRects().length) finish(b); }); });
  });

  /* ---------- Replay ("Assembled live" card) ---------- */
  document.addEventListener("click", (e) => {
    if (!e.target.closest("[data-agents-replay]")) return;
    gen++;
    queue.length = 0;
    units.forEach((u) => io.unobserve(u.el)); // nothing builds while the page glides back up
    $$(".bp", layer).forEach((b) => b.remove());
    done = 0;
    units.forEach((u) => {
      clearTimeout(u.guard);
      u.state = "wait";
      u.items.forEach((b) => { b.getAnimations().forEach((an) => an.cancel()); b.classList.remove("b-done"); });
    });
    const lenis = window.dbuLenis;
    if (lenis) lenis.scrollTo(0, { duration: 1.6 }); else window.scrollTo({ top: 0, behavior: "smooth" });
    setTimeout(() => units.forEach((u) => io.observe(u.el)), lenis ? 1700 : 900);
    paintHud("rebuilding page");
  });

  paintHud("booting agents");
})();
