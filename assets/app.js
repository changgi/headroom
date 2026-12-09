/*!
 * app.js — Headroom 화면. 셈은 headroom.js, 이 파일은 입력·그리기·내보내기만 한다.
 */
import { analyze, curve, toCsv, AXES, HORIZON, MARGIN, RULE_DATE } from "./headroom.js";
import { sample } from "../data/samples.js";

const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];
const EN = document.documentElement.lang === "en";
const NF = new Intl.NumberFormat(EN ? "en-US" : "ko-KR");

let state = null;
let filter = "all";
let codeFilter = "all";

const d1 = (v) => Number(v).toFixed(1);
const tb = (v) => `${NF.format(Math.round(v * 10) / 10)} TB`;

const T = {
  ko: {
    ready: (s) => `컬렉션 ${NF.format(s.stats.rows)}개 · 영구 ${NF.format(s.stats.permanent)} · 현재 ${tb(s.stats.totalNow)} · 5년 뒤 ${tb(s.stats.need5)} · 규칙 ${s.ruleDate}`,
    empty: "대장을 기다리는 중입니다.",
    noDoc: "판정할 대장이 없습니다.",
    badHeader: "머리글에서 컬렉션(또는 현재량) 열을 찾지 못했습니다. 첫 줄에 열 이름을 적어 주세요.",
    emptyTable: "대장에 읽을 행이 없습니다.",
    scoreNote: (v) => `규칙 ${v}`,
    axesNote: (p) => `${p} / 8 신호`,
    sev: { high: "높음", med: "보통", low: "낮음" },
    noFindings: "지적한 자리가 없습니다. 남은 것은 실제 매체 상태와 계약 조건을 눈으로 확인하는 몫입니다.",
    axes: AXES.reduce((o, s) => ({ ...o, [s.key]: s.ko }), {}),
    code: {
      collection_missing: { title: () => "컬렉션 이름이 없습니다", text: (d) => `${NF.format(d.n)}건에 컬렉션명이 비어 있습니다.` },
      volume_missing: { title: () => "현재량을 읽지 못했습니다", text: (d) => `${NF.format(d.n)}건의 현재량이 비었거나 숫자가 아닙니다${d.sample ? ` (“${d.sample}”)` : ""}. TB로 적어 주세요.` },
      growth_missing: { title: () => "증가율이 없습니다", text: (d) => `${NF.format(d.n)}건에 연증가율이 비어 있습니다. 0%로 계산했습니다.` },
      growth_odd: { title: () => "증가율이 범위를 벗어났습니다", text: (d) => `${NF.format(d.n)}건의 증가율이 0~100% 밖입니다(${d.value}%). 소수(0.12)로 적었다면 12%로 고치세요.` },
      capacity_missing: { title: () => "할당량이 없습니다", text: (d) => `${NF.format(d.n)}건에 할당량이 비어 있어 여유를 계산할 수 없습니다.` },
      headroom_thin: { title: () => "여유가 15%에 못 미칩니다", text: (d) => `${NF.format(d.n)}건의 할당량이 5년 필요량의 ${Math.round((d.ratio || 0) * 100)}%입니다. 115%를 기준으로 봅니다.` },
      capacity_short: { title: () => "5년 안에 할당량을 넘습니다", text: (d) => `${NF.format(d.n)}건의 5년 필요량이 할당량보다 큽니다${d.need ? ` (필요 ${tb(d.need)})` : ""}. 증설하거나 보존 범위를 조정하세요.` },
      saturates_soon: { title: () => "5년 안에 포화됩니다", text: (d) => `${NF.format(d.n)}건이 ${d.year || "—"}년에 할당량을 넘습니다.` },
      copies_missing: { title: () => "사본 수가 없습니다", text: (d) => `${NF.format(d.n)}건에 사본 수가 비어 있습니다. 1로 계산했습니다.` },
      copies_low: { title: () => "사본이 모자랍니다", text: (d) => `${NF.format(d.n)}건의 사본이 ${NF.format(d.copies || 0)}개입니다. 3-2-1은 사본 3개를 기본으로 봅니다.` },
      media_missing: { title: () => "매체 종류가 없습니다", text: (d) => `${NF.format(d.n)}건에 매체 종류 수가 비어 있습니다.` },
      media_single: { title: () => "매체가 한 종류입니다", text: (d) => `${NF.format(d.n)}건이 한 종류의 매체에만 있습니다. 다른 매체에 사본을 두세요.` },
      offsite_missing: { title: () => "기관 밖 사본이 없습니다", text: (d) => `${NF.format(d.n)}건에 오프사이트 사본이 없거나 비어 있습니다. 재난에 대비해 한 곳은 기관 밖에 두세요.` },
      media_age_missing: { title: () => "매체 연식·수명이 없습니다", text: (d) => `${NF.format(d.n)}건에 매체 연식이나 수명이 비어 있어 노후를 계산할 수 없습니다.` },
      media_worn: { title: () => "매체가 수명의 80%를 넘었습니다", text: (d) => `${NF.format(d.n)}건의 매체가 ${d.age}/${d.life}년으로 교체 시점입니다.` },
      migration_missing: { title: () => "이전 이력이 없습니다", text: (d) => `${NF.format(d.n)}건에 최근 이전 연도가 비어 있습니다.` },
      migration_future: { title: () => "이전 연도가 미래입니다", text: (d) => `${NF.format(d.n)}건의 최근 이전 연도가 ${d.year}년입니다.` },
      migration_due: { title: () => "이전할 때가 됐습니다", text: (d) => `${NF.format(d.n)}건이 최근 이전 뒤 ${NF.format(d.elapsed || 0)}년이 지났습니다(수명 ${NF.format(d.life || 0)}년).` },
      verify_missing: { title: () => "검증 주기가 없습니다", text: (d) => `${NF.format(d.n)}건에 무결성 검증 주기가 비어 있습니다.` },
      verify_gap: { title: () => "검증 주기가 깁니다", text: (d) => `${NF.format(d.n)}건의 검증 주기가 ${NF.format(d.months || 0)}개월입니다. 영구 기록은 ${NF.format(d.need || 6)}개월을 기준으로 봅니다.` },
      cost_missing: { title: () => "단가가 없습니다", text: (d) => `${NF.format(d.n)}건에 단가가 비어 5년 비용을 계산할 수 없습니다.` },
      cost_odd: { title: () => "단가가 상식 범위를 벗어났습니다", text: (d) => `${NF.format(d.n)}건의 단가가 ${NF.format(d.unit || 0)}원/TB/년입니다. 단위(원/TB/년)를 확인하세요.` },
      budget_missing: { title: () => "연예산이 없습니다", text: (d) => `${NF.format(d.n)}건에 연예산이 비어 비용과 견줄 수 없습니다.` },
      budget_short: { title: () => "5년 비용이 예산을 넘습니다", text: (d) => `${NF.format(d.n)}건의 5년 비용(약 ${NF.format(d.cost || 0)}원)이 5년 예산(${NF.format(d.budget || 0)}원)을 넘습니다.` },
      vital_gap: { title: () => "필수 기록 보호가 덜 갖춰졌습니다", text: (d) => `${NF.format(d.n)}건이 사본·오프사이트·검증 가운데 일부를 갖추지 못했습니다.` },
    },
    fixLost: (v) => `−${d1(v)}점`,
    fixEmpty: "잃은 점수가 없습니다. 남은 것은 실제 매체 상태와 계약 조건을 눈으로 확인하는 몫입니다.",
    fixNote: (n) => `${NF.format(n)}건 확인`,
    next: {
      headroom: "5년 필요량을 다시 계산해 할당량을 15% 이상 여유 있게 늘리거나, 보존 범위와 이관 일정을 조정하세요.",
      redundancy: "사본 3개·매체 2종·기관 밖 1개를 갖추고, 오프사이트 사본의 복구 시간을 확인하세요.",
      media: "수명의 80%가 지난 매체부터 새 매체로 옮기고, 이전 연도를 대장에 남기세요.",
      migration: "최근 이전 연도를 채우고, 다음 이전 연도를 계획에 넣으세요.",
      verify: "무결성 검증 주기를 영구 기록 6개월, 그 밖 12개월 안으로 맞추세요.",
      cost: "원/TB/년 단가와 연예산을 적고, 5년 누적 비용이 예산 안에 드는지 확인하세요.",
      priority: "영구·30년 기록부터 사본 3개·오프사이트·6개월 검증을 갖추세요.",
      units: "컬렉션명·현재량(TB)·증가율·할당량을 채우세요.",
    },
    report: (r) => [
      `컬렉션 ${NF.format(r.stats.rows)}개(영구·30년 ${NF.format(r.stats.permanent)}개)의 보존 용량 계획을 여덟 신호, 규칙 ${r.ruleDate}에 견주었습니다.`,
      `현재 점유는 사본 포함 ${tb(r.stats.totalPhysical)}, ${HORIZON}년 뒤 필요량은 ${tb(r.stats.need5)}, 할당량 합계는 ${tb(r.stats.allotted)}입니다.`,
      `첫 포화는 ${r.stats.firstSat ? `${r.stats.firstSat.sat}년 ${r.stats.firstSat.collection}` : "없음"}이며, 5년 누적 비용은 약 ${NF.format(r.stats.cost5)}원(연예산 합계 ${NF.format(r.stats.budget5)}원)입니다.`,
      `지적은 모두 ${NF.format(r.stats.findings)}가지(높음 ${NF.format(r.stats.highCount)}·보통 ${NF.format(r.stats.medCount)}·낮음 ${NF.format(r.stats.lowCount)})이고, 컬렉션 평균은 ${d1(r.stats.avgRow)}점입니다.`,
      `판정은 ${r.score.toFixed(1)} ${r.grade}입니다: ${AXES.map((s) => `${s.ko} ${d1(r.axes[s.key])}/${s.max}`).join(" · ")}.`,
      `이 도구는 대장에 적힌 값만 봅니다. 실제 디스크·테이프의 건강, 계약의 단가 조항, 재해 복구 훈련, 매체의 실제 오류율은 확인하지 못합니다. 여유 기준 ${Math.round(MARGIN * 100)}%와 3-2-1은 이 도구의 기본값이며, 기관 정책이 다르면 그 값을 따릅니다.`,
    ],
    copied: "복사했습니다.",
    copyFail: "복사하지 못했습니다. 문장을 골라 직접 복사해 주세요.",
    savedMd: "Markdown을 저장했습니다.",
    savedCsv: "CSV를 저장했습니다.",
    fileBig: "파일이 2MB를 넘습니다. 필요한 부분만 붙여넣어 주세요.",
    fileOk: (n) => `${NF.format(n)}행을 읽었습니다.`,
    fileError: "파일을 읽지 못했습니다.",
    curveNote: (a) => `${NF.format(a)}년 전망`,
    identNote: (n) => `${NF.format(n)}건`,
    identEmpty: "조건에 맞는 컬렉션이 없습니다.",
    identHint: (n) => (n ? `${NF.format(n)}건을 보여 줍니다. 여유는 할당량 ÷ 5년 필요량이고, 100% 아래면 5년 안에 넘칩니다.` : "—"),
    band: {
      ready: "5년을 버티는 계획 — 남은 것은 실제 매체 확인",
      partial: "손볼 컬렉션이 있는 계획 — 먼저 차는 컬렉션부터",
      poor: "먼저 고칠 곳이 많은 계획 — 용량과 사본",
    },
    verdict: { ok: "정상", headroom: "용량", redundancy: "복제", media: "매체", migration: "이전", verify: "검증", cost: "비용", priority: "보호", units: "식별" },
    pct: (v) => `${NF.format(Math.round(v * 100))}%`,
    year: (y) => (y == null ? "—" : `${y}년`),
  },
  en: {
    ready: (s) => `${NF.format(s.stats.rows)} collections · ${NF.format(s.stats.permanent)} permanent · now ${tb(s.stats.totalNow)} · in 5 years ${tb(s.stats.need5)} · rules ${s.ruleDate}`,
    empty: "Waiting for a ledger.",
    noDoc: "No ledger to judge.",
    badHeader: "No collection (or volume) column was found in the header. Put the column names on the first line.",
    emptyTable: "The ledger has no readable row.",
    scoreNote: (v) => `rules ${v}`,
    axesNote: (p) => `${p} / 8 signals`,
    sev: { high: "High", med: "Medium", low: "Low" },
    noFindings: "Nothing was flagged. What remains is checking the media and the contract by eye.",
    axes: AXES.reduce((o, s) => ({ ...o, [s.key]: s.en }), {}),
    code: {
      collection_missing: { title: () => "No collection name", text: (d) => `${NF.format(d.n)} rows omit the collection.` },
      volume_missing: { title: () => "Volume cannot be read", text: (d) => `${NF.format(d.n)} rows have an empty or non-numeric volume${d.sample ? ` (“${d.sample}”)` : ""}. Write it in TB.` },
      growth_missing: { title: () => "No growth rate", text: (d) => `${NF.format(d.n)} rows have no annual growth; 0% was assumed.` },
      growth_odd: { title: () => "Growth rate out of range", text: (d) => `${NF.format(d.n)} rows are outside 0–100% (${d.value}%). A fraction such as 0.12 should be written 12%.` },
      capacity_missing: { title: () => "No capacity", text: (d) => `${NF.format(d.n)} rows have no allotted capacity, so headroom cannot be computed.` },
      headroom_thin: { title: () => "Less than 15% headroom", text: (d) => `${NF.format(d.n)} rows hold ${Math.round((d.ratio || 0) * 100)}% of the five-year need. The bar is 115%.` },
      capacity_short: { title: () => "Capacity exceeded within five years", text: (d) => `${NF.format(d.n)} rows need more than their capacity${d.need ? ` (need ${tb(d.need)})` : ""}. Add capacity or narrow the retention scope.` },
      saturates_soon: { title: () => "Full within five years", text: (d) => `${NF.format(d.n)} rows pass their capacity in ${d.year || "—"}.` },
      copies_missing: { title: () => "No copy count", text: (d) => `${NF.format(d.n)} rows have no copy count; one was assumed.` },
      copies_low: { title: () => "Too few copies", text: (d) => `${NF.format(d.n)} rows hold ${NF.format(d.copies || 0)} copies. 3-2-1 starts at three.` },
      media_missing: { title: () => "No media count", text: (d) => `${NF.format(d.n)} rows have no count of media types.` },
      media_single: { title: () => "Only one media type", text: (d) => `${NF.format(d.n)} rows live on a single media type. Keep a copy on another.` },
      offsite_missing: { title: () => "No off-site copy", text: (d) => `${NF.format(d.n)} rows have no off-site copy, or it is blank. Keep one copy outside the building.` },
      media_age_missing: { title: () => "No media age or life", text: (d) => `${NF.format(d.n)} rows lack media age or life, so wear cannot be computed.` },
      media_worn: { title: () => "Media past 80% of life", text: (d) => `${NF.format(d.n)} rows are at ${d.age}/${d.life} years and due for replacement.` },
      migration_missing: { title: () => "No migration history", text: (d) => `${NF.format(d.n)} rows have no year for the last migration.` },
      migration_future: { title: () => "Migration year in the future", text: (d) => `${NF.format(d.n)} rows record the last migration in ${d.year}.` },
      migration_due: { title: () => "Migration is due", text: (d) => `${NF.format(d.n)} rows are ${NF.format(d.elapsed || 0)} years past migration (media life ${NF.format(d.life || 0)} years).` },
      verify_missing: { title: () => "No verification interval", text: (d) => `${NF.format(d.n)} rows have no integrity verification interval.` },
      verify_gap: { title: () => "Verification interval too long", text: (d) => `${NF.format(d.n)} rows verify every ${NF.format(d.months || 0)} months; permanent records are held to ${NF.format(d.need || 6)}.` },
      cost_missing: { title: () => "No unit cost", text: (d) => `${NF.format(d.n)} rows have no unit cost, so the five-year cost cannot be computed.` },
      cost_odd: { title: () => "Unit cost out of range", text: (d) => `${NF.format(d.n)} rows are ${NF.format(d.unit || 0)} KRW/TB/year. Check the unit.` },
      budget_missing: { title: () => "No annual budget", text: (d) => `${NF.format(d.n)} rows have no annual budget to compare against.` },
      budget_short: { title: () => "Five-year cost exceeds the budget", text: (d) => `${NF.format(d.n)} rows cost about ${NF.format(d.cost || 0)} KRW over five years against a budget of ${NF.format(d.budget || 0)}.` },
      vital_gap: { title: () => "Vital protection incomplete", text: (d) => `${NF.format(d.n)} rows miss some of copies, off-site copy and verification.` },
    },
    fixLost: (v) => `−${d1(v)} pts`,
    fixEmpty: "No points lost. What remains is checking the media and the contract by eye.",
    fixNote: (n) => `${NF.format(n)} to check`,
    next: {
      headroom: "Recompute the five-year need, add at least 15% headroom, or adjust retention scope and transfer plans.",
      redundancy: "Hold three copies on two media types, one off site, and check the restore time of the off-site copy.",
      media: "Migrate media past 80% of their life and record the migration year.",
      migration: "Fill the last migration year and put the next migration in the plan.",
      verify: "Bring verification to six months for permanent records and twelve for the rest.",
      cost: "Record the KRW/TB/year unit cost and the annual budget, and check the five-year cost fits.",
      priority: "For permanent and 30-year records, start with three copies, an off-site copy and six-month verification.",
      units: "Fill the collection, volume in TB, growth rate and capacity.",
    },
    report: (r) => [
      `${NF.format(r.stats.rows)} collections (${NF.format(r.stats.permanent)} permanent or 30-year) were judged on eight signals, rules ${r.ruleDate}.`,
      `Occupancy including copies is ${tb(r.stats.totalPhysical)}; the five-year need is ${tb(r.stats.need5)} against ${tb(r.stats.allotted)} of capacity.`,
      `The first saturation is ${r.stats.firstSat ? `${r.stats.firstSat.sat} (${r.stats.firstSat.collection})` : "none"}; the five-year cost is about ${NF.format(r.stats.cost5)} KRW against ${NF.format(r.stats.budget5)} KRW of budget.`,
      `${NF.format(r.stats.findings)} kinds of finding were raised (${NF.format(r.stats.highCount)} high, ${NF.format(r.stats.medCount)} medium, ${NF.format(r.stats.lowCount)} low); the average collection scores ${d1(r.stats.avgRow)}.`,
      `The verdict is ${r.score.toFixed(1)} ${r.grade}: ${AXES.map((s) => `${s.en} ${d1(r.axes[s.key])}/${s.max}`).join(" · ")}.`,
      `This tool sees only the values written in the ledger. It cannot see the health of the disks or tapes, the unit-cost and commitment clauses of a contract, disaster recovery drills, or the real error rate of media. The ${Math.round(MARGIN * 100)}% margin and 3-2-1 are this tool's defaults; where an institution's policy differs, that policy governs.`,
    ],
    copied: "Copied.",
    copyFail: "Could not copy. Select the text and copy it yourself.",
    savedMd: "Markdown saved.",
    savedCsv: "CSV saved.",
    fileBig: "The file is over 2 MB. Paste only the part you need.",
    fileOk: (n) => `Read ${NF.format(n)} rows.`,
    fileError: "Could not read the file.",
    curveNote: (a) => `${NF.format(a)}-year view`,
    identNote: (n) => `${NF.format(n)} collections`,
    identEmpty: "No collection matches the filter.",
    identHint: (n) => (n ? `${NF.format(n)} collections shown. Headroom is capacity ÷ five-year need; below 100% it overflows within five years.` : "—"),
    band: {
      ready: "A plan that holds for five years — what remains is the media check",
      partial: "Collections to work on — start with the first to fill",
      poor: "Many places to fix first — capacity and copies",
    },
    verdict: { ok: "ok", headroom: "capacity", redundancy: "copies", media: "media", migration: "migration", verify: "verify", cost: "cost", priority: "vital", units: "identity" },
    pct: (v) => `${NF.format(Math.round(v * 100))}%`,
    year: (y) => (y == null ? "—" : `${y}`),
  },
};

