/* Volume.fun — Onboarding 1, immersive 3D scene
 *
 * Two directions, switchable with ?layout=wall | ?layout=layered (or the pill in the corner):
 *   wall    — "1 layer": a few Volume UI pieces and PFPs dropped loosely on one curved wall around the viewer
 *   layered — a deep field (like the collage reference): big pieces close at the edges, smaller ones
 *             further back, and some far behind the copy
 * No random tilt and no shadows: pieces face the camera (on the wall they only turn with the curve).
 * The camera flies in on load, then looks around softly with the pointer (or drifts on its own when idle).
 * Rendered with CSS 3D (real DOM, so every element is crisp, live UI).
 */
(() => {
  "use strict";

  // ---------------------------------------------------------------- config
  const PERSPECTIVE = 1100;   // px at scale 1
  const PAN = { x: 22, y: 15 };
  const DIVE = { leave: 720 }; // Start flies the camera through the scene
  const DESIGN = { w: 1440, h: 1024 };

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  // ---------------------------------------------------------------- assets
  const A = "assets/";
  const pfp = (n) => `${A}pfp/pfp-${n}.png`;
  const tierIcon = (t) => `${A}tier/${t}.png`;
  const TIER_LABEL = { bronze: "Bronze", silver: "Silver", gold: "Gold", platinum: "Platinum" };
  const POS_TIER = (n) => (n === 1 ? "gold" : n === 2 ? "platinum" : n === 3 ? "bronze" : "silver");

  // ---------------------------------------------------------------- UI element templates
  const rank = (tier, cls = "") =>
    `<span class="rank rank--${tier} ${cls}"><img src="${tierIcon(tier)}" alt=""><span>${TIER_LABEL[tier]}</span></span>`;

  const campaign = () => `
    <div class="campaign">
      <div class="campaign__top">
        <div class="campaign__head">
          <img class="campaign__logo" src="${A}campaign/nimbus-logo.png" alt="">
          <div class="campaign__meta">
            <div><div class="campaign__org">Nimbus Perps</div><div class="campaign__name">Nimbus perps sprint</div></div>
            <div class="badges"><span class="badge badge--live">Live</span><span class="badge">EVM</span><span class="badge">Open for all</span></div>
          </div>
        </div>
        <div class="campaign__pool"><strong>$50,000</strong><span>Reward Pool</span></div>
      </div>
      <div class="campaign__stats">
        <div class="campaign__stat"><span>Ends in</span><strong>4d 05h 02m</strong></div>
        <div class="campaign__stat"><span>Traders</span><strong>1,284</strong></div>
        <div class="campaign__stat"><span>Volume</span><strong>$48.20M</strong></div>
      </div>
      <div class="campaign__foot"><span>Scored by Volume</span><span>View Campaign <img src="${A}campaign/arrow-up.svg" alt=""></span></div>
    </div>`;

  const points = () => `
    <div class="points">
      <div class="points__top">
        <div class="points__amount"><span>Points</span><strong>12,558 <small>pts</small></strong></div>
        <span class="invite">Invite <img src="${A}ui/share.svg" alt=""></span>
      </div>
      <div class="tiers">
        <div class="tiers__bar"></div>
        <div class="tiers__col"><div class="tiers__head"><img src="${tierIcon("bronze")}" alt=""><div><b>Bronze</b><i>From start</i></div></div></div>
        <div class="tiers__col"><div class="tiers__head"><img src="${tierIcon("silver")}" alt=""><div><b>Silver</b><i>From 10k</i></div></div></div>
        <div class="tiers__col tiers__col--todo"><div class="tiers__head"><img src="${tierIcon("gold")}" alt=""><div><b>Gold</b><i>From 100k</i></div></div></div>
        <div class="tiers__col tiers__col--todo"><div class="tiers__head"><img src="${tierIcon("platinum-alt")}" alt=""><div><b>Platinum</b><i>From 500k</i></div></div></div>
      </div>
    </div>`;

  const BOARD = [
    { n: 1, p: 2, name: "DeGeneral", tier: "platinum", pts: "548,849" },
    { n: 2, p: 9, name: "HYPEconomist", tier: "platinum", pts: "532,229" },
    { n: 3, p: 8, name: "Jrugs", tier: "platinum", pts: "529,100" },
    { n: 4, p: 1, name: "@lunar_tapir", tier: "platinum", pts: "501,842" },
    { n: 5, p: null, name: "MadVincent666", tier: "gold", pts: "500,007" }, // p: 11 once assets/pfp/pfp-11.png exists
    { n: 6, p: 10, name: "aadvark", tier: "gold", pts: "485,904" },
    { n: 7, p: 4, name: "0x91c4…efcd", tier: "gold", pts: "420,840" },
    { n: 8, p: 4, name: "0x91c4…efcd", tier: "gold", pts: "284,083" },
  ];

  const board = (from) => `
    <div class="board">
      <div class="board__head"><span>#</span><span>Trader</span><span>Points</span></div>
      ${BOARD.slice(from, from + 4).map((r) => `
        <div class="board__row">
          <span class="pos rank--${POS_TIER(r.n)}">${String(r.n).padStart(2, "0")}</span>
          ${r.p ? `<img class="pfp40" src="${pfp(r.p)}" alt="">` : `<span class="pfp40 pfp40--empty"></span>`}
          <span class="board__name">${r.name}<img src="${tierIcon(r.tier)}" alt=""></span>
          <span class="board__pts">${r.pts} <small>pts</small></span>
        </div>`).join("")}
    </div>`;

  const stats = () => `
    <div class="stats">
      <div><span>From trading</span><strong>12,558 <small>pts</small></strong></div>
      <div><span>From referrals</span><strong>5,284 <small>pts</small></strong></div>
    </div>`;

  const navtile = () => `
    <div class="navtile">
      <div class="navtile__row">
        <img class="navtile__logo" src="${A}ui/logo.svg" alt="">
        <span class="menu-item">Campaigns</span>
        <span class="menu-item menu-item--active">Points</span>
        <span class="menu-item">Referrals</span>
      </div>
      <div class="navtile__row">
        <span class="rank rank--gold pts-pill"><img src="${tierIcon("gold")}" alt=""><span><b>342,558 <small>pts</small></b> Gold</span></span>
        <span class="menu-item" style="color:#000">@examplehandle</span>
      </div>
    </div>`;

  // Trading Card — Figma 547:8042 (832 × 459). Same card for every trader, only the data changes.
  const CARD = {
    enes:    { pfp: `${A}pfp/pfp-enes.png`, handle: "Enes",         addr: "0x91c4…e07b", id: "VF-91C40E", pos: 76, vol: "$5.21 M", pts: "342,558" },
    hype:    { pfp: pfp(9),                 handle: "HYPEconomist", addr: "0x378c…5c44", id: "VF-378C5C", pos: 2,  vol: "$9.84 M", pts: "532,229" },
    jrugs:   { pfp: pfp(8),                 handle: "Jrugs",        addr: "7xKp…9dQa",   id: "VF-7A9DQA", pos: 3,  vol: "$9.12 M", pts: "529,100" },
    aadvark: { pfp: pfp(10),                handle: "aadvark",      addr: "0x91c4…efcd", id: "VF-91CEFD", pos: 6,  vol: "$7.40 M", pts: "485,904" },
  };
  const tradingCard = (key) => {
    const c = CARD[key];
    return `
    <div class="tcard">
      <div class="tcard__glow tcard__glow--5"><img src="${A}tcard/ellipse5.svg" alt=""></div>
      <div class="tcard__glow tcard__glow--1"><img src="${A}tcard/ellipse1.svg" alt=""></div>
      <div class="tcard__glow tcard__glow--2"><img src="${A}tcard/ellipse2.svg" alt=""></div>
      <div class="tcard__glow tcard__glow--4"><img src="${A}tcard/ellipse4.svg" alt=""></div>
      <div class="tcard__glow tcard__glow--7"><img src="${A}tcard/ellipse7.svg" alt=""></div>
      <div class="tcard__glow tcard__glow--6"><img src="${A}tcard/ellipse6.svg" alt=""></div>
      <img class="tcard__waves" src="${A}tcard/waves.svg" alt="">
      <div class="tcard__body">
        <div class="tcard__left">
          <div class="tcard__frame">
            <div class="tcard__pfp"><img src="${c.pfp}" alt=""></div>
          </div>
          <div class="tcard__who">
            <div class="tcard__handle"><span>@${c.handle}</span><img src="${A}tcard/verified.svg" alt=""></div>
            <div class="tcard__addr">${c.addr}</div>
          </div>
        </div>
        <div class="tcard__right">
          <div class="tcard__camp">
            <img class="tcard__subtract" src="${A}tcard/subtract.svg" alt="">
            <span class="tcard__label">Campaign</span>
            <div class="tcard__campRow">
              <img class="tcard__campLogo" src="${A}campaign/frontier-logo.png" alt="">
              <div class="tcard__campMeta">
                <div class="tcard__campName"><small>Frontier Traders</small><strong>Frontier sprint</strong></div>
                <div class="badges"><span class="badge badge--live"><img src="${A}tcard/live.svg" alt="">Live</span><span class="badge">EVM</span><span class="badge">Open to all</span></div>
              </div>
            </div>
            <div class="tcard__id">Trader ID <code>${c.id}</code></div>
          </div>
          <div class="tcard__stats">
            <div class="tcard__stat tcard__stat--pos"><span>Position</span><strong>#${c.pos}</strong></div>
            <div class="tcard__stat"><span>Volume</span><strong>${c.vol}</strong></div>
            <div class="tcard__stat"><span>Points</span><strong class="tcard__pts">${c.pts}<small>  pts</small></strong></div>
          </div>
          <div class="tcard__foot">
            <div class="tcard__brand"><img src="${A}tcard/logo.svg" alt=""><span>Volume.fun</span></div>
            <img class="tcard__barcode" src="${A}tcard/barcode.svg" alt="">
          </div>
        </div>
      </div>
    </div>`;
  };

  // ---------------------------------------------------------------- scene items
  // Each item is flat and faces the camera. x / y = where its centre sits on screen at rest (Figma
  // frame px from the centre), w = how wide it looks there, z = depth.
  const ITEM = {
    pic: (m) => `<img class="pic" src="${pfp(m.pfp)}" alt="">`,
    obj: (m) => `<img class="obj" src="${tierIcon(m.tier)}" alt="">`,
    rank: (m) => rank(m.tier, "rank--lg"),
    card: (m) => `<div class="float-card float-card--tcard">${tradingCard(m.card)}</div>`,
    campaign: () => `<div class="float-card float-card--campaign">${campaign()}</div>`,
    board: (m) => `<div class="float-card">${board(m.from || 0)}</div>`,
    points: () => `<div class="float-card">${points()}</div>`,
    stats: () => `<div class="float-card">${stats()}</div>`,
    nav: () => `<div class="float-card">${navtile()}</div>`,
  };

  // "1 layer": one curved wall wrapping around the viewer (like the reference wall). This is the set of
  // pieces it can use (w = drawn width); packWall() picks 10 and arranges them close around the copy,
  // then onWall() finds each spot on the curve. Pieces near the edges turn towards you with the wall.
  const WALL = { r: 1500, d: 1000 }; // cylinder radius, and how far the middle of the wall is
  const FLAT = [
    { t: "pic", pfp: 1, x: -500, y: -300, w: 230 },
    { t: "campaign", x: -150, y: -370, w: 210 },
    { t: "card", card: "hype", x: 260, y: -360, w: 240 },
    // { t: "pic", pfp: 11, x: 545, y: -260, w: 190 }, // MadVincent666: add assets/pfp/pfp-11.png, then uncomment
    { t: "obj", tier: "gold", x: -305, y: -215, w: 62 },
    { t: "rank", tier: "bronze", x: 395, y: -190, w: 118 },
    { t: "points", x: -590, y: 40, w: 210 },
    { t: "pic", pfp: 7, x: 800, y: -110, w: 230 },
    { t: "pic", pfp: 6, x: 390, y: -40, w: 140 },
    { t: "pic", pfp: 8, x: 600, y: 100, w: 165 },
    { t: "card", card: "aadvark", x: -315, y: 205, w: 180 },
    { t: "pic", pfp: 10, x: -780, y: -190, w: 220 },
    { t: "card", card: "enes", x: -490, y: 345, w: 280 },
    { t: "pic", pfp: 9, x: -40, y: 375, w: 160 },
    { t: "obj", tier: "platinum", x: 215, y: 300, w: 56 },
    { t: "board", x: 500, y: 340, w: 250 },
  ];

  // "Layered": a deep field. Near = big, crisp, bleeding off the edges; far = small and hazy,
  // including a few pieces sitting right behind the copy.
  const FIELD = [
    // near
    { t: "pic", pfp: 1, x: -500, y: -330, w: 290, z: -300 },
    { t: "card", card: "enes", x: 385, y: 330, w: 420, z: -260 },
    { t: "pic", pfp: 9, x: -520, y: 330, w: 260, z: -380 },
    { t: "card", card: "hype", x: 530, y: -310, w: 300, z: -420 },
    // middle
    { t: "obj", tier: "platinum", x: 300, y: 300, w: 64, z: -500 },
    { t: "obj", tier: "gold", x: -140, y: -300, w: 72, z: -600 },
    { t: "rank", tier: "silver", x: -380, y: 235, w: 130, z: -650 },
    // { t: "pic", pfp: 11, x: 60, y: 400, w: 190, z: -700 }, // MadVincent666: add assets/pfp/pfp-11.png, then uncomment
    { t: "pic", pfp: 8, x: 655, y: 100, w: 175, z: -700 },
    { t: "campaign", x: -300, y: -400, w: 240, z: -800 },
    { t: "pic", pfp: 7, x: 220, y: -370, w: 170, z: -900 },
    { t: "board", x: -540, y: 60, w: 260, z: -950 },
    { t: "points", x: 515, y: -100, w: 260, z: -1000 },
    { t: "stats", x: -250, y: 380, w: 250, z: -1100 },
    { t: "card", card: "aadvark", x: -680, y: -120, w: 240, z: -1200 },
    { t: "obj", tier: "bronze", x: 420, y: -230, w: 56, z: -1300 },
    { t: "nav", x: 20, y: -470, w: 280, z: -1400 },
    // far, behind the copy
    { t: "obj", tier: "silver", x: -290, y: 120, w: 44, z: -1600 },
    { t: "pic", pfp: 6, x: 270, y: -220, w: 120, z: -1700 },
    { t: "card", card: "jrugs", x: 40, y: -170, w: 160, z: -1800 },
    { t: "pic", pfp: 2, x: -170, y: -50, w: 150, z: -2000 },
    { t: "pic", pfp: 10, x: 430, y: 190, w: 120, z: -2100 },
    { t: "points", x: -380, y: -220, w: 150, z: -2200 },
    { t: "campaign", x: 190, y: 40, w: 170, z: -2300 },
    { t: "board", from: 4, x: -40, y: 190, w: 170, z: -2400 },
  ];

  // ---------------------------------------------------------------- layouts
  const LAYOUTS = {
    wall:    { pivot: 380, look: { y: 6, x: 4 } },
    layered: { pivot: 700, look: { y: 7, x: 4.5 } },
  };
  const query = new URLSearchParams(location.search);
  // The page ships as Layered with no prototype controls. Add ?tune to the URL to get the tuning bar,
  // the grey / white toggle and the "1 layer" version back.
  const tuning = query.has("tune");
  let layout = tuning && query.get("layout") === "wall" ? "wall" : "layered";

  // ---------------------------------------------------------------- tuning (prototype)
  // Zoom: how close the camera sits once the intro has landed (a lens zoom on the whole scene).
  // Level: 0 is the hand-placed layout above; every other level reshuffles the same pieces from a seed.
  const ZOOM = { min: 1, max: 2, rest: 1.35 };
  const view = {
    zoom: clamp(Number(query.get("zoom")) || ZOOM.rest, ZOOM.min, ZOOM.max),
    level: clamp(Math.round(Number(query.get("level")) || 0), 0, 99),
    fade: clamp(Number(query.get("fade")) || 1.4, 0.4, 4), // s: how long each piece takes to fade in
  };

  // Natural height / width of each piece, so shuffled layouts know how much room things take
  const ASPECT = { pic: 1, obj: 1, rank: 0.37, card: 0.552, campaign: 0.747, board: 0.673, points: 0.609, stats: 0.273, nav: 0.318 };
  // Shuffles are laid out for this zoom, so a level always comes out the same whatever the zoom bar says
  const GEN = { zoom: 1.35, copy: { x: 395, y: 215 }, tries: 70, keep: 0.8 };
  // PFP tiles read too big next to the UI pieces: every version shows them at this share of their drawn size
  const PFP_SCALE = 0.7;

  function seeded(n) { // mulberry32
    let a = n >>> 0;
    return () => {
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  // Same pieces, new spots: biggest first, each one taking the free spot furthest from the others
  // (so they spread out instead of clumping), clear of the copy. In Layered, pieces at different
  // depths may tuck behind each other a little, and the far, hazy ones may sit behind the copy.
  function scatter(base, level, deep) {
    if (!level) return base;
    const r = seeded(level * 2654435761 + (deep ? 17 : 3));
    const fx = DESIGN.w / 2 / GEN.zoom, fy = DESIGN.h / 2 / GEN.zoom;
    const copy = { x: 0, y: 0, w: (2 * GEN.copy.x) / GEN.zoom, h: (2 * GEN.copy.y) / GEN.zoom };
    const area = (m) => m.w * m.h;
    const overlap = (a, b, gap) =>
      Math.max(0, Math.min(a.x + a.w / 2, b.x + b.w / 2) - Math.max(a.x - a.w / 2, b.x - b.w / 2) + gap) *
      Math.max(0, Math.min(a.y + a.h / 2, b.y + b.h / 2) - Math.max(a.y - a.h / 2, b.y - b.h / 2) + gap);

    // Fewer pieces than the hand-placed layout really shows (it lets a lot of them hang off the edges,
    // so count only the ones at least half on screen), picked at random from the same set.
    const onScreen = (m) => {
      const h = m.w * (ASPECT[m.t] || 1);
      const ix = Math.max(0, Math.min(m.x + m.w / 2, fx) - Math.max(m.x - m.w / 2, -fx));
      const iy = Math.max(0, Math.min(m.y + h / 2, fy) - Math.max(m.y - h / 2, -fy));
      return (ix * iy) / (m.w * h);
    };
    const shown = Math.round(base.filter((m) => onScreen(m) >= 0.5).length * GEN.keep);
    const pool = base.map((m) => ({ m, k: r() })).sort((a, b) => a.k - b.k).slice(0, shown).map((p) => p.m);

    const items = pool.map((m) => {
      const w = m.w * (0.75 + r() * 0.3);
      const z = deep ? clamp(m.z + (r() - 0.5) * 360, -2500, -240) : m.z;
      return { ...m, w, h: w * (ASPECT[m.t] || 1), z };
    });

    const placed = [];
    for (const m of [...items].sort((a, b) => area(b) - area(a))) {
      const behind = deep && m.z < -1500;
      let best = null, bestPen = Infinity, bestRoom = -Infinity;
      for (let k = 0; k < GEN.tries; k++) {
        const c = { x: (r() * 2 - 1) * (fx - 0.12 * m.w), y: (r() * 2 - 1) * (fy - 0.12 * m.h), w: m.w, h: m.h };
        let pen = behind ? 0 : overlap(c, copy, 24);
        let room = Infinity;
        for (const p of placed) {
          const same = !deep || Math.abs(p.z - m.z) < 550;
          const o = overlap(c, p, same ? 28 : 0);
          pen += same ? o : Math.max(0, o - 0.3 * Math.min(area(c), area(p)));
          room = Math.min(room, Math.hypot(c.x - p.x, c.y - p.y) - (Math.max(c.w, c.h) + Math.max(p.w, p.h)) / 4);
        }
        if (pen < bestPen - 1 || (Math.abs(pen - bestPen) <= 1 && room > bestRoom)) { best = c; bestPen = pen; bestRoom = room; }
      }
      // nowhere clean left: leave it out rather than pile it on (keeps the wall sparse)
      if (bestPen > area(m) * (deep ? 0.25 : 0.06)) continue;
      placed.push({ ...m, x: Math.round(best.x), y: Math.round(best.y), w: Math.round(m.w) });
    }
    return placed;
  }

  // "1 layer": smaller pieces packed in close around the copy, all fully on screen and never touching.
  // The gap is wide enough that their idle float can't make two of them meet. Biggest first, each one
  // takes a free spot near the middle (with some randomness, so it reads scattered, not as a neat ring).
  // Level 0 is a picked seed; every other level is a fresh pack of the same pieces.
  const PACK = { count: 10, size: [0.62, 0.78], gap: 34, edge: 24, tries: 300, seed0: 0 };

  function packWall(base, level) {
    const r = seeded((level || PACK.seed0) * 2654435761 + 3);
    const Z = GEN.zoom;
    const fx = DESIGN.w / 2 / Z, fy = DESIGN.h / 2 / Z;
    const keepOut = [{ x: 0, y: 0, w: (2 * GEN.copy.x) / Z, h: (2 * GEN.copy.y) / Z }]; // the copy + buttons
    const area = (m) => m.w * m.h;
    const hits = (a, b, gap) =>
      Math.abs(a.x - b.x) < (a.w + b.w) / 2 + gap && Math.abs(a.y - b.y) < (a.h + b.h) / 2 + gap;

    const pool = base.map((m) => ({ m, k: r() })).sort((a, b) => a.k - b.k).slice(0, PACK.count).map((p) => p.m);
    const items = pool.map((m) => {
      const w = m.w * (PACK.size[0] + r() * (PACK.size[1] - PACK.size[0]));
      return { ...m, w, h: w * (ASPECT[m.t] || 1) };
    });

    const placed = [];
    for (const m of [...items].sort((a, b) => area(b) - area(a))) {
      let best = null, bestScore = Infinity;
      for (let k = 0; k < PACK.tries; k++) {
        const c = {
          x: (r() * 2 - 1) * (fx - m.w / 2 - PACK.edge),
          y: (r() * 2 - 1) * (fy - m.h / 2 - PACK.edge),
          w: m.w, h: m.h,
        };
        if (keepOut.some((o) => hits(c, o, PACK.gap)) || placed.some((p) => hits(c, p, PACK.gap))) continue;
        const score = Math.hypot(c.x / fx, c.y / fy) + r() * 0.35;
        if (score < bestScore) { best = c; bestScore = score; }
      }
      if (best) placed.push({ ...m, x: Math.round(best.x), y: Math.round(best.y), w: Math.round(m.w) });
    }
    return placed;
  }

  // ---------------------------------------------------------------- dom
  const root = document.getElementById("onboarding");
  const sceneEl = document.getElementById("scene");
  const worldEl = sceneEl.closest("[data-world]");
  const hero = document.getElementById("hero");
  const startBtn = document.getElementById("start");
  const switchBtns = [...document.querySelectorAll("[data-layout]")];

  let W = 0, H = 0, s = 1, kx = 1, ky = 1, portrait = false, copyHalf = 170, copyHalfW = 350;

  const rand = (a, b) => a + Math.random() * (b - a);
  const depthScale = (z) => PERSPECTIVE / (PERSPECTIVE - z); // on-screen scale of something at depth z

  // Responsive: positions stretch with the screen (kx, ky), piece sizes follow the smaller side (s).
  // On tall screens (phones, portrait tablets) the copy fills the middle, so placeIn() moves the near and
  // middle pieces into the space above and below it; copyHalf is the copy block's real half-height.
  const copyEls = [document.querySelector(".hero__copy"), document.querySelector(".hero__actions")];
  function measure() {
    W = window.innerWidth;
    H = window.innerHeight;
    portrait = W / H < 0.9;
    kx = W / DESIGN.w;
    ky = H / DESIGN.h;
    s = clamp(Math.min((W / DESIGN.w) * 1.25, ky), 0.36, 1.35);
    const a = copyEls[0].getBoundingClientRect(), b = copyEls[1].getBoundingClientRect();
    copyHalf = b.bottom > a.top ? (b.bottom - a.top) / 2 : 170;
    copyHalfW = Math.max(a.width, b.width) / 2 || 350;
    document.documentElement.style.setProperty("--persp", `${PERSPECTIVE * s}px`);
  }

  // Where a piece lands on screen at rest (px from the centre, before the zoom). On tall screens the near
  // and middle pieces keep their order from top to bottom but are spread over the bands above and below
  // the copy; far, hazy pieces stay where they are (they may sit behind the copy).
  //
  // Far pieces sitting right behind the copy get nudged outwards (away from the centre) until most of
  // each one peeks out from behind the text; `behind` is how much of it is still under the copy, and
  // those pieces get extra blur (fit) so nothing sharp fights with the headline.
  const BEHIND = { far: -1500, maxCover: 0.4 };
  function placeIn(m) {
    let sx = m.x * kx, sy = m.y * ky;
    const w = m.w * s, h = m.w * (ASPECT[m.t] || 1) * s;
    if (portrait && m.z > BEHIND.far) {
      const half = H / 2 / GEN.zoom;
      const band = copyHalf / GEN.zoom + h / 2 + 14;
      const t = clamp(Math.abs(m.y) / (DESIGN.h / 2), 0, 1.2);
      sy = (m.y < 0 ? -1 : 1) * (band + t * Math.max(0, half - band));
    }
    const cw = copyHalfW / GEN.zoom, ch = copyHalf / GEN.zoom;
    const cover = (x, y) =>
      (Math.max(0, Math.min(x + w / 2, cw) - Math.max(x - w / 2, -cw)) *
       Math.max(0, Math.min(y + h / 2, ch) - Math.max(y - h / 2, -ch))) / (w * h);
    let behind = cover(sx, sy);
    if (m.z <= BEHIND.far && behind > BEHIND.maxCover) {
      if (Math.hypot(sx, sy) < 1) sy = m.y < 0 ? -1 : 1;
      for (let i = 0; i < 40 && behind > BEHIND.maxCover; i++) {
        sx *= 1.05; sy *= 1.05;
        behind = cover(sx, sy);
      }
    }
    return { sx, sy, behind };
  }

  // Idle float: straight up and down only (no rotation, stays on its plane)
  function bobVars() {
    const dur = rand(7, 12);
    return `--bob-dur:${dur.toFixed(2)}s;--bob-delay:${(-rand(0, dur)).toFixed(2)}s;--bob-y:${rand(-14, -6).toFixed(1)}px;`;
  }

  // Layered: place something so that at rest it lands at (x, y) design px on screen, at depth z
  function inField(m) {
    const f = depthScale(m.z) * s;
    const { sx, sy, behind } = placeIn(m);
    return { ...m, wx: sx / f, wy: sy / f, ry: 0, behind };
  }

  // 1 layer: find the spot on the curved wall that lands at (x, y) on screen. The wall is a cylinder
  // around the viewer, so the further out a piece sits, the closer it comes and the more it turns in.
  function onWall(m) {
    const R = WALL.r * Math.max(1, (W / H) / (DESIGN.w / DESIGN.h));
    const at = (th) => {
      const z = -WALL.d + R * (1 - Math.cos(th));
      const x = R * Math.sin(th);
      return { th, z, x, sx: x * depthScale(z) * s };
    };
    const target = m.x * kx;
    let lo = -1.05, hi = 1.05, p = at(0);
    for (let i = 0; i < 40; i++) { // screen x only grows with the angle here, so bisect
      const mid = (lo + hi) / 2;
      p = at(mid);
      if (p.sx < target) lo = mid; else hi = mid;
    }
    const f = depthScale(p.z) * s;
    return { ...m, wx: p.x, wy: (m.y * ky) / f, z: p.z, ry: (-p.th * 180) / Math.PI, flat: true };
  }

  // Depth haze: the further back, the more it melts into the background
  function depthLook(z) {
    const o = clamp(1 - (-z - 500) / 2600, 0.42, 1);
    return `--o:${o.toFixed(2)};`;
  }

  // Depth of field, like a real lens focused on the middle of the field. A piece's blur is its circle
  // of confusion, which grows with |1 - focus distance / its distance|: pieces between the camera and
  // the focus go soft fast, pieces behind it soften slowly and level off. There's a small band around
  // the focus that stays sharp, as with a real lens. Measured on screen (design px), so a big near card
  // and a small far tile with the same blur look equally out of focus.
  const DOF = { focus: -900, sharp: 0.1, strength: 9, max: 4, behind: 3 }; // behind: extra px under the copy
  function dofBlur(z) {
    const dist = PERSPECTIVE - z, focus = PERSPECTIVE - DOF.focus;
    return clamp((Math.abs(1 - focus / dist) - DOF.sharp) * DOF.strength, 0, DOF.max);
  }

  function node(html, { wx, wy, z, ry, w, flat, delay, behind = 0 }) {
    const turn = ry ? ` rotateY(${ry.toFixed(2)}deg)` : "";
    const look = flat ? "--o:1;" : depthLook(z); // the wall is one surface: no depth haze / focus across it
    return `<div class="node" style="transform:translate3d(${wx.toFixed(1)}px,${wy.toFixed(1)}px,${z.toFixed(1)}px)${turn}">` +
      `<div class="bob" style="${bobVars()}"><div class="face"${flat ? "" : " data-dof"}${behind > 0.02 ? ` data-behind="${behind.toFixed(2)}"` : ""} data-w="${w}" data-z="${z.toFixed(1)}" style="--d:${delay.toFixed(2)}s;${look}">${html}</div></div></div>`;
  }

  // Scale every face so it looks exactly w px wide at its depth (re-run once fonts are in), and set its
  // depth-of-field blur. The blur is drawn before the face is scaled into place, so it's divided by that
  // scale (on-screen width / natural width) to come out at the intended size on screen.
  function fit() {
    root.classList.add("is-measuring");
    for (const f of sceneEl.querySelectorAll(".face")) {
      const ow = f.offsetWidth || 1;
      const w = Number(f.dataset.w), z = Number(f.dataset.z);
      f.style.setProperty("--sc", (w / (ow * depthScale(z))).toFixed(4));
      if (f.hasAttribute("data-dof")) {
        const px = dofBlur(z) + (f.hasAttribute("data-behind") ? DOF.behind : 0);
        const local = (px * ow) / (w * view.zoom);
        if (local > 0.05) f.style.setProperty("--filter", `blur(${local.toFixed(2)}px)`);
        else f.style.removeProperty("--filter");
      }
    }
    void sceneEl.offsetWidth;
    root.classList.remove("is-measuring");
  }

  function buildScene() {
    const deep = layout === "layered";
    const base = (deep ? FIELD : FLAT).map((m) => (m.t === "pic" ? { ...m, w: Math.round(m.w * PFP_SCALE) } : m));
    const list = deep ? scatter(base, view.level, true).map(inField) : packWall(base, view.level).map(onWall);
    const items = list;
    // reveal order: the deep field assembles back to front, the wall blooms out from the centre
    const key = layout === "wall" ? (m) => Math.hypot(m.x, m.y) : (m) => m.z;
    const order = [...items].sort((a, b) => key(a) - key(b));
    sceneEl.innerHTML = items.map((m) => node(ITEM[m.t](m), { ...m, delay: 0.05 + order.indexOf(m) * view.fade * 0.02 })).join("");
    fit();
  }

  sceneEl.addEventListener("error", (e) => {
    const img = e.target;
    if (img.tagName !== "IMG") return;
    if (img.classList.contains("pic")) img.closest(".node")?.remove();
    else img.style.visibility = "hidden";
  }, true);

  function build() {
    measure();
    root.classList.toggle("layout-wall", layout === "wall");
    root.classList.toggle("layout-layered", layout === "layered");
    switchBtns.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.layout === layout)));
    buildScene();
  }

  // ---------------------------------------------------------------- camera
  // Intro: starts only a little further out and pushes in, like a scroll forward: a short dolly
  // (`from` px back, so near things grow faster than far ones) plus the lens zooming from
  // `zoomFrom` × to the resting zoom. It lands exactly on the layout as drawn, at view.zoom.
  const INTRO = { ms: 2600, from: 200, zoomFrom: 0.88, pitch: 3 };
  const cam = {
    x: 0, y: 0, z: 0,          // smoothed camera (look x/y, dolly z)
    tx: 0, ty: 0, tz: 0,       // where it wants to be (pointer / idle drift, Start)
    pivot: LAYOUTS[layout].pivot,
    lastInput: -1e9,
    introStart: null,
  };
  let paused = reducedMotion;
  let leaving = false;
  let last = 0;
  const lookScale = reducedMotion ? 0.35 : 1;
  const LOOK_LAG = 0.035; // one overall, soft delay on the look-around

  const ease = (k, dt) => 1 - Math.pow(1 - k, dt / 16.67); // frame-rate independent lerp factor
  const easeOutQuart = (t) => 1 - Math.pow(1 - t, 4);

  function render(now) {
    const dt = last ? Math.min(now - last, 64) : 16.67;
    last = now;

    let tx = cam.tx, ty = cam.ty;
    if (!paused && now - cam.lastInput > 2600) {
      // idle: slow, wandering look-around so the scene never feels frozen
      tx = Math.sin(now / 5200) * 0.42;
      ty = Math.cos(now / 6900) * 0.28;
    } else if (paused && now - cam.lastInput > 2600) {
      tx = 0; ty = 0;
    }

    const L = LAYOUTS[layout];
    const k = ease(LOOK_LAG, dt);
    cam.x += (tx - cam.x) * k;
    cam.y += (ty - cam.y) * k;
    cam.z += (cam.tz - cam.z) * ease(leaving ? 0.06 : 0.04, dt);
    cam.pivot += (L.pivot - cam.pivot) * ease(0.05, dt);

    // intro fly-in (held far back until the pieces are revealed)
    const p = reducedMotion ? 1 : cam.introStart === null ? 0 : clamp((now - cam.introStart) / INTRO.ms, 0, 1);
    const e = easeOutQuart(p);
    const introZ = -INTRO.from * (1 - e);
    const pitch = INTRO.pitch * (1 - e);
    const zoom = view.zoom * (INTRO.zoomFrom + (1 - INTRO.zoomFrom) * e);

    const ry = cam.x * L.look.y * lookScale;
    const rx = -cam.y * L.look.x * lookScale + pitch;
    // the leading scale3d(zoom, zoom, 1) is applied last, in front of the lens: a pure zoom of the picture
    worldEl.style.transform =
      `scale3d(${zoom.toFixed(4)},${zoom.toFixed(4)},1) translate3d(${(-cam.x * PAN.x * s).toFixed(2)}px,${(-cam.y * PAN.y * s).toFixed(2)}px,${((cam.z + introZ) * s).toFixed(2)}px) ` +
      `translateZ(${(-cam.pivot * s).toFixed(1)}px) rotateX(${rx.toFixed(3)}deg) rotateY(${ry.toFixed(3)}deg) translateZ(${(cam.pivot * s).toFixed(1)}px) ` +
      `scale3d(${s},${s},${s})`;

    // the copy rides along a touch, so it feels part of the space
    hero.style.translate = `${(-cam.x * 4).toFixed(2)}px ${(-cam.y * 3).toFixed(2)}px`;
  }

  function tick(now) {
    render(now);
    requestAnimationFrame(tick);
  }

  // ---------------------------------------------------------------- input
  root.addEventListener("pointermove", (e) => {
    cam.tx = (e.clientX / window.innerWidth - 0.5) * 2;
    cam.ty = (e.clientY / window.innerHeight - 0.5) * 2;
    cam.lastInput = performance.now();
  });
  root.addEventListener("pointerleave", () => { cam.tx = 0; cam.ty = 0; });

  // Clear the scene quickly, optionally change something, then play the intro again
  let switching = false;
  function replay(change) {
    if (switching || leaving) return;
    switching = true;
    root.classList.add("is-switching");
    root.classList.remove("is-ready");
    setTimeout(() => {
      if (change) change();
      cam.tz = 0;
      cam.introStart = null;
      build();
      root.classList.remove("is-switching");
      requestAnimationFrame(() => requestAnimationFrame(() => {
        root.classList.add("is-ready");
        cam.introStart = performance.now();
        switching = false;
      }));
    }, 380);
  }

  // Prototype: flip between the two directions, keeping the choice in the URL (?layout=wall|layered)
  switchBtns.forEach((btn) => btn.addEventListener("click", () => {
    const next = btn.dataset.layout;
    if (next === layout || switching || leaving) return;
    const url = new URL(location.href);
    url.searchParams.set("layout", next);
    history.replaceState(null, "", url);
    replay(() => { layout = next; });
  }));

  // Prototype tuning bar: every value lives in the URL (?level=23&zoom=1.5&fade=2), so a link reproduces a pick
  const levelIn = document.getElementById("tune-level");
  const zoomIn = document.getElementById("tune-zoom");
  const fadeIn = document.getElementById("tune-fade");
  const levelOut = document.getElementById("tune-level-val");
  const zoomOut = document.getElementById("tune-zoom-val");
  const fadeOut = document.getElementById("tune-fade-val");
  zoomIn.min = ZOOM.min; zoomIn.max = ZOOM.max;

  function paintTuner() {
    levelIn.value = view.level;
    zoomIn.value = view.zoom;
    fadeIn.value = view.fade;
    levelOut.textContent = view.level ? `Level ${view.level}` : "Level 0 · default";
    zoomOut.textContent = `${view.zoom.toFixed(2)}×`;
    fadeOut.textContent = `${view.fade.toFixed(1)}s`;
    for (const el of [levelIn, zoomIn, fadeIn]) {
      el.style.setProperty("--p", `${((el.value - el.min) / (el.max - el.min)) * 100}%`);
    }
    // fade-in: opacity over `fade`, the drift forward a bit longer so it settles softly
    root.style.setProperty("--fade", `${view.fade}s`);
    root.style.setProperty("--fade-move", `${(view.fade * 1.6).toFixed(2)}s`);
  }
  function keepInUrl() {
    const url = new URL(location.href);
    url.searchParams.set("level", String(view.level));
    url.searchParams.set("zoom", view.zoom.toFixed(2));
    url.searchParams.set("fade", view.fade.toFixed(1));
    history.replaceState(null, "", url);
  }
  levelIn.addEventListener("input", () => {
    view.level = Number(levelIn.value);
    paintTuner();
    keepInUrl();
    root.classList.add("is-instant");
    buildScene();
    requestAnimationFrame(() => requestAnimationFrame(() => root.classList.remove("is-instant")));
  });
  zoomIn.addEventListener("input", () => {
    view.zoom = Number(zoomIn.value);
    paintTuner();
    keepInUrl();
  });
  fadeIn.addEventListener("input", () => {
    view.fade = Number(fadeIn.value);
    paintTuner();
    keepInUrl();
  });
  fadeIn.addEventListener("change", () => replay()); // let go → watch the intro at the new speed
  document.getElementById("tune-replay").addEventListener("click", () => replay());
  paintTuner();

  // Background: white (default) or the grey from Figma (?bg=grey)
  const bgBtns = [...document.querySelectorAll("[data-bg]")].filter((el) => el.tagName === "BUTTON");
  function setBg(bg) {
    if (bg === "grey") document.documentElement.dataset.bg = "grey";
    else delete document.documentElement.dataset.bg;
    bgBtns.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.bg === bg)));
  }
  bgBtns.forEach((btn) => btn.addEventListener("click", () => {
    setBg(btn.dataset.bg);
    const url = new URL(location.href);
    if (btn.dataset.bg === "grey") url.searchParams.set("bg", "grey"); else url.searchParams.delete("bg");
    history.replaceState(null, "", url);
  }));
  setBg(query.get("bg") === "grey" ? "grey" : "white");

  // Start → dive through the scene. Hook for step 2: listen for "volume:onboarding-start".
  startBtn.addEventListener("click", () => {
    if (leaving) return;
    leaving = true;
    root.classList.add("is-leaving");
    cam.tz = DIVE.leave;
    root.dispatchEvent(new CustomEvent("volume:onboarding-start", { bubbles: true }));
    // Prototype only: come back so the screen can be replayed until step 2 exists.
    setTimeout(() => {
      leaving = false;
      cam.tz = 0;
      root.classList.remove("is-leaving");
    }, 2200);
  });

  let resizeTimer = 0;
  window.addEventListener("resize", () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(build, 150);
  });

  // ---------------------------------------------------------------- boot
  root.classList.toggle("is-tuning", tuning);
  root.classList.toggle("is-scene-only", query.has("scene")); // ?scene: just the background, no copy or buttons
  build();
  root.classList.toggle("is-paused", paused); // reduced motion (OS setting): no float, no idle drift
  requestAnimationFrame(tick);

  const reveal = () => {
    build(); // again now the fonts are in, so the copy's real height is used
    requestAnimationFrame(() => requestAnimationFrame(() => {
      root.classList.add("is-ready");
      cam.introStart = performance.now();
    }));
  };
  Promise.race([document.fonts ? document.fonts.ready : Promise.resolve(), new Promise((r) => setTimeout(r, 1200))]).then(reveal);
})();
