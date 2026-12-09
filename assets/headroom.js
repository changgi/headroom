/*!
 * headroom.js — 디지털 보존 용량 계획의 판정 셈.
 * 화면(app.js)은 이 파일의 analyze·toCsv·AXES 만 쓴다. 서버·외부 요청 없음.
 *
 * 기준: 3-2-1(사본 3·매체 2종·외부 1), 매체 수명의 80% 안에서 이전, 무결성 검증 주기,
 * 할당량의 15% 여유. 기관의 보존 정책이 다른 값을 정하면 대장의 열에 그 값을 적는다.
 */

export const VERSION = "1.0.0";
export const RULE_DATE = "2026-12-09";
export const HORIZON = 5;
export const MARGIN = 0.15;

export const AXES = [
  { key: "headroom", ko: "용량 여유", en: "Capacity", max: 20 },
  { key: "redundancy", ko: "복제 3-2-1", en: "Replication", max: 15 },
  { key: "media", ko: "매체 수명", en: "Media life", max: 12 },
  { key: "migration", ko: "이전 계획", en: "Migration", max: 10 },
  { key: "verify", ko: "무결성 검증", en: "Verification", max: 12 },
  { key: "cost", ko: "비용 근거", en: "Cost basis", max: 11 },
  { key: "priority", ko: "필수 기록 보호", en: "Vital protection", max: 10 },
  { key: "units", ko: "식별·단위", en: "Identity & units", max: 10 },
];

const COLS = {
  collection: ["컬렉션", "컬렉션명", "자료군", "collection", "name"],
  retention: ["보존기간", "보존기간구분", "retention", "class"],
  volume: ["현재량", "용량", "현재용량", "volume", "size"],
  growth: ["증가율", "연증가율", "연간증가율", "growth"],
  allotted: ["할당", "할당량", "보유용량", "capacity", "allotted"],
  copies: ["사본수", "복제수", "copies", "replicas"],
  media: ["매체종류", "매체수", "매체종류수", "media_types", "media"],
  offsite: ["오프사이트", "외부보관", "외부사본", "offsite"],
  age: ["매체연식", "사용연수", "매체나이", "media_age", "age"],
  life: ["매체수명", "수명", "media_life", "life"],
  migrated: ["최근이전", "이전연도", "최근이전연도", "last_migration", "migrated"],
  verify: ["검증주기", "무결성검증", "검증", "verify_months", "verify"],
  unit: ["단가", "단가원", "tb단가", "unit_cost"],
  budget: ["연예산", "예산", "연간예산", "annual_budget", "budget"],
  note: ["비고", "메모", "note"],
};

const norm = (s) => String(s == null ? "" : s).replace(/\s+/g, " ").trim();

function splitLines(text) {
  return String(text || "").replace(/\r\n?/g, "\n").split("\n").filter((l) => l.trim() !== "");
}

function detectDelim(line) {
  const tabs = (line.match(/\t/g) || []).length;
  const commas = (line.match(/,/g) || []).length;
  return tabs > commas ? "\t" : ",";
}

export function parseCsvLine(line, delim) {
  const out = [];
  let cur = "";
  let q = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (q) {
      if (ch === '"' && line[i + 1] === '"') { cur += '"'; i++; }
      else if (ch === '"') q = false;
      else cur += ch;
    } else if (ch === '"') q = true;
    else if (ch === delim) { out.push(cur); cur = ""; }
    else cur += ch;
  }
  out.push(cur);
  return out.map((s) => s.trim());
}

function hkey(h) {
  return norm(h).toLowerCase().replace(/\([^)]*\)/g, "").replace(/\s+/g, "").trim();
}

function mapHeader(header) {
  const map = {};
  const used = new Set();
  const keys = header.map(hkey);
  for (const [field, aliases] of Object.entries(COLS)) {
    const idx = keys.findIndex((h, i) => !used.has(i) && aliases.includes(h));
    if (idx >= 0) { map[field] = idx; used.add(idx); }
  }
  return map;
}