const t = T[EN ? "en" : "ko"];
const signalName = (key) => t.axes[key] || key;

function renderEmpty() {
  for (const id of ["#score", "#grade"]) $(id).textContent = "—";
  $("#gate").textContent = t.noDoc;
  $("#gate").dataset.pass = "0";
  for (const id of ["#c-high", "#c-med", "#c-low", "#k-rows"]) $(id).textContent = "0";
  for (const id of ["#k-now", "#k-need", "#k-sat"]) $(id).textContent = "—";
  for (const id of ["#axis-bars", "#findings", "#curve-box", "#fix-cards", "#fix-list", "#report-body"]) $(id).innerHTML = "";
  $("#ident-table tbody").innerHTML = "";
  $("#curve-note").textContent = "—";
  $("#ident-note").textContent = "—";
  $("#ident-hint").textContent = "—";
}

function run() {
  state = analyze($("#doc-text").value, {});
  render();
}

function render() {
  const r = state;
  if (!r || r.ok === false) {
    if (r && r.error === "header") $("#input-status").textContent = t.badHeader;
    else if (r && r.error === "empty") $("#input-status").textContent = t.emptyTable;
    renderEmpty();
    return;
  }
  $("#input-status").textContent = t.ready(r);
  $("#score").textContent = r.score.toFixed(1);
  $("#grade").textContent = r.grade;
  $("#grade").dataset.grade = r.grade;
  $("#score-note").textContent = t.scoreNote(r.ruleDate);
  const full = AXES.filter((s) => r.axes[s.key] >= s.max * 0.9).length;
  $("#axes-note").textContent = t.axesNote(full);
  $("#gate").textContent = t.band[r.band];
  $("#gate").dataset.pass = r.band === "ready" ? "1" : "0";
  $("#c-high").textContent = String(r.stats.highCount);
  $("#c-med").textContent = String(r.stats.medCount);
  $("#c-low").textContent = String(r.stats.lowCount);

  renderAxes(r);
  renderFindings(r);
  renderCurve(r);
  renderTable(r);
  renderFixes(r);
  renderReport(r);
}

