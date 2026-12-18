// Router + pages. Routes: #/ #/about #/projects[/<id>|?d=<tag>] #/graph #/log #/next #/contact #/gifts (until GIFTS.until)
(() => {
  const $ = s => document.querySelector(s);
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const { SITE, PLACES, PROJECTS, TAGS, DISTRICTS } = window;
  const stage = $("#stage"), cv = $("#bg"), labels = $("#labels"), view = $("#view");
  let current = null, currentKey = "", info = { fx: .5, fy: .5 }, T = { s: 1, ox: 0, oy: 0 };
  const toCanvas = (cx, cy) => [(cx - T.ox) / T.s, (cy - T.oy) / T.s];

  // ---------- scene fit: cover the window, crop around the scene's focus ----------
  function fit() {
    const w = innerWidth, h = innerHeight, s = Math.max(w / Scene.W, h / Scene.H);
    const cw = Scene.W * s, ch = Scene.H * s, ox = (w - cw) * info.fx, oy = (h - ch) * info.fy;
    T = { s, ox, oy };
    Object.assign(cv.style, { width: cw + "px", height: ch + "px", left: ox + "px", top: oy + "px" });
    labels.querySelectorAll("[data-w]").forEach(el => { el.style.width = el.dataset.w * s + "px"; el.style.height = el.dataset.h * s + "px"; });
    linkCards();
    labels.querySelectorAll("[data-x]").forEach(el => { el.style.left = ox + el.dataset.x * s + "px"; el.style.top = oy + el.dataset.y * s + "px"; });
  }
  addEventListener("resize", fit);

  // ---------- chrome ----------
  const menu = $("#menu"), menuBtn = $("#menuBtn");
  const setMenu = open => { menu.hidden = !open; menuBtn.setAttribute("aria-expanded", open); $("#menuLbl").textContent = open ? "Close" : "Menu"; };
  menuBtn.onclick = () => setMenu(menu.hidden);
  menu.onclick = () => setMenu(false);
  // ---------- keyboard ----------
  const go = r => location.hash = "#/" + r;
  const focusables = () => current && current.id === "sky" && innerWidth >= 760 ? [...labels.querySelectorAll(".lbl")] : [...view.querySelectorAll(".card, .list a, .related a")];
  function step(dir) {
    const els = focusables(); if (!els.length) return;
    const i = els.indexOf(document.activeElement), n = i < 0 ? (dir > 0 ? 0 : els.length - 1) : Math.max(0, Math.min(els.length - 1, i + dir));
    els[n].focus(); els[n].scrollIntoView({ block: "nearest", behavior: "smooth" });
  }
  addEventListener("keydown", e => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.key === "Escape") { if (!menu.hidden) { setMenu(false); menuBtn.focus(); return; } if (!$("#uplink").hidden) { $("#uplink").hidden = true; return; } }
    if (e.target.closest && e.target.closest("input,textarea") || document.querySelector("dialog[open]")) return;
    // inside the open menu: arrows move, Enter follows the link
    if (!menu.hidden && (e.key === "ArrowDown" || e.key === "ArrowUp")) { e.preventDefault(); const a = [...menu.querySelectorAll("a")], i = a.indexOf(document.activeElement);
      a[(i + (e.key === "ArrowDown" ? 1 : -1) + a.length) % a.length].focus(); return; }
    if (current && current.id === "gifts") { const g = e.key.length === 1 ? e.key.toLowerCase() : e.key;
      if (g === "b" || g === "Escape" || g === "ArrowLeft") go(""); else if (/^[1-7]$/.test(g)) go(PLACES[+g - 1].route);
      else if (g === "ArrowDown" || g === "j") { e.preventDefault(); step(1); } else if (g === "ArrowUp" || g === "k") { e.preventDefault(); step(-1); } else if (g === "?") $("#keys").showModal(); return; }
    const i = PLACES.indexOf(current); if (i < 0) return;
    const k = e.key.length === 1 ? e.key.toLowerCase() : e.key, sub = /^#\/projects\/./.test(location.hash);
    if (k === "ArrowRight" && i < PLACES.length - 1) go(PLACES[i + 1].route);
    else if (k === "ArrowLeft" && i > 0) go(PLACES[i - 1].route);
    else if (/^[1-7]$/.test(k)) go(PLACES[+k - 1].route);
    else if (k === "ArrowDown" || k === "j") { e.preventDefault(); step(1); }
    else if (k === "ArrowUp" || k === "k") { e.preventDefault(); step(-1); }
    else if (k === "m") { setMenu(menu.hidden); if (!menu.hidden) (menu.querySelector("a.on") || menu.querySelector("a")).focus(); }
    else if (k === "b" || (k === "Escape" && sub) || (k === "Backspace" && sub)) { if (sub) go("projects"); }
    else if (k === "f" && current.id === "mars" && !sub) { const t = [""].concat(Object.keys(TAGS).filter(t => t !== "hardware" && PROJECTS.some(p => p.tags.includes(t))));
      const d = new URLSearchParams(location.hash.split("?")[1] || "").get("d") || ""; const n = t[(t.indexOf(d) + (e.shiftKey ? -1 : 1) + t.length) % t.length]; go("projects" + (n ? "?d=" + n : "")); }
    else if (k === "e") poke();
    else if (k === "t") go("contact");
    else if (k === "?") $("#keys").showModal();
  });
  function poke() {
    const h = labels.querySelector(".hot"); if (h) { h.focus(); h.click(); return; }
    if (current.id === "mars") Scene.trigger("steer", 160 + Math.random() * 140);
    if (current.id === "sky") Scene.trigger("meteor", 80 + Math.random() * 220, 20 + Math.random() * 120);
  }
  $("#talk").onclick = () => go("contact");
  const c = SITE.contact, channels = [["Email", c.email && `<a href="mailto:${esc(c.email)}">${esc(c.email)}</a>`], ["LinkedIn", c.linkedin && `<a href="${esc(c.linkedin)}">${esc(c.linkedin.replace(/^https?:\/\/(www\.)?/, ""))}</a>`],
    ["GitHub", c.github && `<a href="${esc(c.github)}">${esc(c.github.replace(/^https?:\/\//, ""))}</a>`], ["Resume", c.resume && `<a href="${esc(c.resume)}">PDF</a>`]].filter(r => r[1]);

  function chrome(place) {
    const here = PLACES.indexOf(place);
    menu.innerHTML = PLACES.map((p, i) => `<a href="#/${p.route}" class="${i === here ? "on" : ""}"><span class="dot" style="background:${p.c}"></span><span class="nm">0${i + 1} ${p.n} · ${p.pg}</span><span class="ds">${p.ds}</span></a>`).join("");
    $("#track").innerHTML = PLACES.map((p, i) => (i ? `<span class="seg ${i <= here ? "done" : ""}"></span>` : "") +
      (i === here ? `<span class="ship" aria-current="page">▶ <b>${p.n}</b></span>` : `<a href="#/${p.route}">${p.n}</a>`)).join("") + `<button class="keysbtn ping" title="Keyboard shortcuts" aria-label="Keyboard shortcuts"><b>?</b> keys</button>`;
    $("#track .keysbtn").onclick = () => $("#keys").showModal();
    try { if (localStorage.getItem("mm-keys")) $("#track .keysbtn").classList.remove("ping"); } catch (e) {}
    document.body.style.setProperty("--accent", place.acc[0]); document.body.style.setProperty("--accent2", place.acc[1]);
  }

  // ---------- pages ----------
  const chicago = () => new Date().toLocaleTimeString("en-US", { timeZone: "America/Chicago", hour: "2-digit", minute: "2-digit", hour12: false });
  const projUrl = p => `#/projects/${p.id}`;
  const district = t => (DISTRICTS[t] || { district: t }).district;

  // Christmas list: live through GIFTS.until (Chicago date), then the page and button disappear.
  const giftsOn = () => !!window.GIFTS && new Date().toLocaleDateString("en-CA", { timeZone: "America/Chicago" }) <= GIFTS.until;
  const GIFT_PLACE = { id: "gifts", route: "gifts", n: "Workshop", pg: "Wish list", c: "#c4463c", acc: ["#ffd479", "#ff8a7a"] };
  const giftSvg = `<svg viewBox="0 0 12 12" width="22" height="22" shape-rendering="crispEdges" aria-hidden="true"><rect x="1" y="4" width="10" height="7" fill="#c4463c"/><rect x="0" y="3" width="12" height="3" fill="#e05a4e"/><rect x="5" y="3" width="2" height="8" fill="#ffd479"/><rect x="3" y="1" width="2" height="2" fill="#ffd479"/><rect x="7" y="1" width="2" height="2" fill="#ffd479"/></svg>`;

  // [gifts] claim backend: fir-gift-claims on dunes via Tailscale Funnel. Claimer names are stored server-side only.
  const CLAIMS = "https://dunes.tail9ad1f1.ts.net:8443";
  const giftId = g => g.id || g.n.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60);
  const myClaims = () => { try { return JSON.parse(localStorage.getItem("mm-gift-claims") || "{}"); } catch (_) { return {}; } };
  const setMine = m => { try { localStorage.setItem("mm-gift-claims", JSON.stringify(m)); } catch (_) {} };
  async function wireGifts() {
    const cards = [...view.querySelectorAll(".card.gift")];
    let taken = new Set(), down = false;
    try { taken = new Set((await (await fetch(CLAIMS + "/claims", { cache: "no-store" })).json()).ids); } catch (_) { down = true; }
    const paint = () => cards.forEach(c => {
      const id = c.dataset.gid, b = c.querySelector(".claim"), mine = myClaims()[id];
      c.classList.toggle("claimed", taken.has(id));
      b.disabled = down || (taken.has(id) && !mine);
      b.textContent = down ? "claims offline" : mine && taken.has(id) ? "claimed by you · undo" : taken.has(id) ? "claimed ✓" : "I'll get this";
      b.onclick = async () => {
        b.disabled = true;
        try {
          if (mine && taken.has(id)) {
            const r = await fetch(CLAIMS + "/unclaim", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id, code: mine }) });
            if (r.ok) { taken.delete(id); const m = myClaims(); delete m[id]; setMine(m); }
          } else {
            const name = prompt("Claiming: " + c.querySelector("h3").textContent + "\nYour name (optional, kept private so Michael is surprised):");
            if (name === null) return paint();
            const r = await fetch(CLAIMS + "/claim", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id, name }) });
            const j = await r.json();
            if (r.ok) { taken.add(id); setMine({ ...myClaims(), [id]: j.code }); }
            else if (r.status === 409) { taken.add(id); alert("Someone already claimed this one."); }
            else alert("Could not claim right now, try again in a minute.");
          }
        } catch (_) { alert("Could not reach the claim server, try again in a minute."); }
        paint();
      };
    });
    paint();
  }

  const PAGES = {
    earth() {
      const h = SITE.home;
      return `<section class="panel box home">${giftsOn() ? `<a class="giftbtn px" href="#/gifts" title="My Christmas list" aria-label="My Christmas list">${giftSvg}<span>wish list</span></a>` : ""}<div class="eyebrow px">${h.eyebrow}</div><h1>${h.title}</h1>
        <p style="margin-top:14px">${h.body}</p>
        ${h.stats ? `<div class="stats">${h.stats.map(([n, c]) => `<div><span class="num">${esc(n)}</span><span class="cap">${esc(c)}</span></div>`).join("")}</div>` : ""}
        <div class="meta px"><span>Local time<b id="clock">Chicago ${chicago()}</b></span><span>Building<b>${esc(h.building)}</b></span><a href="#/about">Next stop<b>Luna · About →</b></a></div></section>`;
    },
    luna() {
      return `<section class="panel box"><div class="eyebrow px">02 · Luna · About · 384,400 km</div><h2>The first outpost.</h2>
        <div style="margin-top:12px">${SITE.about.map(p => `<p>${p}</p>`).join("")}</div></section>
        <section class="panel box"><div class="eyebrow px">Now · ${esc(SITE.now.when)}</div><ul class="list">${SITE.now.items.map(([k, v]) => `<li><span class="k px">${esc(k)}</span>${esc(v)}</li>`).join("")}</ul></section>`;
    },
    mars(q) {
      const d = q.get("d"), counts = {};
      PROJECTS.forEach(p => p.tags.forEach(t => counts[t] = (counts[t] || 0) + 1));
      const list = d ? PROJECTS.filter(p => p.tags.includes(d)) : PROJECTS;
      const chip = (t, label, n) => `<a class="chip px ${t === d || (!t && !d) ? "on" : ""}" href="#/projects${t ? "?d=" + t : ""}">${label} ${n}</a>`;
      const D = d && DISTRICTS[d];
      return `<section><div class="eyebrow px">03 · Mars · Projects · 225M km</div><h2>The colony${D ? ` · <em>${D.district}</em>` : ""}.</h2>
        <p class="lead">${D ? esc(D.blurb) : "Every structure here is something I built. Pick a district."}</p>
        <div class="chips">${chip("", "All", PROJECTS.length)}${Object.keys(TAGS).filter(t => counts[t] && t !== "hardware").map(t => chip(t, district(t), counts[t])).join("")}</div></section>
        <section class="cards">${list.map(p => `<a class="card panel" data-tags="${p.tags.join(",")}" href="${projUrl(p)}"><div class="top2 px"><span>${(DISTRICTS[p.tags[0]] || {}).structure || "Site"} / ${esc(p.year)}</span><span class="badge ${p.status}">${p.status}</span></div>
          <h3>${esc(p.title)}</h3><p>${esc(p.blurb)}</p><div class="tags px">${p.tags.map(t => `<span>${district(t)}</span>`).join("")}${(p.proof || []).slice(0, 1).map(s => `<span class="star">★ ${esc(s)}</span>`).join("")}</div></a>`).join("")}</section>`;
    },
    project(id) {
      const p = PROJECTS.find(x => x.id === id);
      if (!p) return `<section class="panel box"><h2>No structure here.</h2><p>That project isn't on the map. <a href="#/projects" style="color:var(--accent)">Back to the colony →</a></p></section>`;
      const rel = PROJECTS.filter(o => o !== p && o.tags.some(t => p.tags.includes(t))).slice(0, 5);
      const S = (k, v) => v ? `<dt class="px">${k}</dt><dd>${v}</dd>` : "";
      // optional long-form fields (Tiger case-study template); each renders only when present
      const sec = (k, v) => !v ? "" : `<h4>${k}</h4>` + (Array.isArray(v) ? `<ul class="list">${v.map(x => `<li>${esc(x)}</li>`).join("")}</ul>` : `<p>${esc(v)}</p>`);
      return `<section class="panel box file"><a class="crumb px" href="#/projects">← The colony / ${district(p.tags[0])}</a>
        <div class="eyebrow px">Mission file · ${(DISTRICTS[p.tags[0]] || {}).structure || "Site"}</div><h2>${esc(p.title)}</h2>
        <p style="margin-top:10px;color:#eef2ff">${esc(p.blurb)}</p>
        <dl class="spec">${S("Status", `<span class="badge ${p.status} px">${p.status}</span>`)}${S("Role", esc(p.role || ""))}${S("Timeline", esc(p.year))}${S("Districts", p.tags.map(district).join(", "))}${S("Proof", (p.proof || []).map(esc).join(" · "))}</dl>
        ${sec("Abstract", p.body)}${sec("The problem", p.problem)}${sec("Constraints", p.constraints)}${sec("Design decisions", p.decisions)}${sec("Build process", p.build)}${sec("Result", p.result)}${sec("What I learned", p.learned)}
        ${rel.length ? `<h4>Related</h4><div class="related px">${rel.map(o => `<a href="${projUrl(o)}">${esc(o.title)}</a>`).join("")}</div>` : ""}</section>`;
    },
    sky() {
      const groups = {}; PROJECTS.forEach(p => (groups[p.tags[0]] = groups[p.tags[0]] || []).push(p));
      return `<section class="panel sky-head"><div class="eyebrow px">04 · Night sky · Graph</div><h2 style="font-size:26px">Everything I've made, as constellations.</h2>
        <p style="margin:10px 0 0;font-size:14px">Each constellation is a field. Faint lines join work that crosses fields. Pick a star.</p></section>
        <section class="panel sky-card" id="skyCard" hidden></section>
        <section class="panel box sky-list" style="margin-top:16px">${Object.entries(groups).map(([t, ps]) => `<div class="eyebrow px" style="color:${TAGS[t].color};margin:10px 0 4px">${(DISTRICTS[t] || {}).star || t} · ${t}</div><ul class="list">${ps.map(p => `<li><a href="${projUrl(p)}">${esc(p.title)}</a></li>`).join("")}</ul>`).join("")}</section>`;
    },
    nebula() {
      return `<section class="panel box" style="max-width:520px"><div class="eyebrow px">05 · Nebula · Build log · 1,344 ly</div><h2>The voyage so far.</h2>
        <p style="margin:10px 0 14px;font-size:15px">Every waypoint is a log entry. The sail keeps moving as I ship.</p>
        <ul class="list">${SITE.log.map(([d, s]) => `<li class="${d === "next" ? "future" : ""}"><span class="k px">${esc(d)}</span>${esc(s)}</li>`).join("")}</ul></section>`;
    },
    station() {
      const bands = ["Research", "Build together", "Veto", "Just saying hi"];
      return `<section class="panel box contact"><div class="eyebrow px">07 · Ground station · Contact · back home</div><h2>Phone home.</h2>
        <p style="margin:10px 0 18px">Every trip ends at the dish. Write a message, pick a band, and it goes out on the next pass. I read everything.</p>
        <form id="txform" class="txform" novalidate>
          <div class="row2"><label class="px">Callsign<input name="name" autocomplete="name" maxlength="80" placeholder="your name"></label>
          <label class="px">Return frequency<input name="from" type="email" autocomplete="email" maxlength="120" placeholder="you@somewhere"></label></div>
          <div class="px lblt">Band</div><div class="chips bands" role="radiogroup" aria-label="Band">${bands.map((b, i) => `<button type="button" class="chip px ${i ? "" : "on"}" role="radio" aria-checked="${!i}">${b}</button>`).join("")}</div>
          <label class="px">Message<textarea name="msg" rows="5" maxlength="3000" required placeholder="hello from Earth"></textarea></label>
          <div class="txrow"><span class="px meter" id="meter">0 bits · 0.0 s at Voyager's 160 bit/s</span><button class="pill px txbtn">Transmit ▸</button></div>
          <div class="px txlog" id="txlog" aria-live="polite"></div>
        </form></section>
        <section class="panel box"><div class="eyebrow px">Direct channels</div><ul class="list">${channels.map(([k, v]) => `<li><span class="k px">${k}</span>${v}</li>`).join("")}</ul></section>`;
    },
    gifts() {
      const until = new Date(GIFTS.until + "T12:00:00").toLocaleDateString("en-US", { month: "long", day: "numeric" });
      return `<section class="panel box" style="max-width:600px"><a class="crumb px" href="#/">← Earth</a><div class="eyebrow px">Supply drop · Christmas 2026 · open until ${until}</div><h2>My wish <em>list.</em></h2>
        <p style="margin-top:10px">For family asking what to get me. Mostly small desk and workshop things; anything here would make me happy.</p></section>
        <section class="cards gifts">${GIFTS.items.map(g => `<div class="card panel gift${g.big ? " big" : ""}" data-gid="${giftId(g)}"><div class="top2 px"><span>${g.big ? "Splurge" : "Cargo"}</span>${g.p ? `<span class="badge">${esc(g.p)}</span>` : ""}</div>
          <h3>${esc(g.n)}</h3><p>${esc(g.why)}</p><div class="tags px">${g.url ? `<a href="${esc(g.url)}" target="_blank" rel="noopener">view ↗</a>` : ""}<button class="claim" type="button" disabled>…</button></div></div>`).join("")}</section>
        <p class="px gnote" style="max-width:960px">Getting something? Tap "I'll get this" so nobody doubles up. Names stay private; you can undo from the same browser.</p></section>`;
    },
    proxima() {
      return `<section class="panel box home" style="max-width:540px"><div class="eyebrow px">06 · Proxima b · Frontier · 4.24 ly</div><h2>What I want to build next.</h2>
        <ul class="list" style="margin-top:10px">${SITE.frontier.map(([k, v]) => `<li><span class="k px">${esc(k)}</span>${esc(v)}</li>`).join("")}</ul></section>`;
    },
  };

  function skyLabels(ls) {
    labels.innerHTML = ls.map((l, i) => l.p
      ? `<a class="lbl" data-i="${i}" data-x="${l.x}" data-y="${l.y}" href="${projUrl(l.p)}">${esc(l.p.title)}</a>`
      : `<div class="cname" data-x="${l.x}" data-y="${l.y}" style="color:${l.col}">${l.name} <span style="opacity:.6">· ${l.tag}</span></div>`).join("");
    const card = $("#skyCard");
    labels.querySelectorAll(".lbl").forEach(el => el.onmouseenter = () => {
      const l = ls[el.dataset.i], p = l.p; labels.querySelectorAll(".lbl.on").forEach(o => o.classList.remove("on")); el.classList.add("on");
      card.hidden = false; card.style.borderColor = l.col;
      card.innerHTML = `<div class="top2 px" style="display:flex;justify-content:space-between;color:var(--dim)"><span>${(DISTRICTS[l.tag] || {}).star} · ${esc(p.year)}</span><span class="badge ${p.status}">${p.status}</span></div>
        <h3 style="margin:8px 0 4px">${esc(p.title)}</h3><p style="font-size:14px">${esc(p.blurb)}</p><a class="px" style="color:var(--accent)" href="${projUrl(p)}">Open the mission file →</a>`;
    });
  }

  // ---------- easter eggs ----------
  const toastEl = $("#toast"); let toastT = 0;
  function toast(html, ms = 5200) { toastEl.innerHTML = html; toastEl.hidden = false; toastEl.classList.remove("show"); void toastEl.offsetWidth; toastEl.classList.add("show");
    clearTimeout(toastT); toastT = setTimeout(() => { toastEl.classList.remove("show"); setTimeout(() => toastEl.hidden = true, 400); }, ms); }
  const seen = new Set();
  function uplink() {
    const f = $("#uplink"); f.hidden = false; f.querySelector("input").value = ""; f.querySelector("input").focus();
  }
  $("#uplink").onsubmit = e => {
    e.preventDefault(); const f = e.target, msg = (f.querySelector("input").value.trim() || "hello from orbit").slice(0, 80); f.hidden = true;
    Scene.trigger("tx");
    const rx = $("#rx"), g = info.ground || [205, 163];
    rx.hidden = false; rx.style.left = Math.min(innerWidth - 300, Math.max(12, T.ox + g[0] * T.s - 140)) + "px"; rx.style.top = Math.min(innerHeight - 140, T.oy + g[1] * T.s + 26) + "px";
    rx.innerHTML = `<div class="px" style="color:var(--dim)">Ground station · 1550 nm · locking…</div><div class="rxt"></div>`;
    const out = rx.querySelector(".rxt"), text = "▸ " + msg; let i = 0;
    setTimeout(function type() { rx.querySelector(".px").textContent = "Ground station · 1550 nm · RX"; out.textContent = text.slice(0, ++i) + (i < text.length ? "▌" : "");
      if (i < text.length) setTimeout(type, 55); else setTimeout(() => rx.hidden = true, 7000); }, 1300);
  };
  // first visit: the satellite receives a transmission pointing at the flight controls (desktop only, once per browser)
  function guideBeacon() {
    if (!matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    try { if (localStorage.getItem("mm-guide")) return; localStorage.setItem("mm-guide", "1"); } catch (e) { return; }
    setTimeout(() => {
      if (!current || current.id !== "earth") return;
      const sat = (info.hot || []).find(h => h.id === "sat"); if (!sat) return;
      Scene.trigger("tx"); $("#track .keysbtn")?.classList.add("ping");
      const rx = $("#rx"), x = T.ox + (sat.x + sat.w / 2) * T.s, y = T.oy + (sat.y + sat.h) * T.s;
      rx.hidden = false; rx.style.left = Math.min(innerWidth - 300, Math.max(12, x + sat.w * T.s / 2 + 18)) + "px"; rx.style.top = Math.max(70, Math.min(innerHeight - 170, y - sat.h * T.s - 40)) + "px";
      rx.innerHTML = `<div class="px" style="color:var(--dim)">Satellite · incoming from ground control…</div><div class="rxt"></div>`;
      const out = rx.querySelector(".rxt"), text = "▸ Welcome aboard. Press ? for flight controls."; let i = 0;
      setTimeout(function type() { rx.querySelector(".px").textContent = "Satellite · RX from ground control"; out.textContent = text.slice(0, ++i) + (i < text.length ? "▌" : "");
        if (i < text.length) return setTimeout(type, 45);
        rx.insertAdjacentHTML("beforeend", `<button class="pill px rxbtn">Open controls</button>`);
        rx.querySelector(".rxbtn").onclick = () => { rx.hidden = true; $("#keys").showModal(); };
        setTimeout(() => rx.hidden = true, 9000); }, 1300);
    }, 1600);
  }
  // ---------- contact: the transmit console ----------
  function wireContact() {
    const f = $("#txform"), log = $("#txlog"), meter = $("#meter"), ta = f.msg;
    let band = "Research";
    f.querySelectorAll(".bands .chip").forEach(b => b.onclick = () => { f.querySelectorAll(".bands .chip").forEach(o => { o.classList.remove("on"); o.setAttribute("aria-checked", "false"); });
      b.classList.add("on"); b.setAttribute("aria-checked", "true"); band = b.textContent; });
    // airtime at Voyager 1's 160 bit/s downlink rate
    ta.oninput = () => { const bits = new TextEncoder().encode(ta.value).length * 8; meter.textContent = `${bits.toLocaleString()} bits · ${(bits / 160).toFixed(1)} s at Voyager's 160 bit/s`; };
    f.onsubmit = e => {
      e.preventDefault(); const msg = ta.value.trim();
      if (!msg) { log.textContent = "▸ Nothing to send yet. The dish needs a message."; ta.focus(); return; }
      Scene.trigger("tx");
      const bin = [...new TextEncoder().encode(msg.slice(0, 24))].map(b => b.toString(2).padStart(8, "0")).join(" ");
      const lines = ["▸ Slewing to target…", "▸ Encoding · " + bin.slice(0, 44) + "…", "▸ Uplink at 8.4 GHz…"];
      let i = 0; log.textContent = "";
      (function next() {
        if (i < lines.length) { log.textContent = lines[i++]; return setTimeout(next, 750); }
        if (!c.email) { log.innerHTML = `▸ Relay offline: the mail link is not wired up yet. Find me on <a href="${esc(c.github)}">GitHub</a> for now.`; return; }
        const body = `${msg}\n\n--\n${f.name.value.trim() || "Anonymous"}${f.from.value.trim() ? " · " + f.from.value.trim() : ""}\nvia malyshev.space ground station`;
        location.href = `mailto:${c.email}?subject=${encodeURIComponent("[" + band + "] transmission from " + (f.name.value.trim() || "a visitor"))}&body=${encodeURIComponent(body)}`;
        log.textContent = "▸ Handed off to your mail client. Press send there and it lands.";
      })();
    };
  }
  const EGGS = {
    dish: () => { Scene.trigger("ping"); toast("<b>Listening.</b> Voyager 1 is now about one light-day away. Its 23-watt radio still reaches dishes like this one, a day late and very faint."); },
    sat: uplink,
    lander: () => { Scene.trigger("hop"); toast("<b>1/6 g.</b> On the Moon a hop this size takes almost two seconds."); },
    sail: () => { Scene.trigger("push"); toast("<b>Laser sail.</b> A ground laser array pushing a gram-scale sail at about 20% of light speed would reach Proxima in roughly 20 years."); },
    star: () => { Scene.trigger("flare"); stage.classList.remove("flash"); void stage.offsetWidth; stage.classList.add("flash");
      toast("<b>Flare.</b> Proxima Centauri is a flare star: it can brighten several times over in minutes, which is bad news for anyone living on Proxima b."); },
  };
  function hotspots(list) {
    labels.insertAdjacentHTML("beforeend", (list || []).map(h => `<button class="hot" data-egg="${h.id}" data-x="${h.x}" data-y="${h.y}" data-w="${h.w}" data-h="${h.h}" title="${esc(h.tip)}" aria-label="${esc(h.tip)}"><span>${esc(h.tip)}</span></button>`).join(""));
    labels.querySelectorAll(".hot").forEach(b => b.onclick = e => { e.stopPropagation(); (EGGS[b.dataset.egg] || (() => {}))(); });
  }
  const blocked = e => e.target.closest && e.target.closest(".panel, .top, .track, .hot, .lbl, dialog, form, #rx");
  addEventListener("pointermove", e => { if (current && current.id === "mars" && e.pointerType === "mouse") Scene.trigger("steer", toCanvas(e.clientX, e.clientY)[0]); });
  addEventListener("pointerdown", e => {
    if (!current || !e.target.closest || blocked(e)) return; const [cx, cy] = toCanvas(e.clientX, e.clientY);
    if (current.id === "mars") Scene.trigger("steer", cx);
    if (current.id === "sky") { Scene.trigger("meteor", cx, cy); if (!seen.has("meteor")) { seen.add("meteor"); toast("<b>Make a wish.</b> Every click is a shooting star."); } }
  });

  // ---------- Mars: constellation lines between related project cards ----------
  function linkCards() {
    const box = view.querySelector(".cards"); if (!box || box.classList.contains("gifts")) return;
    box.querySelector("svg.links")?.remove();
    const cards = [...box.querySelectorAll(".card")]; if (cards.length < 2 || innerWidth < 760) return;
    const B = box.getBoundingClientRect(), R = cards.map(c => { const r = c.getBoundingClientRect(); return { l: r.left - B.left, t: r.top - B.top, r: r.right - B.left, b: r.bottom - B.top, tags: c.dataset.tags.split(","), el: c }; });
    let paths = "", nodes = "";
    R.forEach((a, i) => {
      // link to the nearest earlier card in the same field, else one that shares any field
      let j = -1; for (let k = i - 1; k >= 0 && j < 0; k--) if (R[k].tags[0] === a.tags[0]) j = k;
      for (let k = i - 1; k >= 0 && j < 0; k--) if (R[k].tags.some(t => a.tags.includes(t))) j = k;
      if (j < 0) return; const b = R[j];
      const p1 = [a.l + 18, a.t], p2 = [b.r, b.b - 18], mid = (p1[1] + p2[1]) / 2;
      const d = Math.abs(a.t - b.t) < 4 ? `M${b.r},${b.t + 26} H${a.l} ` : `M${p2[0]},${p2[1]} H${p2[0] + 8} V${mid} H${p1[0]} V${p1[1]}`;
      paths += `<path d="${d}" data-a="${i}" data-b="${j}"/>`;
    });
    R.forEach(a => { nodes += `<circle cx="${a.r}" cy="${a.t}" r="3"/>`; });
    box.insertAdjacentHTML("afterbegin", `<svg class="links" width="${B.width}" height="${B.height}">${paths}${nodes}</svg>`);
    cards.forEach((c, i) => { c.onmouseenter = () => box.querySelectorAll(`path[data-a="${i}"],path[data-b="${i}"]`).forEach(p => p.classList.add("on"));
      c.onmouseleave = () => box.querySelectorAll("path.on").forEach(p => p.classList.remove("on")); });
  }

  // ---------- routing ----------
  function route() {
    const [path, qs] = location.hash.replace(/^#\/?/, "").split("?"), q = new URLSearchParams(qs || "");
    const [seg, sub] = path.split("/");
    const place = seg === "gifts" && giftsOn() ? GIFT_PLACE : PLACES.find(p => p.route === (seg || "")) || PLACES[0];
    const proj = place.id === "mars" && sub ? PROJECTS.find(p => p.id === decodeURIComponent(sub)) : null;
    const sceneArg = place.id === "sky" ? PROJECTS : place.id === "nebula" ? SITE.log : place.id === "mars" ? (proj ? proj.tags[0] : q.get("d") || "") : null;
    const key = place.id + ":" + (place.id === "mars" ? sceneArg : "");
    const html = place.id === "mars" && sub ? PAGES.project(decodeURIComponent(sub)) : PAGES[place.id](q);
    setMenu(false); chrome(place);
    document.title = place.id === "earth" ? SITE.name : `${(sub && PROJECTS.find(p => p.id === sub) || {}).title || place.pg} · ${SITE.name}`;
    const swap = () => {
      view.innerHTML = html; if (place.id === "station") wireContact(); if (place.id === "gifts") wireGifts(); view.classList.remove("enter"); void view.offsetWidth; view.classList.add("enter");
      stage.classList.toggle("dim", place.id === "mars" && !!sub);
      scrollTo(0, 0); requestAnimationFrame(linkCards); view.focus({ preventScroll: true });
    };
    if (key === currentKey) { swap(); return; }
    const first = current === null; current = place; currentKey = key;
    const paint = () => {
      info = Scene.draw(cv, place.id, sceneArg);
      if (info.labels) skyLabels(info.labels); else labels.innerHTML = "";
      hotspots(info.hot); $("#rx").hidden = true; $("#uplink").hidden = true;
      fit(); swap(); stage.classList.remove("warp"); labels.classList.remove("warp");
    };
    if (first) paint(); else { stage.classList.add("warp"); labels.classList.add("warp"); setTimeout(paint, 300); }
  }
  $("#keys").addEventListener("toggle", e => { if (e.newState === "open") { try { localStorage.setItem("mm-keys", "1"); } catch (_) {} $("#track .keysbtn")?.classList.remove("ping"); } });
  addEventListener("hashchange", route);
  route();
  guideBeacon();
  setInterval(() => { const el = $("#clock"); if (el) el.textContent = "Chicago " + chicago(); }, 15000);
})();