export function parseTable(text) {
  const lines = splitLines(text);
  if (!lines.length) return { ok: false, error: "empty" };
  const delim = detectDelim(lines[0]);
  const header = parseCsvLine(lines[0], delim);
  const map = mapHeader(header);
  if (map.collection === undefined || map.volume === undefined) return { ok: false, error: "header" };
  const rows = [];
  for (let i = 1; i < lines.length; i++) {
    const cells = parseCsvLine(lines[i], delim);
    if (cells.every((c) => c === "")) continue;
    const pick = (k) => (map[k] === undefined ? "" : norm(cells[map[k]]));
    rows.push({
      i: rows.length + 1,
      line: i + 1,
      collection: pick("collection"),
      retention: pick("retention"),
      volumeRaw: pick("volume"),
      growthRaw: pick("growth"),
      allottedRaw: pick("allotted"),
      copiesRaw: pick("copies"),
      mediaRaw: pick("media"),
      offsiteRaw: pick("offsite"),
      ageRaw: pick("age"),
      lifeRaw: pick("life"),
      migratedRaw: pick("migrated"),
      verifyRaw: pick("verify"),
      unitRaw: pick("unit"),
      budgetRaw: pick("budget"),
      note: pick("note"),
    });
  }
  if (!rows.length) return { ok: false, error: "empty" };
  return { ok: true, header, map, rows, delim };
}

/* ── 값 읽기 ───────────────────────────────────────────── */
const num = (raw) => {
  const s = norm(raw).replace(/[, ]/g, "").replace(/(TB|GB|TB\/년|년|개월|개|%|원)$/i, "");
  if (!s) return null;
  if (!/^-?\d+(\.\d+)?$/.test(s)) return null;
  return Number(s);
};

export function parseVolume(raw) {
  const s = norm(raw).toUpperCase().replace(/,/g, "");
  if (!s) return null;
  let m = s.match(/^(\d+(?:\.\d+)?)\s*(TB|T|테라)$/);
  if (m) return Number(m[1]);
  m = s.match(/^(\d+(?:\.\d+)?)\s*(GB|G|기가)$/);
  if (m) return Number(m[1]) / 1000;
  m = s.match(/^(\d+(?:\.\d+)?)$/);
  if (m) return Number(m[1]);
  return null;
}

export function parseGrowth(raw) {
  const s = norm(raw);
  if (!s) return null;
  const pct = s.endsWith("%");
  const v = num(s);
  if (v === null) return null;
  if (pct) return v;
  return Math.abs(v) <= 1 ? v * 100 : v;
}

export function parseYes(raw) {
  const s = norm(raw).toLowerCase();
  if (!s) return null;
  if (/^(예|유|y|yes|o|○|true|있음|보관)$/.test(s)) return true;
  if (/^(아니오|아니요|무|n|no|x|×|false|없음|미보관)$/.test(s)) return false;
  return null;
}

export function isPermanent(raw) {
  const s = norm(raw);
  return /영구|준영구|30년|permanent|30\s*years/i.test(s);
}

export function growthFactor(g, years) {
  return Math.pow(1 + Math.max(0, g), years);
}

export function physicalAt(volume, copies, g, year) {
  return volume * Math.max(1, copies) * growthFactor(g, year);
}

export function saturationYear(volume, copies, g, allotted, baseYear) {
  if (!(allotted > 0) || !(volume > 0)) return null;
  for (let y = 1; y <= 25; y++) {
    if (physicalAt(volume, copies, g, y) > allotted) return baseYear + y;
  }
  return null;
}

/* ── 판정 ─────────────────────────────────────────────── */
const round1 = (v) => Math.round(v * 10) / 10;

export function gradeOf(score) {
  if (score >= 95) return "A+";
  if (score >= 85) return "A";
  if (score >= 75) return "B";
  if (score >= 60) return "C";
  return "D";
}

export function bandOf(score) {
  if (score >= 95) return "ready";
  if (score >= 75) return "partial";
  return "poor";
}

