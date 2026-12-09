import { describe, it, expect } from "vitest";
import {
  analyze, curve, parseCsvLine, parseTable, parseVolume, parseGrowth, parseYes,
  isPermanent, physicalAt, saturationYear, growthFactor, gradeOf, toCsv,
  AXES, HORIZON, MARGIN, VERSION,
} from "../assets/headroom.js";
import { SAMPLE_BAD_KO, SAMPLE_CLEAN_KO, SAMPLE_BAD_EN, SAMPLE_CLEAN_EN } from "../data/samples.js";

const TODAY = "2026-12-09T12:00:00Z";
const run = (t) => analyze(t, { today: TODAY });
const code = (r, c) => r.findings.find((f) => f.code === c);

describe("CSV 읽기", () => {
  it("쉼표와 따옴표를 읽는다", () => {
    expect(parseCsvLine('"전자문서, 사본",영구,42.5', ",")).toEqual(["전자문서, 사본", "영구", "42.5"]);
  });
  it("탭을 구분자로 알아본다", () => {
    const t = parseTable("컬렉션\t현재량(TB)\n전자문서\t42.5");
    expect(t.delim).toBe("\t");
    expect(t.rows[0].collection).toBe("전자문서");
  });
  it("머리글의 괄호 단위를 벗겨 찾는다", () => {
    const t = parseTable("컬렉션,현재량(TB),할당량(TB),단가(원/TB/년)\n전자문서,42.5,200,180000");
    expect(t.rows[0].volumeRaw).toBe("42.5");
    expect(t.rows[0].allottedRaw).toBe("200");
    expect(t.rows[0].unitRaw).toBe("180000");
  });
  it("머리글이 없으면 header 오류", () => {
    expect(parseTable("가,나,다\n1,2,3").error).toBe("header");
  });
  it("빈 입력은 empty 오류", () => {
    expect(parseTable("  ").error).toBe("empty");
  });
});

describe("값 읽기", () => {
  it("TB와 GB를 읽는다", () => {
    expect(parseVolume("42.5")).toBe(42.5);
    expect(parseVolume("42.5TB")).toBe(42.5);
    expect(parseVolume("8,000GB")).toBe(8);
    expect(parseVolume("1.2테라")).toBe(1.2);
    expect(parseVolume("")).toBeNull();
    expect(parseVolume("많음")).toBeNull();
  });
  it("증가율을 %와 소수로 읽는다", () => {
    expect(parseGrowth("18%")).toBe(18);
    expect(parseGrowth("18")).toBe(18);
    expect(parseGrowth("0.12")).toBe(12);
    expect(parseGrowth("")).toBeNull();
  });
  it("예·아니오를 읽는다", () => {
    expect(parseYes("예")).toBe(true);
    expect(parseYes("Yes")).toBe(true);
    expect(parseYes("○")).toBe(true);
    expect(parseYes("아니오")).toBe(false);
    expect(parseYes("N")).toBe(false);
    expect(parseYes("×")).toBe(false);
    expect(parseYes("")).toBeNull();
  });
  it("보존기간을 영구로 보는지", () => {
    expect(isPermanent("영구")).toBe(true);
    expect(isPermanent("30년")).toBe(true);
    expect(isPermanent("10년")).toBe(false);
    expect(isPermanent("Permanent")).toBe(true);
  });
  it("성장 계수와 점유량", () => {
    expect(growthFactor(0.1, 5)).toBeCloseTo(1.61051, 5);
    expect(physicalAt(10, 3, 0.1, 5)).toBeCloseTo(48.3153, 3);
    expect(HORIZON).toBe(5);
    expect(MARGIN).toBe(0.15);
  });
  it("포화 연도를 계산한다", () => {
    expect(saturationYear(42.5, 3, 0.18, 200, 2026)).toBe(2029);
    expect(saturationYear(1, 1, 0, 100, 2026)).toBeNull();
  });
  it("등급을 나눈다", () => {
    expect(gradeOf(100)).toBe("A+");
    expect(gradeOf(85)).toBe("A");
    expect(gradeOf(75)).toBe("B");
    expect(gradeOf(60)).toBe("C");
    expect(gradeOf(59.9)).toBe("D");
  });
});

