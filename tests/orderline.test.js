import { describe, it, expect } from "vitest";
import {
  analyze, parseDate, numOf, fmtDate, addDays, daysBetween, classifyRow, rowVerdict, stageOf,
  toCsv, gradeOf, bandOf, AXES, STAGES, LIMITS, parseTable, parseCsvLine, RULE_DATE, TODAY,
} from "../assets/orderline.js";
import {
  SAMPLE_BAD_KO, SAMPLE_CLEAN_KO, SAMPLE_BAD_EN, SAMPLE_CLEAN_EN,
} from "../data/samples.js";

const bad = analyze(SAMPLE_BAD_KO);
const clean = analyze(SAMPLE_CLEAN_KO);
const badEn = analyze(SAMPLE_BAD_EN);
const cleanEn = analyze(SAMPLE_CLEAN_EN);

const row = (over = {}) => ({
  noRaw: "2001", nameRaw: "김하늘", orgRaw: "기록관리과", rankRaw: "6급", positionRaw: "기록연구사",
  examRaw: "공채", hireRaw: "2020-03-01", probationEndRaw: "2020-09-01", regularRaw: "2020-09-02",
  priorRankRaw: "7급", promotedRaw: "2024-03-01", movedRaw: "2024-09-01", leaveStartRaw: "", leaveEndRaw: "",
  returnedRaw: "", retiredRaw: "", handoverRaw: "", dualRaw: "1", orderRaw: "2024-021", ownerRaw: "김서준",
  retainRaw: "10", noteRaw: "",
  ...over,
});

describe("값 해석", () => {
  it("날짜 세 표기를 같은 날로 읽는다", () => {
    expect(parseDate("2026-05-20")).toBe(Date.UTC(2026, 4, 20));
    expect(parseDate("2026.5.20.")).toBe(Date.UTC(2026, 4, 20));
    expect(parseDate("2026년 5월 20일")).toBe(Date.UTC(2026, 4, 20));
    expect(parseDate("05/20")).toBeNull();
  });

  it("단위가 붙은 숫자와 빈칸을 읽는다", () => {
    expect(numOf("10년")).toBe(10);
    expect(numOf("겸직 2")).toBe(2);
    expect(numOf("없음")).toBeNull();
  });

  it("날짜를 더하고 사이를 센다", () => {
    expect(fmtDate(addDays(Date.UTC(2026, 0, 1), 180))).toBe("2026-06-30");
    expect(daysBetween(Date.UTC(2026, 0, 1), TODAY)).toBe(343);
  });

  it("시보 기준과 보존 기본값이 법령과 맞는다", () => {
    expect(LIMITS.probation5).toBe(365);
    expect(LIMITS.probation6).toBe(180);
    expect(LIMITS.retain).toBe(10);
    expect(LIMITS.dual).toBe(3);
    expect(AXES.reduce((s, a) => s + a.max, 0)).toBe(100);
    expect(STAGES.length).toBe(7);
    expect(RULE_DATE).toBe("2026-12-10");
  });

  it("쉼표·탭과 따옴표를 읽는다", () => {
    expect(parseCsvLine('a,"b,c",d', ",")).toEqual(["a", "b,c", "d"]);
    const t = parseTable("사번\t성명\t직급\n1\t김하늘\t6급");
    expect(t.ok).toBe(true);
    expect(t.rows[0].rankRaw).toBe("6급");
  });
});