function renderAxes(r) {
  const box = $("#axis-bars");
  box.innerHTML = "";
  for (const s of AXES) {
    const v = r.axes[s.key];
    const row = document.createElement("div");
    row.className = "axis";
    row.dataset.on = v >= s.max * 0.9 ? "1" : "0";
    const name = document.createElement("span");
    name.className = "axis__name";
    name.textContent = signalName(s.key);
    const track = document.createElement("span");
    track.className = "axis__track";
    const fill = document.createElement("i");
    fill.style.width = `${Math.max(0, Math.min(100, (v / s.max) * 100))}%`;
    track.appendChild(fill);
    const val = document.createElement("span");
    val.className = "axis__val";
    val.textContent = `${v.toFixed(1)} / ${s.max}`;
    row.append(name, track, val);
    box.appendChild(row);
  }
}

function findingText(f) {
  const c = t.code[f.code] || { title: () => f.code, text: () => "" };
  const data = { ...f.data, n: f.rows.length || f.data.n || 0 };
  return { title: c.title(data), text: c.text(data) };
}

function renderFindings(r) {
  const box = $("#findings");
  box.innerHTML = "";
  const list = r.findings.filter((f) => filter === "all" || f.severity === filter);
  if (!list.length) {
    const li = document.createElement("li");
    li.className = "finding--empty";
    li.textContent = t.noFindings;
    box.appendChild(li);
    return;
  }
  for (const f of list) {
    const { title, text } = findingText(f);
    const li = document.createElement("li");
    li.dataset.sev = f.severity;
    const badge = document.createElement("span");
    badge.className = "sev";
    badge.dataset.sev = f.severity;
    badge.textContent = t.sev[f.severity];
    const body = document.createElement("div");
    body.className = "finding__body";
    const head = document.createElement("div");
    head.className = "finding__head";
    const h = document.createElement("b");
    h.className = "finding__title";
    h.textContent = title;
    head.appendChild(h);
    if (f.rows.length) {
      const where = document.createElement("span");
      where.className = "finding__line";
      where.textContent = EN
        ? `row ${f.rows.slice(0, 8).join(", ")}${f.rows.length > 8 ? ` +${f.rows.length - 8}` : ""}`
        : `행 ${f.rows.slice(0, 8).join(", ")}${f.rows.length > 8 ? ` 외 ${f.rows.length - 8}` : ""}`;
      head.appendChild(where);
    }
    const p = document.createElement("p");
    p.className = "finding__text";
    p.textContent = text;
    body.append(head, p);
    li.append(badge, body);
    box.appendChild(li);
  }
}

