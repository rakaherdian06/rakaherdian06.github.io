(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- heat rail progress ---------- */
  const rail = $("#railMark");
  const onScroll = () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    rail.style.setProperty("--p", max > 0 ? Math.min(1, scrollY / max) : 0);
  };
  addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- TOC: active chapter, colored by position on the LST ramp ---------- */
  const ramp = ["#4a73b0", "#9dbbd8", "#efe9c6", "#f1a874", "#c7361f"];
  const links = $$(".toc a");
  links.forEach((a, i) => {
    const t = i / (links.length - 1);
    a.style.setProperty("--dot", ramp[Math.round(t * (ramp.length - 1))]);
  });
  const chapters = $$(".chapter");
  const setActive = id => links.forEach(a => a.classList.toggle("active", a.getAttribute("href") === "#" + id));
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) setActive(e.target.id); });
  }, { rootMargin: "-30% 0px -60% 0px" });
  chapters.forEach(c => io.observe(c));

  /* ---------- mobile menu ---------- */
  const toc = $("#toc"), menuBtn = $("#menuBtn");
  const closeMenu = () => { toc.classList.remove("open"); menuBtn.setAttribute("aria-expanded", "false"); };
  menuBtn.addEventListener("click", () => {
    const open = toc.classList.toggle("open");
    menuBtn.setAttribute("aria-expanded", String(open));
  });
  links.forEach(a => a.addEventListener("click", closeMenu));

  /* ---------- presentation keys: ← → / PageUp PageDown jump between chapters ---------- */
  const stops = [$("#top"), ...chapters];
  const current = () => {
    const y = scrollY + 90;
    let idx = 0;
    stops.forEach((s, i) => { if (s.offsetTop <= y) idx = i; });
    return idx;
  };
  addEventListener("keydown", e => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.target.closest?.("input, textarea, select, [contenteditable], .seg")) return;
    if ($("#lightbox").open) return;
    let d = 0;
    if (e.key === "ArrowRight" || e.key === "PageDown") d = 1;
    if (e.key === "ArrowLeft" || e.key === "PageUp") d = -1;
    if (!d) return;
    e.preventDefault();
    const next = stops[Math.max(0, Math.min(stops.length - 1, current() + d))];
    next.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
  });

  /* ---------- year / scenario switchers ---------- */
  $$(".switcher").forEach(sw => {
    const btns = $$(".seg button", sw);
    const imgs = $$("img", sw).filter(i => Object.keys(i.dataset).some(k => k.startsWith("src")));
    const caps = $$("[data-cap]", sw);
    const show = k => {
      btns.forEach(b => b.setAttribute("aria-selected", String(b.dataset.k === k)));
      caps.forEach(c => c.classList.toggle("on", c.dataset.cap === k));
      imgs.forEach(img => {
        const src = img.getAttribute("data-src-" + k);
        if (!src || img.getAttribute("src") === src) return;
        img.classList.add("swapping");
        const pre = new Image();
        pre.onload = () => { img.src = src; img.classList.remove("swapping"); };
        pre.src = src;
      });
    };
    btns.forEach(b => b.addEventListener("click", () => show(b.dataset.k)));
    // arrow keys inside the segmented control move between tabs
    sw.querySelector(".seg").addEventListener("keydown", e => {
      if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
      e.stopPropagation(); e.preventDefault();
      const i = btns.findIndex(b => b.getAttribute("aria-selected") === "true");
      const n = btns[(i + (e.key === "ArrowRight" ? 1 : -1) + btns.length) % btns.length];
      n.focus(); show(n.dataset.k);
    });
    const start = btns.find(b => b.getAttribute("aria-selected") === "true") || btns[0];
    show(start.dataset.k);
  });

  /* ---------- lightbox ---------- */
  const lb = $("#lightbox"), lbImg = $("#lbImg");
  $$(".zoomable img").forEach(img => img.addEventListener("click", () => {
    lbImg.src = img.currentSrc || img.src;
    lbImg.alt = img.alt;
    lb.showModal();
  }));
  $("#lbClose").addEventListener("click", () => lb.close());
  lb.addEventListener("click", e => { if (e.target === lb) lb.close(); });

  /* ---------- sortable table ---------- */
  const reco = $("#reco");
  if (reco) {
    const body = reco.tBodies[0];
    const num = s => parseFloat(s.replace("%", "").replace(".", "").replace(",", ".")) || 0;
    $$("th button", reco).forEach(btn => btn.addEventListener("click", () => {
      const col = +btn.dataset.sort;
      const dir = btn.dataset.dir === "desc" ? "asc" : "desc";
      $$("th button", reco).forEach(b => b.removeAttribute("data-dir"));
      btn.dataset.dir = dir;
      const rows = [...body.rows].sort((a, b) => {
        const d = num(a.cells[col].textContent) - num(b.cells[col].textContent);
        return dir === "asc" ? d : -d;
      });
      rows.forEach(r => body.appendChild(r));
    }));
  }

  /* ---------- SVG charts ---------- */
  const NS = "http://www.w3.org/2000/svg";
  const el = (tag, attrs, parent, text) => {
    const n = document.createElementNS(NS, tag);
    for (const k in attrs) n.setAttribute(k, attrs[k]);
    if (text != null) n.textContent = text;
    parent.appendChild(n);
    return n;
  };
  const fmt = v => String(v).replace(".", ",");
  const css = v => getComputedStyle(document.documentElement).getPropertyValue(v).trim();

  // H3: % vegetated pixels, grouped by year
  const h3 = $("#h3chart");
  if (h3) {
    const W = 480, H = 300, L = 36, R = 8, T = 20, B = 32;
    const data = [
      { y: "2015", v: [87.4, 36.9, 35.6] },
      { y: "2020", v: [92.4, 41.4, 40.1] },
      { y: "2025", v: [91.9, 41.7, 40.4] }
    ];
    const colors = [css("--n3"), css("--green"), css("--n2")];
    const ys = v => T + (H - T - B) * (1 - v / 100);
    [0, 20, 40, 60, 80, 100].forEach(t => {
      el("line", { x1: L, x2: W - R, y1: ys(t), y2: ys(t), class: "gl" }, h3);
      el("text", { x: L - 8, y: ys(t) + 4, "text-anchor": "end", class: "ax" }, h3, t);
    });
    const gw = (W - L - R) / data.length, bw = 36, gap = 5;
    data.forEach((g, gi) => {
      const cx = L + gw * gi + gw / 2;
      const x0 = cx - (bw * 3 + gap * 2) / 2;
      g.v.forEach((v, i) => {
        const x = x0 + i * (bw + gap);
        el("rect", { x, y: ys(v), width: bw, height: ys(0) - ys(v), rx: 3, fill: colors[i], class: "grow-y" }, h3);
        el("text", { x: x + bw / 2, y: ys(v) - 6, "text-anchor": "middle", class: "vl" }, h3, fmt(v));
      });
      el("text", { x: cx, y: H - 8, "text-anchor": "middle", class: "xl" }, h3, g.y);
    });
  }

  // PCI by size class
  const pci = $("#pcichart");
  if (pci) {
    const W = 480, H = 250, L = 36, R = 8, T = 24, B = 32;
    const data = [["< 1 ha", 0.59], ["1–5 ha", 1.68], ["> 5 ha", 2.51]];
    const ys = v => T + (H - T - B) * (1 - v / 3);
    [0, 1, 2, 3].forEach(t => {
      el("line", { x1: L, x2: W - R, y1: ys(t), y2: ys(t), class: "gl" }, pci);
      el("text", { x: L - 8, y: ys(t) + 4, "text-anchor": "end", class: "ax" }, pci, t);
    });
    const gw = (W - L - R) / data.length, bw = 80;
    data.forEach(([k, v], i) => {
      const cx = L + gw * i + gw / 2;
      el("rect", { x: cx - bw / 2, y: ys(v), width: bw, height: ys(0) - ys(v), rx: 3,
        fill: i === 2 ? css("--green") : css("--n2"), class: "grow-y" }, pci);
      el("text", { x: cx, y: ys(v) - 8, "text-anchor": "middle", class: "vl" }, pci, fmt(v.toFixed(2)) + " °C");
      el("text", { x: cx, y: H - 8, "text-anchor": "middle", class: "xl" }, pci, k);
    });
  }

  /* ---------- grow bars once when they enter the view ---------- */
  if (!reduce && "IntersectionObserver" in window) {
    const growers = $$(".bar, .cover-in");
    growers.forEach(b => b.style.setProperty("--grow", 0));
    $$(".grow-y").forEach(r => {
      r.style.transformBox = "fill-box";
      r.style.transformOrigin = "bottom";
      r.style.transform = "scaleY(0)";
      r.style.transition = "transform 600ms cubic-bezier(0.22, 1, 0.36, 1)";
    });
    const gio = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (!e.isIntersecting) return;
        const t = e.target;
        if (t.matches("svg")) $$(".grow-y", t).forEach((r, i) => setTimeout(() => (r.style.transform = "scaleY(1)"), i * 40));
        else $$(".bar, .cover-in", t).forEach((b, i) => setTimeout(() => b.style.setProperty("--grow", 1), i * 50));
        gio.unobserve(t);
      });
    }, { threshold: 0.3 });
    $$(".bars, .scen-bars, .coverage, .chart svg").forEach(g => gio.observe(g));
  }
})();