describe("행 판정", () => {
  it("순서를 지킨 행은 지적이 없다", () => {
    const c = classifyRow(row());
    expect(c.probationShort).toBe(false);
    expect(c.probationOver).toBe(false);
    expect(rowVerdict(row())).toBe("clear");
  });

  it("6급은 180일, 5급은 365일을 시보 기준으로 삼는다", () => {
    const g6 = classifyRow(row({ rankRaw: "6급", hireRaw: "2026-01-02", probationEndRaw: "2026-07-01", regularRaw: "2026-07-02" }));
    expect(g6.base).toBe(180);
    expect(g6.probationDays).toBe(180);
    expect(g6.probationShort).toBe(false);
    const g5 = classifyRow(row({ rankRaw: "5급", hireRaw: "2022-01-03", probationEndRaw: "2023-01-03", regularRaw: "2023-01-04" }));
    expect(g5.base).toBe(365);
    expect(g5.probationDays).toBe(365);
    expect(g5.probationShort).toBe(false);
  });

  it("시보가 기준보다 짧으면 시보 미달이다", () => {
    const c = classifyRow(row({ hireRaw: "2026-09-01", probationEndRaw: "2026-11-01", regularRaw: "2026-11-02" }));
    expect(c.probationDays).toBe(61);
    expect(c.probationShort).toBe(true);
    expect(rowVerdict(row({ hireRaw: "2026-09-01", probationEndRaw: "2026-11-01", regularRaw: "2026-11-02" }))).toBe("probation");
  });

  it("시보 중 휴직일수는 시보 기간에 더한다", () => {
    const c = classifyRow(row({ hireRaw: "2026-03-01", probationEndRaw: "2026-09-01", regularRaw: "2026-09-02", leaveStartRaw: "2026-04-01", leaveEndRaw: "2026-07-01", returnedRaw: "2026-07-02" }));
    expect(c.probationDays).toBe(184);
    expect(c.leaveInProbation).toBe(91);
    expect(c.probationShort).toBe(true);
    expect(fmtDate(c.expectedProbationEnd)).toBe("2026-11-27");
  });

  it("시보 밖의 휴직은 시보 기간을 늘리지 않는다", () => {
    const c = classifyRow(row({ hireRaw: "2022-02-01", probationEndRaw: "2022-08-01", regularRaw: "2022-08-02", leaveStartRaw: "2026-01-05", leaveEndRaw: "2026-06-30", returnedRaw: "2026-07-01" }));
    expect(c.leaveInProbation).toBe(0);
    expect(c.probationShort).toBe(false);
  });

  it("시보가 끝났는데 정규임용이 없으면 정규임용 미비다", () => {
    const c = classifyRow(row({ hireRaw: "2025-01-05", probationEndRaw: "2025-07-05", regularRaw: "" }));
    expect(c.probationOver).toBe(true);
    expect(c.regularMissing ?? true).toBe(true);
    expect(rowVerdict(row({ hireRaw: "2025-01-05", probationEndRaw: "2025-07-05", regularRaw: "" }))).toBe("regular");
  });

  it("휴직이 끝났는데 복직이 없으면 휴직 미비다", () => {
    const c = classifyRow(row({ leaveStartRaw: "2025-03-01", leaveEndRaw: "2026-06-30", returnedRaw: "" }));
    expect(c.leaveOverdue).toBe(true);
    expect(rowVerdict(row({ leaveStartRaw: "2025-03-01", leaveEndRaw: "2026-06-30", returnedRaw: "" }))).toBe("leave");
  });

  it("퇴직 뒤의 발령은 순서가 어긋난 것이다", () => {
    const c = classifyRow(row({ retiredRaw: "2026-05-31", handoverRaw: "2026-05-20", promotedRaw: "2026-07-01" }));
    expect(c.dateAfterExit).toBe(true);
    expect(rowVerdict(row({ retiredRaw: "2026-05-31", handoverRaw: "2026-05-20", promotedRaw: "2026-07-01" }))).toBe("exit");
  });

  it("겸직이 셋 이상이면 전보·겸직 미비다", () => {
    const c = classifyRow(row({ dualRaw: "3" }));
    expect(c.dualHigh).toBe(true);
  });

  it("단계 판은 대장에 있는 단계만 채운다", () => {
    const st = stageOf(row());
    expect(st.hire).toBe(true);
    expect(st.probation).toBe(true);
    expect(st.regular).toBe(true);
    expect(st.retire).toBe(false);
  });
});

describe("표본 판정", () => {
  it("어긋난 표본은 77.0 · B · 지적 17건", () => {
    expect(bad.ok).toBe(true);
    expect(bad.score).toBe(77.0);
    expect(bad.grade).toBe("B");
    expect(bad.findings.length).toBe(17);
    expect(bad.stats.highCount).toBe(9);
    expect(bad.stats.medCount).toBe(6);
    expect(bad.stats.lowCount).toBe(2);
    expect(bad.stats.blocked).toBe(6);
    expect(bad.stats.rows).toBe(12);
  });

  it("신호별 점수가 배점대로 나뉜다", () => {
    expect(bad.axes.staff).toBe(10);
    expect(bad.axes.probation).toBe(10.7);
    expect(bad.axes.regular).toBe(8.3);
    expect(bad.axes.promotion).toBe(10.5);
    expect(bad.axes.transfer).toBe(10);
    expect(bad.axes.leave).toBe(10.5);
    expect(bad.axes.exit).toBe(11.7);
    expect(bad.axes.record).toBe(5.3);
    expect(bad.band).toBe("blocked");
  });

  it("순서를 지킨 표본은 100.0 · A+ · 지적 0건", () => {
    expect(clean.score).toBe(100);
    expect(clean.grade).toBe("A+");
    expect(clean.findings.length).toBe(0);
    expect(clean.band).toBe("ready");
  });

  it("영문판이 같은 점수를 낸다", () => {
    expect(badEn.score).toBe(bad.score);
    expect(badEn.findings.length).toBe(bad.findings.length);
    expect(cleanEn.score).toBe(clean.score);
    expect(cleanEn.findings.length).toBe(0);
  });

  it("열 이름이 조금 달라도 읽고, 없으면 머리글 오류다", () => {
    const alt = analyze("Employee no,Name,Rank,Hired on,Probation end,Regular appointment,Order no\n1,Kim,Grade 6,2020-03-01,2020-09-01,2020-09-02,2020-001");
    expect(alt.ok).toBe(true);
    expect(alt.stats.rows).toBe(1);
    expect(analyze("가,나,다\n1,2,3").error).toBe("header");
  });

  it("CSV 내보내기 머리글과 행 수", () => {
    const csv = toCsv(bad, "ko");
    const lines = csv.trim().split("\n");
    expect(lines.length).toBe(13);
    expect(lines[0]).toContain("사번");
    expect(lines[0]).toContain("판정");
    expect(toCsv(bad, "en").trim().split("\n")[0]).toContain("Employee no");
  });

  it("점수 등급 경계", () => {
    expect(gradeOf(95)).toBe("A+");
    expect(gradeOf(85)).toBe("A");
    expect(gradeOf(75)).toBe("B");
    expect(gradeOf(60)).toBe("C");
    expect(bandOf(90)).toBe("ready");
    expect(bandOf(100, true)).toBe("blocked");
  });
});