function renderCurve(r) {
  const box = $("#curve-box");
  box.innerHTML = "";
  const data = curve(r);
  $("#curve-note").textContent = t.curveNote(HORIZON);
  const W = 1040, H = 300, L = 64, R = 24, TOP = 24, BOT = 52;
  const max = Math.max(...data.map((d) => d.physical), r.stats.allotted) * 1.08 || 1;
  const innerW = W - L - R, innerH = H - TOP - BOT;
  const x = (i) => L + (innerW / data.length) * (i + 0.5);
  const y = (v) => TOP + innerH - (v / max) * innerH;
  const ns = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(ns, "svg");
  svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
  svg.setAttribute("role", "img");
  svg.setAttribute("aria-label", EN ? "Occupancy by year against capacity" : "해별 점유량과 할당량");
  for (let g = 0; g <= 4; g++) {
    const val = (max / 4) * g;
    const yy = y(val);
    const line = document.createElementNS(ns, "line");
    line.setAttribute("x1", L);
    line.setAttribute("x2", W - R);
    line.setAttribute("y1", yy);
    line.setAttribute("y2", yy);
    line.setAttribute("class", "curve__grid");
    svg.appendChild(line);
    const lab = document.createElementNS(ns, "text");
    lab.setAttribute("x", L - 10);
    lab.setAttribute("y", yy + 4);
    lab.setAttribute("text-anchor", "end");
    lab.setAttribute("class", "curve__tick");
    lab.textContent = NF.format(Math.round(val));
    svg.appendChild(lab);
  }
  const bw = Math.min(84, (innerW / data.length) * 0.56);
  data.forEach((d, i) => {
    const over = d.physical > d.allotted;
    const bar = document.createElementNS(ns, "rect");
    bar.setAttribute("x", x(i) - bw / 2);
    bar.setAttribute("y", y(d.physical));
    bar.setAttribute("width", bw);
    bar.setAttribute("height", Math.max(1, TOP + innerH - y(d.physical)));
    bar.setAttribute("rx", 4);
    bar.setAttribute("class", "curve__bar");
    bar.setAttribute("data-over", over ? "1" : "0");
    const title = document.createElementNS(ns, "title");
    title.textContent = `${d.year} · ${tb(d.physical)}`;
    bar.appendChild(title);
    svg.appendChild(bar);
    const val = document.createElementNS(ns, "text");
    val.setAttribute("x", x(i));
    val.setAttribute("y", y(d.physical) - 8);
    val.setAttribute("text-anchor", "middle");
    val.setAttribute("class", "curve__val");
    val.textContent = NF.format(d.physical);
    svg.appendChild(val);
    const yr = document.createElementNS(ns, "text");
    yr.setAttribute("x", x(i));
    yr.setAttribute("y", H - BOT + 24);
    yr.setAttribute("text-anchor", "middle");
    yr.setAttribute("class", "curve__tick");
    yr.textContent = String(d.year);
    svg.appendChild(yr);
  });
  const cap = document.createElementNS(ns, "line");
  cap.setAttribute("x1", L);
  cap.setAttribute("x2", W - R);
  cap.setAttribute("y1", y(dummyCap(r)));
  cap.setAttribute("y2", y(dummyCap(r)));
  cap.setAttribute("class", "curve__cap");
  const capT = document.createElementNS(ns, "title");
  capT.textContent = EN ? `Capacity ${tb(r.stats.allotted)}` : `할당량 합계 ${tb(r.stats.allotted)}`;
  cap.appendChild(capT);
  svg.appendChild(cap);
  box.appendChild(svg);
  $("#k-rows").textContent = NF.format(r.stats.rows);
  $("#k-now").textContent = NF.format(r.stats.totalPhysical);
  $("#k-need").textContent = NF.format(r.stats.need5);
  const first = r.stats.firstSat;
  $("#k-sat").textContent = first ? t.year(first.sat) : "—";
  $("#k-sat").title = first ? first.collection : "";
}