export function analyze(text, opts = {}) {
  const table = parseTable(text);
  if (!table.ok) return { ok: false, error: table.error };
  const rows = table.rows;
  const today = opts.today ? new Date(opts.today) : new Date();
  const baseYear = today.getUTCFullYear();
  const findings = [];
  const add = (code, severity, row, data = {}) => {
    let f = findings.find((x) => x.code === code);
    if (!f) {
      f = { code, severity, rows: [], data: {} };
      findings.push(f);
    }
    if (row != null && !f.rows.includes(row)) f.rows.push(row);
    for (const [k, v] of Object.entries(data)) {
      if (Array.isArray(v)) f.data[k] = [...new Set([...(f.data[k] || []), ...v])];
      else if (typeof v === "number") f.data[k] = (f.data[k] || 0) + v;
      else if (f.data[k] === undefined) f.data[k] = v;
    }
  };

  const items = [];
  const rowScore = [];
  let totalNow = 0;
  let totalPhysical = 0;
  let totalAllotted = 0;
  let need5Total = 0;
  let cost5Total = 0;
  let budget5Total = 0;
  let cost5Known = 0;
  let budget5Known = 0;
  let permanentCount = 0;

  for (const row of rows) {
    const pts = { headroom: 0, redundancy: 0, media: 0, migration: 0, verify: 0, cost: 0, priority: 0, units: 0 };
    const volume = parseVolume(row.volumeRaw);
    const growth = parseGrowth(row.growthRaw);
    const allotted = parseVolume(row.allottedRaw);
    const copies = num(row.copiesRaw);
    const media = num(row.mediaRaw);
    const offsite = parseYes(row.offsiteRaw);
    const age = num(row.ageRaw);
    const life = num(row.lifeRaw);
    const migrated = num(row.migratedRaw);
    const verify = num(row.verifyRaw);
    const unit = num(row.unitRaw);
    const budget = num(row.budgetRaw);
    const permanent = isPermanent(row.retention);
    const g = (growth ?? 0) / 100;
    const cp = copies === null ? 1 : Math.max(1, copies);

    if (permanent) permanentCount++;

    /* 8. 식별·단위 */
    let unitBad = 0;
    if (!norm(row.collection)) { add("collection_missing", "low", row.i, { n: 1 }); unitBad++; }
    if (volume === null || volume <= 0) { add("volume_missing", "high", row.i, { n: 1, sample: row.volumeRaw }); unitBad++; }
    if (growth === null) { add("growth_missing", "low", row.i, { n: 1 }); unitBad++; }
    else if (growth < 0 || growth > 100) { add("growth_odd", "med", row.i, { n: 1, value: growth }); unitBad++; }
    if (allotted === null || allotted <= 0) { add("capacity_missing", "high", row.i, { n: 1 }); unitBad++; }
    if (!unitBad) pts.units = 10;

    const vol = volume === null ? 0 : Math.max(0, volume);
    const cap = allotted === null ? 0 : Math.max(0, allotted);
    totalNow += vol;
    totalPhysical += vol * (cp || 1);
    if (cap > 0) totalAllotted += cap;

    /* 1. 용량 여유 */
    const need5 = vol * cp * growthFactor(g, HORIZON);
    need5Total += need5;
    const sat = saturationYear(vol, cp, g, cap, baseYear);
    let ratio = cap > 0 && need5 > 0 ? cap / need5 : 0;
    if (need5 <= 0 || cap <= 0) {
      /* units 에서 이미 잡았다 */
    } else if (ratio >= 1 + MARGIN) {
      pts.headroom = 20;
    } else if (ratio >= 1) {
      pts.headroom = 14;
      add("headroom_thin", "med", row.i, { n: 1, ratio: Math.round(ratio * 100) / 100 });
    } else if (ratio >= 0.85) {
      pts.headroom = 7;
      add("capacity_short", "high", row.i, { n: 1, need: Math.round(need5 * 10) / 10, sat });
    } else {
      add("capacity_short", "high", row.i, { n: 1, need: Math.round(need5 * 10) / 10, sat });
    }
    if (sat && sat <= baseYear + HORIZON && pts.headroom < 20) {
      add("saturates_soon", "high", row.i, { n: 1, year: sat });
    }

    /* 2. 복제 3-2-1 */
    let rep = 0;
    if (copies === null) { add("copies_missing", "high", row.i, { n: 1 }); }
    else if (copies >= 3) rep += 5;
    else add("copies_low", copies >= 2 ? "med" : "high", row.i, { n: 1, copies });
    if (media === null) { add("media_missing", "med", row.i, { n: 1 }); }
    else if (media >= 2) rep += 5;
    else add("media_single", "med", row.i, { n: 1 });
    if (offsite === null) { add("offsite_missing", "high", row.i, { n: 1 }); }
    else if (offsite) rep += 5;
    else add("offsite_missing", "high", row.i, { n: 1 });
    pts.redundancy = rep;

    /* 3. 매체 수명 */
    if (age === null || life === null || life <= 0) {
      add("media_age_missing", "med", row.i, { n: 1 });
    } else {
      const r = age / life;
      if (r <= 0.6) pts.media = 12;
      else if (r <= 0.8) pts.media = 9;
      else if (r <= 1.0) pts.media = 5;
      if (r >= 0.8) add("media_worn", r >= 1 ? "high" : "med", row.i, { n: 1, age, life });
    }

    /* 4. 이전 계획 */
    if (migrated === null || life === null) {
      add("migration_missing", "med", row.i, { n: 1 });
    } else if (migrated > baseYear) {
      add("migration_future", "med", row.i, { n: 1, year: migrated });
    } else {
      const elapsed = baseYear - migrated;
      const r = elapsed / life;
      if (r <= 0.6) pts.migration = 10;
      else if (r <= 0.8) pts.migration = 7;
      else if (r <= 1.0) pts.migration = 3;
      if (r >= 0.8) add("migration_due", r >= 1 ? "high" : "med", row.i, { n: 1, elapsed, life });
    }

    /* 5. 무결성 검증 */
    const vNeed = permanent ? 6 : 12;
    if (verify === null) {
      add("verify_missing", "high", row.i, { n: 1 });
    } else if (verify <= vNeed) pts.verify = 12;
    else if (verify <= 12) pts.verify = 9;
    else if (verify <= 24) pts.verify = 5;
    if (verify !== null && verify > vNeed) add("verify_gap", permanent ? "high" : "med", row.i, { n: 1, months: verify, need: vNeed });

    /* 6. 비용 근거 */
    const years = [];
    for (let y = 1; y <= HORIZON; y++) years.push(physicalAt(vol, cp, g, y));
    const sumPhysical = years.reduce((a, b) => a + b, 0);
    const cost5 = unit !== null ? unit * sumPhysical : null;
    if (cost5 !== null) { cost5Total += cost5; cost5Known++; }
    if (budget !== null) { budget5Total += budget * HORIZON; budget5Known++; }

    if (unit === null) {
      add("cost_missing", "med", row.i, { n: 1 });
    } else if (unit < 100 || unit > 2000000) {
      add("cost_odd", "med", row.i, { n: 1, unit });
      pts.cost += 4;
    } else {
      pts.cost += 7;
      if (budget !== null) pts.cost += 4;
      else add("budget_missing", "low", row.i, { n: 1 });
    }
    if (unit !== null && budget !== null && cost5 !== null) {
      if (cost5 > budget * HORIZON) add("budget_short", "med", row.i, { n: 1, cost: Math.round(cost5), budget: budget * HORIZON });
      else pts.cost = 11;
    }

    /* 7. 필수 기록 보호 */
    const needCopies = permanent ? 3 : 2;
    const needVerify = permanent ? 6 : 12;
    let hold = 0;
    if (copies !== null && copies >= needCopies) hold++;
    if (offsite === true) hold++;
    if (verify !== null && verify <= needVerify) hold++;
    if (hold === 3) pts.priority = 10;
    else if (hold === 2) pts.priority = 5;
    if (permanent && hold < 3) add("vital_gap", "high", row.i, { n: 1 });
    else if (!permanent && hold < 2) add("vital_gap", "med", row.i, { n: 1 });

    const score = round1(Object.values(pts).reduce((a, b) => a + b, 0));
    const item = {
      i: row.i,
      collection: norm(row.collection) || `#${row.i}`,
      retention: norm(row.retention),
      permanent,
      volume: Math.round(vol * 100) / 100,
      growth: growth ?? 0,
      copies: copies ?? 0,
      media: media ?? 0,
      offsite: offsite === true,
      age, life, migrated, verify, unit, budget,
      allotted: Math.round(cap * 100) / 100,
      need5: Math.round(need5 * 10) / 10,
      ratio: Math.round(ratio * 100) / 100,
      sat,
      cost5: cost5 === null ? null : Math.round(cost5),
      pts, score,
    };
    rowScore.push(item);
    items.push(item);
  }

  const axes = {};
  for (const a of AXES) {
    const earned = items.reduce((s, it) => s + it.pts[a.key], 0);
    axes[a.key] = round1(earned / Math.max(1, items.length));
  }

  const counts = { high: 0, med: 0, low: 0 };
  const severityOf = (f) => (f.severity === "high" || f.severity === "med" || f.severity === "low" ? f.severity : "med");
  for (const f of findings) counts[severityOf(f)]++;

  let score = 0;
  for (const a of AXES) score += axes[a.key];
  score = round1(score);

  const sats = items.filter((x) => x.sat).sort((a, b) => a.sat - b.sat);
  const stats = {
    rows: items.length,
    permanent: permanentCount,
    totalNow: Math.round(totalNow * 10) / 10,
    totalPhysical: Math.round(totalPhysical * 10) / 10,
    need5: Math.round(need5Total * 10) / 10,
    allotted: Math.round(totalAllotted * 10) / 10,
    firstSat: sats.length ? sats[0] : null,
    cost5: Math.round(cost5Total),
    budget5: Math.round(budget5Total),
    cost5Known,
    budget5Known,
    findings: findings.length,
    highCount: counts.high,
    medCount: counts.med,
    lowCount: counts.low,
    worst: rowScore.slice().sort((a, b) => a.score - b.score)[0] || null,
    avgRow: round1(rowScore.reduce((s, x) => s + x.score, 0) / Math.max(1, rowScore.length)),
  };

  const order = { high: 0, med: 1, low: 2 };
  findings.sort((a, b) => order[severityOf(a)] - order[severityOf(b)]);

  return {
    ok: true, score, grade: gradeOf(score), band: bandOf(score), axes, findings,
    rows: items, rowScore, stats, baseYear, ruleDate: RULE_DATE, version: VERSION,
  };
}