describe("표본 판정", () => {
  const bad = run(SAMPLE_BAD_KO);
  const clean = run(SAMPLE_CLEAN_KO);
  const badEn = run(SAMPLE_BAD_EN);
  const cleanEn = run(SAMPLE_CLEAN_EN);

  it("손볼 표본 — 66.7 C", () => {
    expect(bad.ok).toBe(true);
    expect(bad.score).toBe(66.7);
    expect(bad.grade).toBe("C");
    expect(bad.band).toBe("poor");
    expect(bad.stats.rows).toBe(8);
    expect(bad.stats.permanent).toBe(7);
    expect(bad.stats.totalNow).toBe(232);
    expect(bad.stats.totalPhysical).toBe(532);
    expect(bad.stats.need5).toBe(1395.6);
    expect(bad.stats.allotted).toBe(1221);
    expect(bad.stats.findings).toBe(11);
    expect(bad.stats.highCount).toBe(6);
    expect(bad.stats.medCount).toBe(5);
    expect(bad.stats.lowCount).toBe(0);
    expect(bad.stats.worst.i).toBe(7);
    expect(bad.stats.worst.score).toBe(44);
    expect(bad.stats.avgRow).toBe(66.6);
    expect(bad.stats.firstSat.i).toBe(5);
    expect(bad.stats.firstSat.sat).toBe(2027);
  });

  it("5년을 버티는 표본 — 100 A+", () => {
    expect(clean.score).toBe(100);
    expect(clean.grade).toBe("A+");
    expect(clean.band).toBe("ready");
    expect(clean.findings.length).toBe(0);
    expect(clean.stats.rows).toBe(8);
    expect(clean.stats.worst.score).toBe(100);
  });

  it("8축의 합이 점수다", () => {
    const sum = AXES.reduce((s, a) => s + bad.axes[a.key], 0);
    expect(Math.round(sum * 10) / 10).toBe(bad.score);
    expect(AXES.reduce((s, a) => s + a.max, 0)).toBe(100);
  });

  it("용량 부족과 5년 안 포화", () => {
    expect(code(bad, "capacity_short").rows).toEqual([1, 4, 5, 6, 7, 8]);
    expect(code(bad, "saturates_soon").rows).toEqual([1, 4, 5, 6, 7, 8]);
    expect(code(bad, "headroom_thin").rows).toEqual([2]);
  });

  it("사본·매체·오프사이트", () => {
    expect(code(bad, "copies_low").rows).toEqual([2, 5, 7, 8]);
    expect(code(bad, "media_single").rows).toEqual([5, 7]);
    expect(code(bad, "offsite_missing").rows).toEqual([5, 6, 7]);
  });

  it("매체 노후와 이전", () => {
    expect(code(bad, "media_worn").rows).toEqual([2, 4, 8]);
    expect(code(bad, "migration_due").rows).toEqual([4, 8]);
  });

  it("검증과 필수 기록", () => {
    expect(code(bad, "verify_gap").rows).toEqual([2, 3, 5]);
    expect(code(bad, "vital_gap").rows).toEqual([2, 3, 5, 7, 8]);
  });

  it("비용 근거", () => {
    expect(code(bad, "cost_missing").rows).toEqual([7]);
    expect(bad.stats.cost5).toBe(691740895);
    expect(bad.stats.budget5).toBe(1675000000);
  });

  it("곡선은 6개 해를 준다", () => {
    const c = curve(bad);
    expect(c.length).toBe(6);
    expect(c[0]).toEqual({ year: 2026, physical: 532, allotted: 1221 });
    expect(c[5].physical).toBe(1395.6);
  });

  it("영문 표본도 같은 점수", () => {
    expect(badEn.score).toBe(bad.score);
    expect(cleanEn.score).toBe(clean.score);
    expect(badEn.findings.map((f) => f.code)).toEqual(bad.findings.map((f) => f.code));
    expect(badEn.stats.need5).toBe(bad.stats.need5);
  });
});

describe("CSV 내보내기", () => {
  const r = run(SAMPLE_BAD_KO);
  it("머리글과 8행을 쓴다", () => {
    const lines = toCsv(r, "ko").trim().split("\n");
    expect(lines.length).toBe(9);
    expect(lines[0]).toContain("컬렉션");
    expect(lines[0]).toContain("포화연도");
  });
  it("영문 머리글", () => {
    expect(toCsv(r, "en").split("\n")[0]).toContain("Collection");
  });
});

describe("메타", () => {
  it("버전", () => {
    expect(VERSION).toBe("1.0.0");
  });
});