function dummyCap(r) {
  return r.stats.allotted;
}

function verdictOf(row) {
  if (row.pts.headroom < 20) return "headroom";
  if (row.pts.redundancy < 15) return "redundancy";
  if (row.pts.media < 12) return "media";
  if (row.pts.migration < 10) return "migration";
  if (row.pts.verify < 12) return "verify";
  if (row.pts.cost < 11) return "cost";
  if (row.pts.priority < 10) return "priority";
  if (row.pts.units < 10) return "units";
  return "ok";
}

function matchFilter(row, key) {
  if (key === "all") return true;
  if (key === "capacity") return row.pts.headroom < 20;
  if (key === "redundancy") return row.pts.redundancy < 15;
  if (key === "verify") return row.pts.verify < 12;
  return row.pts.cost < 11;
}

function renderTable(r) {
  const tbEl = $("#ident-table tbody");
  tbEl.innerHTML = "";
  const rows = r.rows.filter((row) => matchFilter(row, codeFilter));
  $("#ident-note").textContent = t.identNote(rows.length);
  $("#ident-hint").textContent = t.identHint(rows.length);
  if (!rows.length) {
    const tr = document.createElement("tr");
    const td = document.createElement("td");
    td.colSpan = 8;
    td.textContent = t.identEmpty;
    tr.appendChild(td);
    tbEl.appendChild(tr);
    return;
  }
  for (const row of rows) {
    const v = verdictOf(row);
    const cells = [
      [row.collection, ""],
      [row.retention || "—", ""],
      [NF.format(row.volume), ""],
      [`${row.copies}`, row.pts.redundancy < 15 ? "bad" : ""],
      [NF.format(row.need5), row.pts.headroom < 20 ? "bad" : ""],
      [NF.format(row.allotted), ""],
      [t.pct(row.ratio), row.ratio < 1 ? "bad" : ""],
      [t.verdict[v], v === "ok" ? "ok" : "bad"],
    ];
    const tr = document.createElement("tr");
    for (const [text, cls] of cells) {
      const td = document.createElement("td");
      td.textContent = String(text);
      if (cls) td.dataset.k = cls;
      tr.appendChild(td);
    }
    tbEl.appendChild(tr);
  }
}