export function curve(r, years = HORIZON) {
  const out = [];
  for (let y = 0; y <= years; y++) {
    let v = 0;
    for (const it of r.rows) v += physicalAt(it.volume, Math.max(1, it.copies), it.growth / 100, y);
    out.push({ year: r.baseYear + y, physical: Math.round(v * 10) / 10, allotted: r.stats.allotted });
  }
  return out;
}

export function toCsv(r, lang = "ko") {
  const en = lang === "en";
  const head = en
    ? ["Row", "Collection", "Retention", "Volume (TB)", "Growth %", "Copies", "Allotted (TB)", "Needed in 5 years (TB)", "Headroom", "Saturates", "Verify (months)", "Cost 5 years (KRW)", "Row score"]
    : ["행", "컬렉션", "보존기간", "현재량(TB)", "증가율(%)", "사본수", "할당(TB)", "5년 뒤 필요(TB)", "여유율", "포화연도", "검증주기(개월)", "5년 비용(원)", "행 점수"];
  const lines = [head.join(",")];
  for (const it of r.rows) {
    const cells = [
      String(it.i), it.collection, it.retention, String(it.volume), String(it.growth), String(it.copies),
      String(it.allotted), String(it.need5), String(it.ratio), String(it.sat ?? ""), String(it.verify ?? ""),
      String(it.cost5 ?? ""), it.score.toFixed(1),
    ];
    lines.push(cells.map((c) => (/[",\n]/.test(String(c)) ? `"${String(c).replace(/"/g, '""')}"` : String(c))).join(","));
  }
  return lines.join("\n") + "\n";
}
