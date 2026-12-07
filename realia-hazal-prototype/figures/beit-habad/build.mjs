// בית הבד: שחזור לימודי להמחשת משנה בבא בתרא ד, ה (בבא בתרא סז ע״ב).
// בנוי עם הסקיל Anatomy (https://github.com/wheresryan22/anatomy, MIT).
// הרצה:  node build.mjs [--audit]   ->  beit-habad.html (ערכת נושא בהירה)
// ברירת המחדל לספריית הסקיל: ~/.claude/skills/anatomy ; אפשר לשנות עם ANATOMY_SKILL.
import { writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const SKILL = process.env.ANATOMY_SKILL ?? join(homedir(), ".claude", "skills", "anatomy");
const load = (file) => import(pathToFileURL(join(SKILL, file)).href);
const k = await load("kit/iso-kit.mjs");
const G = await load("kit/lathe.mjs");
const A = await load("kit/audit.mjs");
const { kitScript } = await load("scripts/inline-kit.mjs");

const HERE = dirname(fileURLToPath(import.meta.url));
const WIDTH = 760;
const HEIGHT = 380;

// ---------- העולם: x ו-y על הרצפה, z למעלה ----------
const FLOOR = { x: -170, y: -72, w: 348, d: 144, r: 10 };
const FLOOR_H = 10;

const MILL = [-100, 0]; // מרכז הים
const MILL_BED_R = 58;
const MILL_BED_H = 5;
const SEA_IN = 46;
const SEA_H = 12;
const STONE_R = 22;
const STONE_T = 10;
const STONE_AT = 25; // המרחק מציר הטחנה עד פני הממל
const AXLE_Z = MILL_BED_H + STONE_R;

const VAT = { x: 66, y: -46, w: 80, d: 92, r: 14 };
const VAT_H = 6;
const PRESS = [106, 0];
const PRESS_BED_R = 34;
const BED_H = 6;
const BASKET_R = 26;
const BASKET_H = 7;
const BASKETS = 4;
const STACK_Z = VAT_H + BED_H;
const BASKETS_TOP = STACK_Z + BASKETS * BASKET_H;
const PLANK_H = 5;
const BEAM = { x: 24, y: -6, w: 132, d: 12, r: 2.5 };
const BEAM_Z = BASKETS_TOP + 2 * PLANK_H;
const BEAM_H = 12;
const POST_X = 148;
const POST_W = 8;
const POST_H = 96;
const WEIGHT = [34, 0];
const WEIGHT_R = 11;
const WEIGHT_H = 24;
const WEIGHT_Z = 18;

const P = k.fitProjection(
  [
    ...k.boxCorners(FLOOR, -FLOOR_H, 0),
    [POST_X + POST_W / 2, 0, POST_H + 8],
    [MILL[0], MILL[1], 62],
    [WEIGHT[0], 0, BEAM_Z + BEAM_H + 6],
  ],
  WIDTH,
  HEIGHT,
  { pad: 18, azimuth: 42 },
);

const at = (point) => k.iso(point, P);
const S = (paths, style) => k.solidSvg(paths, style);
const L = (d, style) => k.lineSvg(d, style);
const D = (points, style) => k.dotsSvg(points, style);
const frameZ = (x, y, z) => G.frameOf([x, y, z], [0, 0, 1], [1, 0, 0], [0, 1, 0]);
const frameX = (x, y, z) => G.frameOf([x, y, z], [1, 0, 0], [0, 1, 0], [0, 0, 1]);

const R = A.recorder(P);
const record = R.solid;
function put(name, ref, svg, shapes, { bias = 0, part = "" } = {}) {
  return R.put({ name, at: ref, bias, svg, shapes, piece: "press", attrs: part ? ` data-part="${part}"` : "" });
}

// קופסה מעוגלת: מצייר ורושם
function slab(name, plan, z, h, tone, { part = "", bevel = 0.5, steps = 4, lines = "", bias = 0 } = {}) {
  const svg = S(k.slabOf(plan, z, h, P, steps, bevel), { tone }) + lines;
  put(name, [plan.x + plan.w / 2, plan.y + plan.d / 2, z + h / 2], svg, [record(A.slab(plan, z, h, { name }, steps))], { part, bias });
}
function cyl(name, cx, cy, r, z, h, tone, { part = "", bevel = 0.5, steps = 40, lines = "", bias = 0 } = {}) {
  const svg = S(k.cylinder(cx, cy, r, z, h, P, steps, bevel), { tone }) + lines;
  put(name, [cx, cy, z + h / 2], svg, [record(A.cylinder(cx, cy, r, z, h, { name }))], { part, bias });
}
const sector = (cx, cy, r0, r1, a0, a1, n = 20) => {
  const out = [];
  for (let i = 0; i <= n; i++) out.push([cx + r1 * Math.cos(a0 + ((a1 - a0) * i) / n), cy + r1 * Math.sin(a0 + ((a1 - a0) * i) / n)]);
  for (let i = n; i >= 0; i--) out.push([cx + r0 * Math.cos(a0 + ((a1 - a0) * i) / n), cy + r0 * Math.sin(a0 + ((a1 - a0) * i) / n)]);
  return out;
};

// ---------- הרצפה ----------
{
  const lines = [-100, 0, 90].map((x) => L(k.lineOnTop([x, FLOOR.y], [x, FLOOR.y + FLOOR.d], 0, P), { tone: "faint" })).join("")
    + [-24].map((y) => L(k.lineOnTop([FLOOR.x, y], [FLOOR.x + FLOOR.w, y], 0, P), { tone: "faint" })).join("");
  const screws = k.corners(FLOOR, 12);
  const svg = `<path class="iso-halo" d="${k.haloOf(FLOOR, -FLOOR_H, FLOOR_H, P)}"/>`
    + S(k.slabOf(FLOOR, -FLOOR_H, FLOOR_H, P, 8, 1.2), { tone: "lo" })
    + lines
    + L(k.planOutline(k.insetPlan(FLOOR, 5), 0, P), { tone: "lo" })
    + D(screws.map(([x, y]) => at([x, y, 0])), { size: 0.5 });
  put("stand.floor", [FLOOR.x + FLOOR.w / 2, FLOOR.y + FLOOR.d / 2, -FLOOR_H / 2], svg, [record(A.slab(FLOOR, -FLOOR_H, FLOOR_H, { name: "stand.floor", ground: true }))], { bias: -50 });
}

// ---------- הטחנה: הים והממל ----------
{
  const [cx, cy] = MILL;
  const [vx, vy] = k.towardViewer(P);
  const va = Math.atan2(vy, vx);
  cyl("mill.bed", cx, cy, MILL_BED_R, 0, MILL_BED_H, "hi", { part: "sea", bevel: 0.8, steps: 64, lines: L(k.ring(cx, cy, SEA_IN - 3, MILL_BED_H, P, 64), { tone: "faint" }) });
  // הדופן עוטפת את הממל והזיתים, ולכן נחתכת לחצי אחורי וחצי קדמי
  const far = sector(cx, cy, SEA_IN, MILL_BED_R, va + Math.PI / 2, va + (3 * Math.PI) / 2);
  const near = sector(cx, cy, SEA_IN, MILL_BED_R, va - Math.PI / 2, va + Math.PI / 2);
  for (const [name, ring] of [["mill.wall.far", far], ["mill.wall.near", near]]) {
    const svg = S(k.extrude(ring, MILL_BED_H, SEA_H, P, { convex: false, bevel: 0.6 }), { tone: "hi" });
    put(name, [cx + (name.endsWith("far") ? -1 : 1) * 40 * vx, cy + (name.endsWith("far") ? -1 : 1) * 40 * vy, MILL_BED_H + SEA_H / 2], svg, [record(A.extruded(ring, MILL_BED_H, SEA_H, { name }))], { part: "sea" });
  }
  // הזיתים בים: מחוץ למסלול הממל
  for (let i = 0; i < 9; i++) {
    const a = (50 + i * 32.5) * (Math.PI / 180);
    const o = [cx + 39 * Math.cos(a), cy + 39 * Math.sin(a), MILL_BED_H + 2.6];
    put(`mill.olive${i}`, o, S(G.sphereOf(o, 2.6, P), { tone: "mid" }), [record(A.ball(o, 2.6, { name: `mill.olive${i}` }))]);
  }
  // העמוד והציר
  cyl("mill.post", cx, cy, 6, MILL_BED_H, 48, "mid", { bevel: 0.6, steps: 28 });
  cyl("mill.cap", cx, cy, 8, MILL_BED_H + 48, 3, "mid", { steps: 28 });
  const poleY = -2.5;
  slab("mill.pole", { x: cx + 6, y: poleY, w: STONE_AT - 6, d: 5, r: 1 }, AXLE_Z - 2.5, 5, "mid", { steps: 3, bevel: 0.3 });
  slab("mill.stub", { x: cx + STONE_AT + STONE_T, y: poleY, w: 12, d: 5, r: 1 }, AXLE_Z - 2.5, 5, "mid", { steps: 3, bevel: 0.3 });
  slab("mill.handle", { x: cx + STONE_AT + STONE_T + 12, y: -18, w: 5, d: 36, r: 1.2 }, AXLE_Z - 2.5, 5, "mid", { steps: 3, bevel: 0.3 });
  // הממל: אבן על שפתה, הציר לאורך x
  const F = frameX(cx + STONE_AT, cy, AXLE_Z);
  const face = STONE_T;
  const stoneLines = L(G.circleOf(F, face, 14, P, 56), { tone: "lo" })
    + L(G.circleOf(F, face, 5, P, 24), { tone: "mid" })
    + L(G.spokesOf(F, face, 5, STONE_R, 10, P, { phase: 0.1 }), { tone: "lo" });
  const stone = S(G.disc(0, STONE_T, STONE_R, F, P, { bevel: 0.8 }), { tone: "hi" }) + stoneLines;
  put("mill.stone", [cx + STONE_AT + STONE_T / 2, cy, AXLE_Z], stone, [record(A.disc(F, 0, STONE_T, STONE_R, { name: "mill.stone" }))], { part: "mamal" });
}

// ---------- הבד: הקורה, הבתולות והגלגל ----------
{
  const [px, py] = PRESS;
  slab("press.vat", VAT, 0, VAT_H, "lo", { steps: 8, bevel: 0.8, lines: L(k.planOutline(k.insetPlan(VAT, 4), VAT_H, P, 8), { tone: "faint" }) });
  cyl("press.bed", px, py, PRESS_BED_R, VAT_H, BED_H, "mid", { bevel: 0.7, steps: 56, lines: L(k.ring(px, py, PRESS_BED_R - 4, VAT_H + BED_H, P, 56), { tone: "faint" }) });
  for (let i = 0; i < BASKETS; i++) {
    const z = STACK_Z + i * BASKET_H;
    const lines = L(k.knurl(px, py, BASKET_R, z, z + BASKET_H, 44, P, 0.2), { tone: "lo" })
      + L(k.ring(px, py, BASKET_R - 4, z + BASKET_H, P, 40), { tone: "faint" });
    cyl(`press.basket${i}`, px, py, BASKET_R, z, BASKET_H, "hi", { bevel: 0.6, steps: 48, lines });
  }
  // העכירין: נסרים כבדים, בשני כיוונים
  slab("press.plank0", { x: px - 30, y: -6, w: 60, d: 12, r: 1 }, BASKETS_TOP, PLANK_H, "mid", { part: "akhirin", steps: 3, bevel: 0.4 });
  slab("press.plank1", { x: px - 6, y: -24, w: 12, d: 48, r: 1 }, BASKETS_TOP + PLANK_H, PLANK_H, "mid", { part: "akhirin", steps: 3, bevel: 0.4 });
  // הקורה
  const beamTop = BEAM_Z + BEAM_H;
  const beamLines = [40, 62, 84].map((x) => L(k.lineOnTop([x, BEAM.y], [x, BEAM.y + BEAM.d], beamTop, P), { tone: "faint" })).join("");
  slab("press.beam", BEAM, BEAM_Z, BEAM_H, "mid", { part: "kora", steps: 3, bevel: 0.6, lines: beamLines });
  // הבתולות: שני כלונסות של ארז, והקורה עוברת ביניהם
  for (const y of [-16, 8]) {
    const lines = L(k.lineOnTop([POST_X, y], [POST_X + POST_W, y], 64, P), { tone: "faint" });
    slab(`press.post${y < 0 ? "A" : "B"}`, { x: POST_X, y, w: POST_W, d: 8, r: 1 }, 0, POST_H, "mid", { part: "betulot", steps: 3, bevel: 0.5, lines: y < 0 ? "" : lines });
  }
  slab("press.lintel", { x: POST_X, y: -16, w: POST_W, d: 32, r: 1.2 }, POST_H, 6, "mid", { steps: 3, bevel: 0.6 });
  for (const y of [-8, 6]) slab(`press.wedge${y < 0 ? "A" : "B"}`, { x: POST_X, y, w: POST_W, d: 2, r: 0.4 }, BEAM_Z, BEAM_H, "lo", { steps: 2, bevel: 0 });
  // הגלגל: אבן משקל בקצה הקורה, תלויה ברצועות
  const [wx, wy] = WEIGHT;
  cyl("press.weight", wx, wy, WEIGHT_R, WEIGHT_Z, WEIGHT_H, "hi", { part: "galgal", bevel: 0.8, steps: 40, lines: L(k.knurl(wx, wy, WEIGHT_R, WEIGHT_Z, WEIGHT_Z + WEIGHT_H, 40, P, 0.2), { tone: "lo" }) });
  const strapTop = BEAM_Z + BEAM_H + 3;
  slab("press.strapA", { x: wx - 2, y: -WEIGHT_R - 1.6, w: 4, d: 1.6, r: 0.4 }, WEIGHT_Z - 3, strapTop - WEIGHT_Z + 3, "lo", { part: "galgal", steps: 2, bevel: 0 });
  slab("press.strapB", { x: wx - 2, y: WEIGHT_R, w: 4, d: 1.6, r: 0.4 }, WEIGHT_Z - 3, strapTop - WEIGHT_Z + 3, "lo", { part: "galgal", steps: 2, bevel: 0 });
  slab("press.cradle", { x: wx - 4, y: -WEIGHT_R, w: 8, d: 2 * WEIGHT_R, r: 1 }, WEIGHT_Z - 3, 3, "mid", { part: "galgal", steps: 3, bevel: 0.3 });
  slab("press.yoke", { x: wx - 4, y: -WEIGHT_R, w: 8, d: 2 * WEIGHT_R, r: 1 }, BEAM_Z + BEAM_H, 3, "mid", { part: "galgal", steps: 3, bevel: 0.3 });
  // כד השמן ליד הבד
  const jar = [px, VAT.y + VAT.d + 10];
  cyl("press.jar.foot", jar[0], jar[1], 6, 0, 3, "mid", { steps: 24 });
  cyl("press.jar.belly", jar[0], jar[1], 9.5, 3, 13, "hi", { bevel: 1.2, steps: 32, lines: L(k.knurl(jar[0], jar[1], 9.5, 3, 16, 22, P, 0.2), { tone: "lo" }) });
  cyl("press.jar.shoulder", jar[0], jar[1], 6.5, 16, 4, "mid", { steps: 24 });
  cyl("press.jar.neck", jar[0], jar[1], 4, 20, 4, "hi", { steps: 20 });
  cyl("press.jar.lip", jar[0], jar[1], 5, 24, 1.6, "mid", { steps: 20 });
}

A.settle(R, P);
R.items.sort((a, b) => a.key - b.key);
A.auditOrExit(R, P, {});

const groups = R.items.map((item) => `<g class="it" data-name="${item.name}"${item.attrs ?? ""}>${item.svg}</g>`).join("");
const LABEL =
  "שחזור לימודי של בית בד: ים (אגן אבן) וממל (אבן ריחיים על שפתה) בטחנה משמאל; מימין סלי זיתים כתושים בערימה, נסרים כבדים מעליהם, וקורה ארוכה העוברת בין שני עמודי ארז ונושאת בקצה אבן משקל.";
const svg = k.figureSvg({ width: WIDTH, height: HEIGHT, label: LABEL, body: [groups] });

// ---------- ההמחשה החיה: מה נמכר ----------
const PARTS = [
  ["sea", "הים", "האבן שנותנים בתוכה הזיתים בשעת טחינתן (רע״ב)"],
  ["mamal", "הממל", "הרכב העליונה שבה מפרכים הזיתים (רע״ב)"],
  ["betulot", "הבתולות", "כלונסות של ארז שמעמידין בהן את הקורה (בבא בתרא סז ע״ב)"],
  ["akhirin", "העכירין", "נסרים כבדים שנותנים על האמתחות ששמים בהן הזיתים הכתושים כדי לכבשן (רע״ב)"],
  ["galgal", "הגלגל", "שמגלגל האבן ומכביד על הזיתים הכתושים להוציא שמנן (רע״ב). כאן מוצג כאבן משקל תלויה: שחזור"],
  ["kora", "הקורה", "לדעת ר׳ אליעזר: ״שלא נקרא בית הבד אלא על שום קורה״ (ברייתא, בבא בתרא סז ע״ב)"],
];
const MODES = {
  plain: { label: "המוכר את בית הבד", sold: ["sea", "mamal", "betulot"], say: "נמכרו: הים, הממל והבתולות" },
  all: { label: "״הוא וכל מה שבתוכו״", sold: ["sea", "mamal", "betulot", "akhirin", "galgal", "kora"], say: "כולם מכורין" },
  eliezer: { label: "לדעת ר׳ אליעזר", sold: ["sea", "mamal", "betulot", "kora"], say: "נמכרו גם הקורה" },
};

const css = `<style>
.beit{direction:rtl;font-family:inherit}
.iso-stage{direction:ltr}
.iso-plate-corner{font-family:inherit!important;letter-spacing:0!important;font-size:12.5px!important}
.beit-modes{display:flex;flex-wrap:wrap;gap:8px;margin:14px 0 4px}
.beit-modes button,.beit-parts button{font:inherit;font-size:13px;line-height:1.3;padding:7px 13px;border-radius:999px;border:1px solid var(--anatomy-lo);background:var(--anatomy-card);color:var(--anatomy-strong);cursor:pointer}
.beit-modes button[aria-pressed="true"]{background:#a94f35;border-color:#a94f35;color:#fff}
.beit-parts{display:flex;flex-wrap:wrap;gap:6px;margin:10px 0 2px}
.beit-parts button{font-size:12.5px;padding:5px 11px;display:inline-flex;gap:6px;align-items:center}
.beit-parts button[data-sold="yes"]{border-color:#a94f35;background:#f8ece7}
.beit-parts button[data-sold="yes"]::after{content:"נמכר";font-size:11px;color:#a94f35;font-weight:700}
.beit-parts button[data-sold="no"]::after{content:"לא נמכר";font-size:11px;color:var(--anatomy-muted)}
.beit button:focus-visible{outline:3px solid #a94f35;outline-offset:2px}
.beit-say{margin:6px 2px 0;font-size:13.5px;color:var(--anatomy-text);min-height:1.7em}
.it[data-part]{cursor:pointer}
.it[data-sold="yes"]{--anatomy-top:#f6dfd5;--anatomy-face:#f9e8e0;--anatomy-paper:#f9e8e0;--anatomy-shade-0:#d9a590;--anatomy-shade-1:#e3b9a8;--anatomy-shade-2:#ebcabd;--anatomy-shade-3:#f2d8cd;--anatomy-hi:#a94f35;--anatomy-mid:#c47c63;--anatomy-lo:#d9a590}
.it[data-focus="yes"]{filter:drop-shadow(0 0 3px #a94f35)}
.iso-stage[data-hovering] .it[data-part]:not([data-focus="yes"]){opacity:.55}
@media (prefers-reduced-motion:reduce){.it{transition:none}}
.it{transition:opacity .2s}
html{color-scheme:light}
body.embedded{background:transparent}
body.embedded .iso-page{margin:0 auto;width:100%}
</style>`;

const controls = `<div class="beit-modes" role="group" aria-label="מה נאמר במכירה">${Object.entries(MODES).map(([id, m], i) => `<button type="button" data-mode="${id}" aria-pressed="${i === 0}">${m.label}</button>`).join("")}</div>
<div class="beit-parts" role="group" aria-label="חלקי בית הבד">${PARTS.map(([id, name]) => `<button type="button" data-chip="${id}" aria-pressed="false">${name}</button>`).join("")}</div>
<p class="beit-say" aria-live="polite" data-say></p>`;

const live = `
const MODES = ${JSON.stringify(MODES)};
const PARTS = ${JSON.stringify(PARTS)};
const stage = document.querySelector(".iso-stage");
const readout = document.querySelector("[data-readout]");
const say = document.querySelector("[data-say]");
const groups = [...stage.querySelectorAll(".it[data-part]")];
const chips = [...document.querySelectorAll("[data-chip]")];
const modes = [...document.querySelectorAll("[data-mode]")];
let mode = "plain", focus = "";
const name = (id) => PARTS.find((p) => p[0] === id)[1];
function paint() {
  const sold = new Set(MODES[mode].sold);
  for (const g of groups) { const id = g.dataset.part; g.dataset.sold = sold.has(id) ? "yes" : "no"; g.dataset.focus = focus === id ? "yes" : "no"; }
  for (const c of chips) { c.dataset.sold = sold.has(c.dataset.chip) ? "yes" : "no"; c.setAttribute("aria-pressed", String(focus === c.dataset.chip)); }
  for (const m of modes) m.setAttribute("aria-pressed", String(m.dataset.mode === mode));
  if (focus) stage.setAttribute("data-hovering", ""); else stage.removeAttribute("data-hovering");
  const f = PARTS.find((p) => p[0] === focus);
  say.textContent = f ? f[1] + " — " + f[2] : MODES[mode].label + ": " + MODES[mode].say + ".";
  readout.textContent = f ? f[1] + (sold.has(focus) ? " · נמכר" : " · לא נמכר") : MODES[mode].say;
}
for (const m of modes) m.addEventListener("click", () => { mode = m.dataset.mode; paint(); });
for (const c of chips) c.addEventListener("click", () => { focus = focus === c.dataset.chip ? "" : c.dataset.chip; paint(); });
for (const g of groups) {
  g.addEventListener("pointerenter", () => { focus = g.dataset.part; paint(); });
  g.addEventListener("pointerleave", () => { focus = ""; paint(); });
  g.addEventListener("click", () => { focus = g.dataset.part; paint(); });
}
paint();
if (location.search.includes("embedded")) {
  document.body.classList.add("embedded");
  const report = () => parent.postMessage({ type: "beit-habad-height", height: Math.ceil(document.documentElement.scrollHeight) }, "*");
  addEventListener("load", report);
  addEventListener("resize", report);
  new ResizeObserver(report).observe(document.body);
}
`;

const body = css + `<div class="beit">` + k.plateHtml({
  fig: "איור 1",
  title: "בית הבד",
  hint: "בחרו מה נאמר במכירה",
  readout: MODES.plain.say,
  keys: [],
  caption:
    "המשנה (בבא בתרא ד, ה): ״המוכר את בית הבד — מכר את הים ואת הממל ואת הבתולות, אבל לא מכר את העכירין ואת הגלגל ואת הקורה. ובזמן שאמר לו: הוא וכל מה שבתוכו — הרי כולן מכורין. ר׳ אליעזר אומר: המוכר את בית הבד — מכר את הקורה.״ הציור הוא שחזור לימודי ואינו תיעוד היסטורי: זיהוי חלק מהכלים שנוי במחלוקת הפרשנים, והברייתא בבבא בתרא סז ע״ב מוסיפה פרטים ומחריגה את העבירים, השקין והמרצופין גם כשנאמר ״הוא וכל מה שבתוכו״.",
  body: `<div class="iso-stage" role="group" aria-label="${LABEL}">${svg}</div>`,
}) + controls + `</div>`;

let html = k.pageHtml({ title: "בית הבד", theme: "light", body, script: kitScript() + live, width: 760 });
html = html.replace('<html lang="en">', '<html lang="he" dir="rtl">');
writeFileSync(join(HERE, "beit-habad.html"), html);
console.log("wrote beit-habad.html", Math.round(html.length / 1024) + " KB, items:", R.items.length);