function renderFixes(r) {
  const box = $("#fix-cards");
  box.innerHTML = "";
  const ranked = AXES.map((s) => ({ s, lost: Math.round((s.max - r.axes[s.key]) * 10) / 10 })).sort((x, y) => y.lost - x.lost);
  const top = ranked.filter((x) => x.lost > 0.05).slice(0, 3);
  if (!top.length) {
    const p = document.createElement("p");
    p.className = "hint";
    p.textContent = t.fixEmpty;
    box.appendChild(p);
  }
  top.forEach(({ s, lost }, i) => {
    const card = document.createElement("article");
    card.className = "fixcard";
    const num = document.createElement("span");
    num.className = "fixcard__num";
    num.textContent = String(i + 1).padStart(2, "0");
    const h = document.createElement("h3");
    h.textContent = signalName(s.key);
    const lostEl = document.createElement("span");
    lostEl.className = "fixcard__lost";
    lostEl.textContent = t.fixLost(lost);
    const next = document.createElement("p");
    next.className = "fixcard__next";
    next.textContent = t.next[s.key];
    card.append(num, h, lostEl, next);
    box.appendChild(card);
  });

  const ol = $("#fix-list");
  ol.innerHTML = "";
  for (const f of r.findings.slice(0, 12)) {
    const { title, text } = findingText(f);
    const li = document.createElement("li");
    li.textContent = `${title} — ${text}`;
    ol.appendChild(li);
  }
  $("#fix-note").textContent = t.fixNote(r.findings.length);
}

function renderReport(r) {
  const ol = $("#report-body");
  ol.innerHTML = "";
  for (const line of t.report(r)) {
    const li = document.createElement("li");
    li.textContent = line;
    ol.appendChild(li);
  }
}

function reportText() {
  if (!state || state.ok === false) return "";
  return t.report(state).map((l, i) => `${i + 1}. ${l}`).join("\n");
}

function download(name, text, type) {
  const blob = new Blob([text], { type });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

async function copyText(text, statusEl) {
  try {
    await navigator.clipboard.writeText(text);
    statusEl.textContent = t.copied;
  } catch (e) {
    statusEl.textContent = t.copyFail;
  }
}

function useSample(kind, focus = true) {
  $("#doc-text").value = sample(kind, EN ? "en" : "ko");
  run();
  if (focus) $("#doc-text").focus({ preventScroll: true });
}

function wire() {
  $("#run-btn").addEventListener("click", run);
  $("#clear-btn").addEventListener("click", () => {
    $("#doc-text").value = "";
    state = null;
    renderEmpty();
    $("#input-status").textContent = t.empty;
    $("#doc-text").focus();
  });
  $("#sample-bad").addEventListener("click", () => useSample("bad"));
  $("#sample-bad-2").addEventListener("click", () => useSample("bad"));
  $("#sample-clean").addEventListener("click", () => useSample("clean"));

  $("#file-input").addEventListener("change", async (e) => {
    const file = (e.target.files || [])[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      $("#input-status").textContent = t.fileBig;
      return;
    }
    try {
      const text = await file.text();
      $("#doc-text").value = text;
      $("#input-status").textContent = t.fileOk(text.split(/\r?\n/).filter((l) => l.trim()).length - 1);
      run();
    } catch (err) {
      $("#input-status").textContent = t.fileError;
    }
  });

  $$(".seg").forEach((b) => {
    b.addEventListener("click", () => {
      filter = b.dataset.sev;
      $$(".seg").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
      if (state && state.ok !== false) renderFindings(state);
    });
  });

  $$(".seg2[data-code]").forEach((b) => {
    b.addEventListener("click", () => {
      codeFilter = b.dataset.code;
      $$(".seg2[data-code]").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
      if (state && state.ok !== false) renderTable(state);
    });
  });

  $("#copy-report").addEventListener("click", () => copyText(reportText(), $("#report-status")));
  $("#export-md").addEventListener("click", () => {
    if (!state || state.ok === false) return;
    const md = `# ${EN ? "Digital preservation capacity verdict — Headroom" : "디지털 보존 용량 판정 — Headroom"}\n\n` + t.report(state).map((l) => `- ${l}`).join("\n") + "\n";
    download("headroom-report.md", md, "text/markdown;charset=utf-8");
    $("#report-status").textContent = t.savedMd;
  });
  $("#export-csv").addEventListener("click", () => {
    if (!state || state.ok === false) return;
    download("headroom-plan.csv", toCsv(state, EN ? "en" : "ko"), "text/csv;charset=utf-8");
    $("#report-status").textContent = t.savedCsv;
  });
  $("#print-report").addEventListener("click", () => window.print());
}

wire();
useSample("bad", false);
